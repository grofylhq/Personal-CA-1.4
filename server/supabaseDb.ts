import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://hogwuxhdarcezbiwkklv.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_rBhMrVgXUtwq1xiCyI38pQ_HLfP_1Db';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Local file fallback cache if offline / table warming
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'intel_hub_db.json');

interface LocalDbSchema {
  circulars: Record<string, any>;
  bookmarks: Record<string, string[]>;
  lastSync: string;
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: LocalDbSchema = {
      circulars: {},
      bookmarks: {},
      lastSync: new Date().toISOString()
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

function readLocalDb(): LocalDbSchema {
  ensureDataDir();
  try {
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { circulars: {}, bookmarks: {}, lastSync: new Date().toISOString() };
  }
}

function writeLocalDb(localDb: LocalDbSchema) {
  ensureDataDir();
  localDb.lastSync = new Date().toISOString();
  fs.writeFileSync(DB_FILE, JSON.stringify(localDb, null, 2), 'utf-8');
}

export async function getDatabaseStatus() {
  const tableChecks: Record<string, boolean> = {
    users: false,
    intel_circulars: false,
    user_bookmarks: false,
    todos: false
  };

  const tableErrors: Record<string, string> = {};

  // Check each core table
  for (const tableName of Object.keys(tableChecks)) {
    try {
      const { error } = await supabase.from(tableName).select('*').limit(1);
      if (!error) {
        tableChecks[tableName] = true;
      } else {
        tableErrors[tableName] = error.message;
      }
    } catch (err: any) {
      tableErrors[tableName] = err?.message || 'Check failed';
    }
  }

  const isSupabaseActive = tableChecks.intel_circulars && tableChecks.users;
  const anyTableExists = Object.values(tableChecks).some(v => v);

  let schemaSql = '';
  try {
    const schemaPath = path.join(process.cwd(), 'supabase', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    }
  } catch {}

  return {
    isSupabaseActive,
    anyTableExists,
    tables: tableChecks,
    tableErrors: Object.keys(tableErrors).length > 0 ? tableErrors : undefined,
    storageMode: isSupabaseActive ? 'SUPABASE_CLOUD' : (anyTableExists ? 'HYBRID_SYNC' : 'LOCAL_CACHE'),
    supabaseUrl: SUPABASE_URL,
    projectRef: 'hogwuxhdarcezbiwkklv',
    setupRequired: !isSupabaseActive,
    message: isSupabaseActive
      ? 'Supabase tables are active and connected.'
      : 'PostgreSQL schema has not been executed in the Supabase project yet. Tables need to be created via the Supabase Dashboard SQL Editor.',
    schemaSql: schemaSql || undefined
  };
}

export async function saveIntelCirculars(circulars: any[]) {
  if (!Array.isArray(circulars) || circulars.length === 0) return;

  const localDb = readLocalDb();

  for (const item of circulars) {
    const id = String(item.id || `circ-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`);
    const docData = {
      id,
      title: item.title || '',
      category: item.category || 'General',
      authority: item.authority || 'Government Portal',
      circularNumber: item.circularNumber || null,
      date: item.date || new Date().toISOString().split('T')[0],
      summary: item.summary || '',
      impactLevel: item.impactLevel || 'Medium',
      verificationStatus: item.verificationStatus || 'VERIFIED_GOVT_SOURCE',
      verificationHash: item.verificationHash || `sha256-gov-${Date.now()}`,
      sources: item.sources || [],
      caTake: item.caTake || '',
      relevanceReason: item.relevanceReason || '',
      complianceDeadline: item.complianceDeadline || null,
      actionRequired: Boolean(item.actionRequired),
      updatedAt: new Date().toISOString()
    };

    // Save to Supabase table if available
    try {
      await supabase.from('intel_circulars').upsert(docData);
    } catch (err) {
      console.warn('[Supabase DB] Save error for circular ID ' + id + ':', err);
    }

    // Save to local cache backup
    localDb.circulars[id] = docData;
  }

  writeLocalDb(localDb);
}

export async function getIntelCirculars(filter?: { category?: string; authority?: string; query?: string }): Promise<any[]> {
  let results: any[] = [];

  // Try fetching from Supabase
  try {
    let queryBuilder = supabase.from('intel_circulars').select('*');
    if (filter?.category && filter.category !== 'All') {
      queryBuilder = queryBuilder.eq('category', filter.category);
    }
    const { data, error } = await queryBuilder;
    if (!error && Array.isArray(data) && data.length > 0) {
      results = data;
    }
  } catch (err) {
    console.warn('[Supabase DB] Get circulars error, falling back to local file cache:', err);
  }

  // Fallback to local cache if empty
  if (results.length === 0) {
    const localDb = readLocalDb();
    results = Object.values(localDb.circulars);
    if (filter?.category && filter.category !== 'All') {
      results = results.filter(item => item.category === filter.category);
    }
  }

  if (filter?.authority) {
    results = results.filter(item => item.authority === filter.authority);
  }

  if (filter?.query) {
    const qLower = filter.query.toLowerCase();
    results = results.filter(item => 
      item.title?.toLowerCase().includes(qLower) ||
      item.summary?.toLowerCase().includes(qLower) ||
      item.circularNumber?.toLowerCase().includes(qLower)
    );
  }

  return results;
}

export async function toggleIntelBookmark(userEmail: string, circularId: string) {
  const email = (userEmail || 'default_user@ca.app').toLowerCase();
  const bookmarkDocId = `${email.replace(/[^a-zA-Z0-9_]/g, '_')}_${circularId}`;
  let isBookmarked = false;

  try {
    const { data } = await supabase.from('user_bookmarks').select('id').eq('id', bookmarkDocId).single();
    if (data) {
      await supabase.from('user_bookmarks').delete().eq('id', bookmarkDocId);
      isBookmarked = false;
    } else {
      await supabase.from('user_bookmarks').insert({
        id: bookmarkDocId,
        userEmail: email,
        circularId,
        createdAt: new Date().toISOString()
      });
      isBookmarked = true;
    }
  } catch (err) {
    console.warn('[Supabase DB] Bookmark toggle error:', err);
  }

  // Sync to local cache
  const localDb = readLocalDb();
  if (!localDb.bookmarks[email]) {
    localDb.bookmarks[email] = [];
  }
  const idx = localDb.bookmarks[email].indexOf(circularId);
  if (idx >= 0) {
    localDb.bookmarks[email].splice(idx, 1);
    isBookmarked = false;
  } else {
    localDb.bookmarks[email].push(circularId);
    isBookmarked = true;
  }
  writeLocalDb(localDb);

  return { isBookmarked, userEmail: email, circularId };
}

export async function getUserBookmarks(userEmail: string): Promise<string[]> {
  const email = (userEmail || 'default_user@ca.app').toLowerCase();

  try {
    const { data, error } = await supabase.from('user_bookmarks').select('circularId').eq('userEmail', email);
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map(d => d.circularId);
    }
  } catch (err) {
    console.warn('[Supabase DB] Get bookmarks error:', err);
  }

  const localDb = readLocalDb();
  return localDb.bookmarks[email] || [];
}

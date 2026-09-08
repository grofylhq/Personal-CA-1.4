import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://hogwuxhdarcezbiwkklv.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_rBhMrVgXUtwq1xiCyI38pQ_HLfP_1Db';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Local file fallback cache if offline / table warming
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'intel_hub_db.json');
const OPP_DB_FILE = path.join(DATA_DIR, 'startup_opportunities_db.json');

interface LocalDbSchema {
  circulars: Record<string, any>;
  bookmarks: Record<string, string[]>;
  lastSync: string;
}

interface LocalOppSchema {
  opportunities: Record<string, any>;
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
  if (!fs.existsSync(OPP_DB_FILE)) {
    const initial: LocalOppSchema = {
      opportunities: {},
      lastSync: new Date().toISOString()
    };
    fs.writeFileSync(OPP_DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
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

function readLocalOppDb(): LocalOppSchema {
  ensureDataDir();
  try {
    const content = fs.readFileSync(OPP_DB_FILE, 'utf-8');
    return JSON.parse(content);
  } catch {
    return { opportunities: {}, lastSync: new Date().toISOString() };
  }
}

function writeLocalOppDb(localDb: LocalOppSchema) {
  ensureDataDir();
  localDb.lastSync = new Date().toISOString();
  fs.writeFileSync(OPP_DB_FILE, JSON.stringify(localDb, null, 2), 'utf-8');
}

const ALL_TABLES = [
  'users',
  'chat_sessions',
  'chat_folders',
  'draft_documents',
  'financial_goals',
  'transactions',
  'memory_bank',
  'user_documents',
  'intel_circulars',
  'user_bookmarks',
  'todos',
  'startup_opportunities'
] as const;

export async function getDatabaseStatus() {
  const tableChecks: Record<string, boolean> = {};
  const tableCounts: Record<string, number> = {};
  const tableErrors: Record<string, string> = {};

  // Check all core tables
  for (const tableName of ALL_TABLES) {
    try {
      const { count, data, error } = await supabase.from(tableName).select('*', { count: 'exact' }).limit(1);
      if (!error) {
        tableChecks[tableName] = true;
        tableCounts[tableName] = count ?? (data ? data.length : 0);
      } else {
        tableChecks[tableName] = false;
        tableErrors[tableName] = error.message;
      }
    } catch (err: any) {
      tableChecks[tableName] = false;
      tableErrors[tableName] = err?.message || 'Check failed';
    }
  }

  const isCoreActive = tableChecks.users === true;
  const areAllTablesActive = ALL_TABLES.every(t => tableChecks[t] === true);
  const anyTableExists = Object.values(tableChecks).some(v => v);

  let schemaSql = '';
  try {
    const schemaPath = path.join(process.cwd(), 'supabase', 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    }
  } catch {}

  return {
    isSupabaseActive: isCoreActive,
    areAllTablesActive,
    anyTableExists,
    tables: tableChecks,
    tableCounts,
    tableErrors: Object.keys(tableErrors).length > 0 ? tableErrors : undefined,
    storageMode: areAllTablesActive ? 'FULL_SUPABASE_CLOUD' : (isCoreActive ? 'HYBRID_SUPABASE' : 'LOCAL_CACHE'),
    supabaseUrl: SUPABASE_URL,
    projectRef: 'hogwuxhdarcezbiwkklv',
    setupRequired: !areAllTablesActive,
    message: areAllTablesActive
      ? 'All 11 Supabase production tables are active and connected.'
      : (isCoreActive 
          ? 'Core users & intel tables are active. Run the SQL query in Supabase SQL Editor to activate normalized sub-tables.'
          : 'Database schema needs to be executed in Supabase SQL Editor.'),
    schemaSql: schemaSql || undefined
  };
}

/**
 * Persists full user profile AND synchronizes normalized tables in Supabase
 */
export async function syncUserToSupabase(userData: {
  id: string;
  email: string;
  name?: string;
  profile: any;
}) {
  const { id, email, name, profile } = userData;
  const cleanEmail = (email || profile?.email || '').toLowerCase().trim();
  const cleanName = name || profile?.name || 'CA Client';
  const now = new Date().toISOString();

  const syncResults: Record<string, { success: boolean; count?: number; error?: string }> = {};

  // 1. Primary Upsert to public.users table (guarantees zero data loss via JSONB)
  try {
    const { error: userError } = await supabase.from('users').upsert({
      id,
      email: cleanEmail,
      name: cleanName,
      profile,
      updated_at: now
    });

    if (userError) {
      syncResults.users = { success: false, error: userError.message };
      console.warn('[Supabase Sync] Users upsert notice:', userError.message);
    } else {
      syncResults.users = { success: true };
    }
  } catch (err: any) {
    syncResults.users = { success: false, error: err?.message };
  }

  // 2. Sync Chat Sessions
  if (Array.isArray(profile?.chatSessions) && profile.chatSessions.length > 0) {
    try {
      const records = profile.chatSessions.map((s: any) => ({
        id: String(s.id),
        user_id: id,
        user_email: cleanEmail,
        title: s.title || 'Consultation',
        category: s.category || 'General',
        messages: s.messages || [],
        folder_id: s.folderId || null,
        created_at: s.createdAt || now,
        updated_at: s.lastUpdated || now
      }));

      const { error } = await supabase.from('chat_sessions').upsert(records);
      syncResults.chat_sessions = error ? { success: false, error: error.message } : { success: true, count: records.length };
    } catch (err: any) {
      syncResults.chat_sessions = { success: false, error: err?.message };
    }
  }

  // 3. Sync Chat Folders
  if (Array.isArray(profile?.chatFolders) && profile.chatFolders.length > 0) {
    try {
      const records = profile.chatFolders.map((f: any) => ({
        id: String(f.id),
        user_id: id,
        user_email: cleanEmail,
        name: f.name || 'Folder',
        color: f.color || '#3b82f6',
        created_at: f.createdAt || now
      }));

      const { error } = await supabase.from('chat_folders').upsert(records);
      syncResults.chat_folders = error ? { success: false, error: error.message } : { success: true, count: records.length };
    } catch (err: any) {
      syncResults.chat_folders = { success: false, error: err?.message };
    }
  }

  // 4. Sync Draft Documents
  if (Array.isArray(profile?.drafts) && profile.drafts.length > 0) {
    try {
      const records = profile.drafts.map((d: any) => ({
        id: String(d.id),
        user_id: id,
        user_email: cleanEmail,
        title: d.title || 'Draft Document',
        type: d.type || 'Notice Reply',
        content: d.content || '',
        history: d.history || [],
        status: d.status || 'draft',
        created_at: d.createdAt || now,
        updated_at: d.lastUpdated || now
      }));

      const { error } = await supabase.from('draft_documents').upsert(records);
      syncResults.draft_documents = error ? { success: false, error: error.message } : { success: true, count: records.length };
    } catch (err: any) {
      syncResults.draft_documents = { success: false, error: err?.message };
    }
  }

  // 5. Sync Financial Goals
  if (Array.isArray(profile?.goals) && profile.goals.length > 0) {
    try {
      const records = profile.goals.map((g: any) => ({
        id: String(g.id),
        user_id: id,
        user_email: cleanEmail,
        title: g.title || 'Financial Goal',
        target_amount: Number(g.targetAmount) || 0,
        current_amount: Number(g.currentAmount) || 0,
        deadline: g.deadline || '',
        monthly_contribution: Number(g.monthlyContribution) || 0,
        category: g.category || 'General',
        priority: g.priority || 'Medium',
        created_at: g.createdAt || now,
        updated_at: now
      }));

      const { error } = await supabase.from('financial_goals').upsert(records);
      syncResults.financial_goals = error ? { success: false, error: error.message } : { success: true, count: records.length };
    } catch (err: any) {
      syncResults.financial_goals = { success: false, error: err?.message };
    }
  }

  // 6. Sync Transactions
  if (Array.isArray(profile?.transactions) && profile.transactions.length > 0) {
    try {
      const records = profile.transactions.map((t: any) => ({
        id: String(t.id),
        user_id: id,
        user_email: cleanEmail,
        title: t.title || t.description || 'Transaction',
        amount: Number(t.amount) || 0,
        type: t.type || 'expense',
        category: t.category || 'General',
        date: t.date || now.split('T')[0],
        payment_mode: t.paymentMode || 'Bank Transfer',
        notes: t.notes || '',
        created_at: t.createdAt || now
      }));

      const { error } = await supabase.from('transactions').upsert(records);
      syncResults.transactions = error ? { success: false, error: error.message } : { success: true, count: records.length };
    } catch (err: any) {
      syncResults.transactions = { success: false, error: err?.message };
    }
  }

  // 7. Sync Memory Bank
  if (Array.isArray(profile?.memoryBank) && profile.memoryBank.length > 0) {
    try {
      const records = profile.memoryBank.map((m: any) => ({
        id: String(m.id),
        user_id: id,
        user_email: cleanEmail,
        title: m.title || 'Fact',
        content: m.content || '',
        category: m.category || 'Statutory Profile',
        created_at: m.createdAt || now,
        updated_at: m.updatedAt || now
      }));

      const { error } = await supabase.from('memory_bank').upsert(records);
      syncResults.memory_bank = error ? { success: false, error: error.message } : { success: true, count: records.length };
    } catch (err: any) {
      syncResults.memory_bank = { success: false, error: err?.message };
    }
  }

  // 8. Sync User Documents
  if (Array.isArray(profile?.documents) && profile.documents.length > 0) {
    try {
      const records = profile.documents.map((doc: any) => ({
        id: String(doc.id),
        user_id: id,
        user_email: cleanEmail,
        name: doc.name || 'Document',
        type: doc.type || 'application/pdf',
        size: Number(doc.size) || 0,
        upload_date: doc.uploadDate || now,
        audit_summary: doc.auditSummary || '',
        status: doc.status || 'processed',
        created_at: doc.createdAt || now
      }));

      const { error } = await supabase.from('user_documents').upsert(records);
      syncResults.user_documents = error ? { success: false, error: error.message } : { success: true, count: records.length };
    } catch (err: any) {
      syncResults.user_documents = { success: false, error: err?.message };
    }
  }

  return {
    success: true,
    userId: id,
    timestamp: now,
    syncResults
  };
}

/**
 * Fetches user profile from Supabase with smart multi-table re-assembly
 */
export async function getUserFromSupabase(identifier: string) {
  if (!identifier || typeof identifier !== 'string') return null;
  const clean = identifier.toLowerCase().trim();
  try {
    let query = supabase.from('users').select('*');
    if (clean.includes('@')) {
      query = query.eq('email', clean);
    } else {
      query = query.eq('id', identifier.trim());
    }

    const { data: user, error } = await query.maybeSingle();

    if (error || !user) {
      return null;
    }

    const profile = user.profile || {};

    // Attempt to pull latest chat sessions if table exists
    try {
      const { data: sessions } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (sessions && sessions.length > 0) {
        profile.chatSessions = sessions.map((s: any) => ({
          id: s.id,
          title: s.title,
          category: s.category,
          messages: s.messages || [],
          folderId: s.folder_id,
          createdAt: s.created_at,
          lastUpdated: s.updated_at
        }));
      }
    } catch {}

    // Attempt to pull latest drafts if table exists
    try {
      const { data: drafts } = await supabase
        .from('draft_documents')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (drafts && drafts.length > 0) {
        profile.drafts = drafts.map((d: any) => ({
          id: d.id,
          title: d.title,
          type: d.type,
          content: d.content,
          history: d.history || [],
          status: d.status,
          createdAt: d.created_at,
          lastUpdated: d.updated_at
        }));
      }
    } catch {}

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      profile,
      created_at: user.created_at,
      updated_at: user.updated_at
    };
  } catch (err) {
    console.warn('[Supabase DB] Error in getUserFromSupabase:', err);
    return null;
  }
}

/**
 * Save a single chat session directly to Supabase
 */
export async function saveSingleChatSession(userId: string, email: string, session: any) {
  const now = new Date().toISOString();
  try {
    const { error } = await supabase.from('chat_sessions').upsert({
      id: String(session.id),
      user_id: userId,
      user_email: email,
      title: session.title || 'Consultation',
      category: session.category || 'General',
      messages: session.messages || [],
      folder_id: session.folderId || null,
      updated_at: session.lastUpdated || now
    });
    return { success: !error, error: error?.message };
  } catch (err: any) {
    return { success: false, error: err?.message };
  }
}

/**
 * Delete a chat session
 */
export async function deleteChatSessionFromDb(sessionId: string) {
  try {
    const { error } = await supabase.from('chat_sessions').delete().eq('id', sessionId);
    return { success: !error, error: error?.message };
  } catch (err: any) {
    return { success: false, error: err?.message };
  }
}

/**
 * Save a single draft document directly to Supabase
 */
export async function saveSingleDraftDocument(userId: string, email: string, draft: any) {
  const now = new Date().toISOString();
  try {
    const { error } = await supabase.from('draft_documents').upsert({
      id: String(draft.id),
      user_id: userId,
      user_email: email,
      title: draft.title || 'Draft Document',
      type: draft.type || 'Notice Reply',
      content: draft.content || '',
      history: draft.history || [],
      status: draft.status || 'draft',
      updated_at: draft.lastUpdated || now
    });
    return { success: !error, error: error?.message };
  } catch (err: any) {
    return { success: false, error: err?.message };
  }
}

export function normalizeCircular(item: any) {
  if (!item) return item;
  return {
    id: String(item.id || `circ-${Date.now()}`),
    title: item.title || '',
    category: item.category || 'General',
    authority: item.authority || 'Government Portal',
    circularNumber: item.circularNumber || item.circular_number || '',
    circular_number: item.circular_number || item.circularNumber || '',
    date: item.date || new Date().toISOString().split('T')[0],
    summary: item.summary || '',
    impactLevel: item.impactLevel || item.impact_level || 'Medium',
    impact_level: item.impact_level || item.impactLevel || 'Medium',
    verificationStatus: item.verificationStatus || item.verification_status || 'VERIFIED_GOVT_SOURCE',
    verification_status: item.verification_status || item.verificationStatus || 'VERIFIED_GOVT_SOURCE',
    verificationHash: item.verificationHash || item.verification_hash || `sha256-gov-${Date.now()}`,
    verification_hash: item.verification_hash || item.verificationHash || `sha256-gov-${Date.now()}`,
    sources: Array.isArray(item.sources) ? item.sources : (item.sources ? [item.sources] : []),
    caTake: item.caTake || item.ca_take || '',
    ca_take: item.ca_take || item.caTake || '',
    relevanceReason: item.relevanceReason || item.relevance_reason || '',
    relevance_reason: item.relevance_reason || item.relevanceReason || '',
    complianceDeadline: item.complianceDeadline || item.compliance_deadline || null,
    compliance_deadline: item.compliance_deadline || item.complianceDeadline || null,
    actionRequired: Boolean(item.actionRequired ?? item.action_required),
    action_required: Boolean(item.actionRequired ?? item.action_required),
    updatedAt: item.updatedAt || item.updated_at || new Date().toISOString(),
    updated_at: item.updated_at || item.updatedAt || new Date().toISOString()
  };
}

export async function saveSingleIntelCircular(item: any) {
  const docData = normalizeCircular(item);
  const localDb = readLocalDb();
  localDb.circulars[docData.id] = docData;
  writeLocalDb(localDb);

  try {
    const { error } = await supabase.from('intel_circulars').upsert(docData);
    if (error) {
      console.warn('[Supabase DB] saveSingleIntelCircular warning:', error.message);
      return { success: true, localOnly: true, item: docData, error: error.message };
    }
    return { success: true, item: docData };
  } catch (err: any) {
    console.warn('[Supabase DB] saveSingleIntelCircular exception:', err);
    return { success: true, localOnly: true, item: docData, error: err?.message };
  }
}

export async function deleteIntelCircularFromDb(id: string) {
  const localDb = readLocalDb();
  if (localDb.circulars[id]) {
    delete localDb.circulars[id];
    writeLocalDb(localDb);
  }

  try {
    await supabase.from('intel_circulars').delete().eq('id', id);
  } catch (err) {
    console.warn('[Supabase DB] deleteIntelCircular error:', err);
  }

  return { success: true, id };
}

export async function saveIntelCirculars(circulars: any[]) {
  if (!Array.isArray(circulars) || circulars.length === 0) return;

  const localDb = readLocalDb();

  for (const item of circulars) {
    const docData = normalizeCircular(item);

    // Save to Supabase table
    try {
      await supabase.from('intel_circulars').upsert(docData);
    } catch (err) {
      console.warn('[Supabase DB] Save error for circular ID ' + docData.id + ':', err);
    }

    // Save to local cache backup
    localDb.circulars[docData.id] = docData;
  }

  writeLocalDb(localDb);
}

export async function getIntelCirculars(filter?: { category?: string; authority?: string; query?: string }): Promise<any[]> {
  let results: any[] = [];

  // Try fetching from Supabase first so manual updates in Supabase dashboard show up immediately
  try {
    let queryBuilder = supabase.from('intel_circulars').select('*');
    if (filter?.category && filter.category !== 'All') {
      queryBuilder = queryBuilder.eq('category', filter.category);
    }
    const { data, error } = await queryBuilder;
    if (!error && Array.isArray(data) && data.length > 0) {
      results = data.map(normalizeCircular);
    }
  } catch (err) {
    console.warn('[Supabase DB] Get circulars error, falling back to local file cache:', err);
  }

  // Fallback to local cache if Supabase returned nothing or table not accessible
  if (results.length === 0) {
    const localDb = readLocalDb();
    results = Object.values(localDb.circulars).map(normalizeCircular);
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
      item.circularNumber?.toLowerCase().includes(qLower) ||
      item.authority?.toLowerCase().includes(qLower)
    );
  }

  // Sort latest date first
  return results.sort((a, b) => new Date(b.date || b.updatedAt).getTime() - new Date(a.date || a.updatedAt).getTime());
}

// -------------------------------------------------------------
// STARTUP OPPORTUNITIES STORAGE (SUPABASE + LOCAL BACKUP)
// -------------------------------------------------------------

export function normalizeOpportunity(item: any) {
  if (!item) return item;
  return {
    id: String(item.id || `opp-${Date.now()}`),
    title: item.title || '',
    category: item.category || 'Grants & Funding',
    deadline: item.deadline || 'Rolling Applications',
    provider: item.provider || 'Startup Ecosystem',
    description: item.description || '',
    grantAmount: item.grantAmount || item.grant_amount || '',
    grant_amount: item.grant_amount || item.grantAmount || '',
    applyUri: item.applyUri || item.apply_uri || '',
    apply_uri: item.apply_uri || item.apply_uri || '',
    curatorNotes: item.curatorNotes || item.curator_notes || '',
    curator_notes: item.curator_notes || item.curatorNotes || '',
    sourceType: item.sourceType || item.source_type || 'website',
    source_type: item.source_type || item.sourceType || 'website',
    isActive: item.isActive !== undefined ? Boolean(item.isActive) : (item.is_active !== undefined ? Boolean(item.is_active) : true),
    is_active: item.is_active !== undefined ? Boolean(item.is_active) : (item.isActive !== undefined ? Boolean(item.isActive) : true),
    updatedAt: item.updatedAt || item.updated_at || new Date().toISOString(),
    updated_at: item.updated_at || item.updatedAt || new Date().toISOString()
  };
}

export async function getStartupOpportunities(filter?: { category?: string; query?: string }): Promise<any[]> {
  let results: any[] = [];

  // Try fetching from Supabase first
  try {
    let queryBuilder = supabase.from('startup_opportunities').select('*');
    if (filter?.category && filter.category !== 'All') {
      queryBuilder = queryBuilder.eq('category', filter.category);
    }
    const { data, error } = await queryBuilder;
    if (!error && Array.isArray(data) && data.length > 0) {
      results = data.map(normalizeOpportunity);
    }
  } catch (err) {
    console.warn('[Supabase DB] getStartupOpportunities error, checking local fallback:', err);
  }

  // Fallback to local file if Supabase empty
  if (results.length === 0) {
    const localDb = readLocalOppDb();
    results = Object.values(localDb.opportunities).map(normalizeOpportunity);
    if (filter?.category && filter.category !== 'All') {
      results = results.filter(item => item.category === filter.category);
    }
  }

  if (filter?.query) {
    const qLower = filter.query.toLowerCase();
    results = results.filter(item => 
      item.title?.toLowerCase().includes(qLower) ||
      item.provider?.toLowerCase().includes(qLower) ||
      item.description?.toLowerCase().includes(qLower)
    );
  }

  return results.sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
}

export async function saveStartupOpportunity(item: any) {
  const opp = normalizeOpportunity(item);
  
  // Save to local file cache
  const localDb = readLocalOppDb();
  localDb.opportunities[opp.id] = opp;
  writeLocalOppDb(localDb);

  // Upsert to Supabase
  try {
    const { error } = await supabase.from('startup_opportunities').upsert(opp);
    if (error) {
      console.warn('[Supabase DB] saveStartupOpportunity cloud warning:', error.message);
      return { success: true, localOnly: true, opportunity: opp, error: error.message };
    }
    return { success: true, opportunity: opp };
  } catch (err: any) {
    console.warn('[Supabase DB] saveStartupOpportunity exception:', err);
    return { success: true, localOnly: true, opportunity: opp, error: err?.message };
  }
}

export async function deleteStartupOpportunity(id: string) {
  const localDb = readLocalOppDb();
  if (localDb.opportunities[id]) {
    delete localDb.opportunities[id];
    writeLocalOppDb(localDb);
  }

  try {
    await supabase.from('startup_opportunities').delete().eq('id', id);
  } catch (err) {
    console.warn('[Supabase DB] deleteStartupOpportunity error:', err);
  }

  return { success: true, id };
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

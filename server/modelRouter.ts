/**
 * Intelligent Dynamic Model Router for Personal CA
 * Auto-selects the model that works best at the moment based on:
 * 1. Task/Query Complexity (forensics, statutory drafting, tax math, fast QA)
 * 2. Attachment / Document Modality (OCR, text payloads, images)
 * 3. Real-time Model Health & Availability (rate limits, recent failure rate, latency)
 */

import { DEFAULT_OPENROUTER_MODELS, normalizeModelSlug } from './chatConstants.ts';

export interface ModelHealthRecord {
  model: string;
  consecutiveFailures: number;
  lastFailureTime: number;
  lastFailureReason?: string;
  successCount: number;
  lastSuccessTime: number;
  latencyMovingAvgMs: number;
}

// In-memory health tracker for candidate models
const modelHealthMap = new Map<string, ModelHealthRecord>();

function getOrCreateRecord(model: string): ModelHealthRecord {
  let record = modelHealthMap.get(model);
  if (!record) {
    record = {
      model,
      consecutiveFailures: 0,
      lastFailureTime: 0,
      successCount: 0,
      lastSuccessTime: 0,
      latencyMovingAvgMs: 1500
    };
    modelHealthMap.set(model, record);
  }
  return record;
}

export function recordModelSuccess(model: string, latencyMs: number) {
  const norm = normalizeModelSlug(model);
  const record = getOrCreateRecord(norm);
  record.consecutiveFailures = 0;
  record.successCount++;
  record.lastSuccessTime = Date.now();
  record.latencyMovingAvgMs = Math.round(record.latencyMovingAvgMs * 0.7 + latencyMs * 0.3);
}

export function recordModelFailure(model: string, reason?: string) {
  const norm = normalizeModelSlug(model);
  const record = getOrCreateRecord(norm);
  record.consecutiveFailures++;
  record.lastFailureTime = Date.now();
  record.lastFailureReason = reason || 'failure';
}

export type QueryTaskType = 'drafting' | 'calculation' | 'forensic_document' | 'rapid_qa' | 'general_cfo';

export function classifyQueryTask(query: string, attachments?: any[]): QueryTaskType {
  if (Array.isArray(attachments) && attachments.length > 0) {
    return 'forensic_document';
  }

  const q = (query || '').toLowerCase();

  // Drafting formal statutory documents
  const draftKeywords = [
    'draft', 'agreement', 'deed', 'contract', 'board resolution', 'notice reply',
    'affidavit', 'nda', 'power of attorney', 'mou', 'bylaws', 'articles of association',
    'memorandum', 'statutory instrument', 'format for'
  ];
  if (draftKeywords.some(kw => q.includes(kw))) {
    return 'drafting';
  }

  // Numerical & mathematical tax computation
  const calcKeywords = [
    'calculate', 'computation', 'estimator', 'estimate', 'tax slab', '87a',
    'standard deduction', 'ltcg', 'stcg', 'capital gains', 'hra exemption',
    '43b(h)', 'interest u/s 234', 'tds rate', 'advance tax', 'gratuity', 'emi',
    'sip', 'burn rate', 'runway', 'how much tax'
  ];
  if (calcKeywords.some(kw => q.includes(kw))) {
    return 'calculation';
  }

  // Short, fast queries
  if (q.length < 50 && !q.includes('detail') && !q.includes('explain')) {
    return 'rapid_qa';
  }

  return 'general_cfo';
}

/**
 * Returns candidate models ordered by suitability for the specific task
 */
function getBaseCandidatesForTask(task: QueryTaskType): string[] {
  switch (task) {
    case 'drafting':
      return [
        'nvidia/nemotron-3.5-super-vl:free',
        'nvidia/nemotron-3-ultra-550b-a55b:free',
        'poolside/laguna-s-2.1:free',
        'dots-studio/dots-3-note-preview:free',
        'minimax/minimax-m3.1-flash:free',
        'nvidia/nemotron-3.5-lightning:free',
        'cohere/north-mini-code:free',
        'openrouter/free'
      ];

    case 'calculation':
      return [
        'nvidia/nemotron-3.5-super-vl:free',
        'poolside/laguna-s-2.1:free',
        'nvidia/nemotron-3.5-lightning:free',
        'nvidia/nemotron-3-ultra-550b-a55b:free',
        'minimax/minimax-m3.1-flash:free',
        'cohere/north-mini-code:free',
        'dots-studio/dots-3-note-preview:free',
        'openrouter/free'
      ];

    case 'forensic_document':
      return [
        'nvidia/nemotron-3.5-super-vl:free',
        'dots-studio/dots-3-note-preview:free',
        'nvidia/nemotron-3-ultra-550b-a55b:free',
        'poolside/laguna-s-2.1:free',
        'minimax/minimax-m3.1-flash:free',
        'nvidia/nemotron-3.5-lightning:free',
        'openrouter/free'
      ];

    case 'rapid_qa':
      return [
        'nvidia/nemotron-3.5-super-vl:free',
        'poolside/laguna-s-2.1:free',
        'dots-studio/dots-3-note-preview:free',
        'nvidia/nemotron-3.5-lightning:free',
        'minimax/minimax-m3.1-flash:free',
        'liquid/lfm-2.5-2.6b:free',
        'openrouter/free'
      ];

    case 'general_cfo':
    default:
      return [
        'openrouter/free',
        'nvidia/nemotron-3.5-super-vl:free',
        'poolside/laguna-s-2.1:free',
        'nvidia/nemotron-3.5-lightning:free',
        'nvidia/nemotron-3-ultra-550b-a55b:free',
        'minimax/minimax-m3.1-flash:free',
        'dots-studio/dots-3-note-preview:free',
        'cohere/north-mini-code:free',
        'liquid/lfm-2.5-2.6b:free'
      ];
  }
}

/**
 * Calculates real-time composite score for a model at this exact moment
 */
function computeModelHealthScore(model: string, baseRank: number): number {
  const norm = normalizeModelSlug(model);
  const record = modelHealthMap.get(norm);
  let score = 100 - baseRank * 8; // Higher base score for top task matches

  if (!record) {
    return score; // Untried model, neutral score
  }

  const now = Date.now();
  const timeSinceFailure = now - record.lastFailureTime;

  // Severe penalty if failed very recently (cooling off period: 60 seconds)
  if (record.consecutiveFailures > 0 && timeSinceFailure < 60000) {
    score -= 40 * record.consecutiveFailures;
  } else if (record.consecutiveFailures > 0 && timeSinceFailure < 180000) {
    score -= 15 * record.consecutiveFailures;
  }

  // Bonus for consistent successes
  if (record.successCount > 0 && record.consecutiveFailures === 0) {
    score += Math.min(record.successCount * 2, 20);
  }

  // Penalty for high latency (> 5s)
  if (record.latencyMovingAvgMs > 5000) {
    score -= 15;
  } else if (record.latencyMovingAvgMs < 1200) {
    score += 8; // Low latency bonus
  }

  return score;
}

/**
 * Automatically selects the model that works best at the moment,
 * returning an ordered candidate list with the top-performing model first.
 */
export function selectBestModelAtMoment(
  query: string, 
  attachments?: any[], 
  requestedModel?: string
): { primaryModel: string; candidateList: string[]; taskType: QueryTaskType } {
  const taskType = classifyQueryTask(query, attachments);
  const baseCandidates = getBaseCandidatesForTask(taskType);

  // If user explicitly picked a specific model (and not 'auto')
  if (requestedModel && requestedModel !== 'auto') {
    const normRequested = normalizeModelSlug(requestedModel);
    const candidateList = [
      normRequested,
      ...baseCandidates.filter(m => normalizeModelSlug(m) !== normRequested)
    ];
    return {
      primaryModel: normRequested,
      candidateList,
      taskType
    };
  }

  // Auto-selection mode: rank candidates dynamically by current health and score
  const scored = baseCandidates.map((model, idx) => ({
    model,
    score: computeModelHealthScore(model, idx)
  }));

  scored.sort((a, b) => b.score - a.score);

  const candidateList = scored.map(s => s.model);

  // Also include any other available models that might not have been in the base list
  for (const m of DEFAULT_OPENROUTER_MODELS) {
    if (!candidateList.includes(m)) {
      candidateList.push(m);
    }
  }

  return {
    primaryModel: candidateList[0] || 'openrouter/free',
    candidateList,
    taskType
  };
}

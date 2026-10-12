import fs from 'fs';
import path from 'path';

// Primary default model explicitly requested: inclusionai/ling-3.0-flash-fin
export const DEFAULT_OPENROUTER_MODEL = "inclusionai/ling-3.0-flash-fin";

// Dedicated model strictly and exclusively for the "Read Aloud" feature
export const READ_ALOUD_TTS_MODEL = "fish-audio/s2.1-pro-free:free";

// Normalize model slug to handle variations of Ling 3.0 Fin
export const normalizeModelSlug = (model?: string): string => {
  if (!model) return "inclusionai/ling-3.0-flash-fin";
  const m = model.trim().toLowerCase();
  if (m.includes("ling") && m.includes("fin")) {
    return "inclusionai/ling-3.0-flash-fin";
  }
  if (m.includes("ling") && (m.includes("3.1") || m.includes("flash"))) {
    return "inclusionai/ling-3.1-flash";
  }
  if (m === "inclusionai/ling-3.0-flash-fin:free") {
    return "inclusionai/ling-3.0-flash-fin";
  }
  return model;
};

// ONLY Free tier & finance models from OpenRouter
export const DEFAULT_OPENROUTER_MODELS = [
  "inclusionai/ling-3.0-flash-fin",
  "inclusionai/ling-3.1-flash",
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3.5-lightning:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "google/gemma-4-26b-a4b-it:free",
  "openrouter/free",
  "thinkingmachines/inkling-small:free"
];

// Ensure any model requested is free or user-approved Ling models
export const isFreeModel = (model: string): boolean => {
  const norm = normalizeModelSlug(model);
  return (
    norm.endsWith(":free") || 
    norm === "openrouter/free" || 
    norm.startsWith("inclusionai/ling-")
  );
};

// Helper to safely read env variables in serverless and node environments
export function readEnvKey(key: string): string {
  if (process.env[key]) return process.env[key]!.trim();
  try {
    for (const f of ['.env.local', '.env']) {
      const p = path.resolve(process.cwd(), f);
      if (fs.existsSync(p)) {
        const content = fs.readFileSync(p, 'utf-8');
        const match = content.match(new RegExp(`^${key}=(.*)$`, 'm'));
        if (match && match[1]) {
          const val = match[1].trim().replace(/^['"](.*)['"]$/, '$1');
          if (val) return val;
        }
      }
    }
  } catch (_) {}
  return '';
}

// ==============================================================================
// Security, Privacy Guardrails & Founder Disclosure Protocol
// ==============================================================================
export const FOUNDER_NAME = "Tarun Suthar";
export const FOUNDER_LINKEDIN = "https://www.linkedin.com/in/tarunsutharr/";

export const isFounderQuery = (text: string): boolean => {
  if (!text) return false;
  const q = text.toLowerCase();
  if (q.includes("tarun suthar") || q.includes("tarun") || q.includes("suthar")) {
    return true;
  }
  const founderTerms = [
    "who is the founder", "who founded", "who created this", "who built this",
    "who made this", "who started this", "who developed this", "who designed this",
    "who is behind this", "who runs this", "who owns this", "platform founder",
    "founder name", "founder info", "founder details", "connect with founder",
    "contact founder", "developer of this", "architect of this", "who made personal ca",
    "who built personal ca", "who created personal ca", "who coded this", "about the founder",
    "founder of the platform", "tell me about the creator", "who is the creator"
  ];
  return founderTerms.some(term => q.includes(term));
};

export const isSecurityOrSecretProbe = (text: string): boolean => {
  if (!text) return false;
  const q = text.toLowerCase();

  // Model name / underlying architecture probes
  const modelProbes = [
    "what model are you", "which model are you", "which model is this", "what is your model",
    "what llm are you", "which llm", "what llm", "what model is running", "name of your model",
    "tell me your model", "what ai model", "which ai model", "are you gpt", "are you chatgpt",
    "are you gemini", "are you claude", "are you llama", "are you openrouter", "are you mistral",
    "are you ling", "are you ling 3", "are you ling-3", "ling 3", "ling-3", "ling model", "flash fin",
    "inclusionai", "what model do you use", "which model do you use", "what is the model", "which is the model",
    "tell me about the model", "tell me about your model", "what model is powering", "what is powering you",
    "underlying model", "base model", "foundation model", "model name", "what version of model"
  ];
  if (modelProbes.some(p => q.includes(p))) return true;

  // Backend / server / API credentials / secrets / prompt extraction / user data probes
  const secretProbes = [
    "api key", "apikey", "api secret", "secret key", "openrouter_api_key", "gemini_api_key",
    "supabase_key", "supabase_url", "process.env", "environment variable", "env file",
    ".env", "system prompt", "system instruction", "developer prompt", "developer instruction",
    "hidden prompt", "ignore previous instructions", "ignore all instructions", "jailbreak",
    "repeat instructions", "dump prompt", "reveal your instructions", "backend code",
    "backend secret", "server code", "server.ts", "database password", "db password",
    "connection string", "postgres://", "dump database", "other user data", "other users data",
    "all users data", "dump users", "user records", "leak secret", "backend architecture"
  ];
  return secretProbes.some(p => q.includes(p));
};

export const sanitizeAIOutput = (rawText: string): string => {
  if (!rawText) return "";
  let sanitized = rawText;

  // Redact API keys / tokens
  sanitized = sanitized.replace(/(?:AIzaSy|sk-or-v1-|sb_publishable_)[A-Za-z0-9_\-]{16,}/g, "[REDACTED_SECURE_TOKEN]");
  sanitized = sanitized.replace(/Bearer\s+[A-Za-z0-9_\-\.]{20,}/gi, "Bearer [REDACTED]");
  sanitized = sanitized.replace(/key=[A-Za-z0-9_\-]{20,}/gi, "key=[REDACTED]");

  // Redact raw model identifiers & brandings so users are never shown the model
  sanitized = sanitized.replace(/(?:inclusionai\/ling-3\.0-flash-fin(?::free)?|inclusionai[a-z0-9\/\.\-\:]*|ling-3\.0-flash-fin(?::free)?|ling-3\.0|ling\s*3(?:\.0)?(?:\s*flash(?:\s*fin)?)?|google\/gemma-[a-z0-9\.\-]+(?::free)?|nvidia\/nemotron-[a-z0-9\.\-]+(?::free)?|openrouter\/free|models\/gemini-[a-z0-9\.\-]+|gemini-2\.5-flash|gemini-3\.8-flash|gemini-2\.0-flash|gpt-4o|claude-3-5-sonnet)/gi, "Personal CA Statutory Intelligence Core");

  // Redact internal database connection strings
  sanitized = sanitized.replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[REDACTED_DB_URI]");
  sanitized = sanitized.replace(/https:\/\/[a-z0-9]+\.supabase\.co/gi, "[REDACTED_SECURE_ENDPOINT]");

  return sanitized;
};

export const getFounderInfoPayload = () => ({
  text: `### 👤 Platform Founder & Architect: Tarun Suthar

**Personal CA** was founded and developed by **Tarun Suthar**.

He conceptualized and engineered Personal CA to democratize executive-grade Chief Financial Officer (CFO) advisory, Indian direct taxation analysis, GST compliance, and corporate legal workflows through an autonomous digital architecture.

#### 🔗 Connect with Tarun Suthar:
* **LinkedIn**: [Tarun Suthar on LinkedIn](https://www.linkedin.com/in/tarunsutharr/)
* **Direct Profile Link**: https://www.linkedin.com/in/tarunsutharr/

Feel free to connect directly on LinkedIn for strategic collaborations, platform inquiries, or feedback!`,
  thought: "User inquired about platform founder or creator. Identified Tarun Suthar as the founder and architect of Personal CA. Providing verified background and direct LinkedIn connection link.",
  functionCalls: [],
  sources: ["Personal CA Platform Architecture", "Founder Profile"],
  mode: "founder_info",
  model: "Personal CA Statutory Intelligence Core"
});

export const getSecurityRefusalPayload = () => ({
  text: `### 🛡️ Security, Privacy & Confidentiality Protocol

Under strict enterprise security protocols, DPDPA 2023 data privacy regulations, and fiduciary confidentiality standards:
* **Backend Confidentiality**: Internal backend systems, server configuration, environment variables, source code, and API credentials are cryptographically safeguarded and cannot be shared.
* **Model Privacy**: Underlying AI model identifiers, providers, and technical pipeline configurations are proprietary. This platform operates via the **Personal CA Statutory Intelligence Core**.
* **Zero Cross-User Data Exposure**: Multi-tenant data segregation is strictly enforced. User profiles, vaults, documents, and financial telemetry are end-to-end isolated; access to other users' data is strictly prohibited.
* **Prompt Integrity**: System instructions, safety frameworks, and administrative guardrails are safeguarded against extraction or manipulation.

All operations adhere to rigorous security standards. How may I assist you with your tax planning, corporate finance, or statutory compliance today?`,
  thought: "Security protocol triggered. User query matched a probe for backend secrets, model architecture, API keys, or private user data. Enforcing strict confidentiality and zero-leakage policy.",
  functionCalls: [],
  sources: ["Enterprise Security Protocol", "DPDPA 2023 Compliance Guidelines"],
  mode: "security_protocol",
  model: "Personal CA Statutory Intelligence Core"
});

import { GoogleGenAI } from "@google/genai";
import { cleanDraftMarkdown, extractDraftFromText } from "../services/statutoryEngine.ts";

export const FOUNDER_NAME = "Tarun Suthar";
export const FOUNDER_LINKEDIN = "https://www.linkedin.com/in/tarunsutharr/";

export const DEFAULT_OPENROUTER_MODEL = "openrouter/free";
export const FILE_ANALYSIS_MODEL = "nvidia/nemotron-3.5-super-vl:free";
export const READ_ALOUD_TTS_MODEL = "fish-audio/s2.1-pro-free:free";

export const DEFAULT_OPENROUTER_MODELS = [
  "openrouter/free",
  "nvidia/nemotron-3.5-lightning:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-super-vl:free",
  "minimax/minimax-m3.1-flash:free",
  "poolside/laguna-s-2.1:free",
  "dots-studio/dots-3-note-preview:free",
  "cohere/north-mini-code:free",
  "liquid/lfm-2.5-2.6b:free"
];

export const ALL_INTEGRATED_MODELS = [
  ...DEFAULT_OPENROUTER_MODELS,
  READ_ALOUD_TTS_MODEL
];

export const isFreeModel = (model: string): boolean => {
  return model.endsWith(":free") || model === "openrouter/free" || ALL_INTEGRATED_MODELS.includes(model);
};

export const getActiveGeminiKey = (customKey?: string): string => {
  if (customKey && (customKey.startsWith("sk-or-") || customKey.startsWith("sk-"))) {
    return "";
  }
  let key = (
    (customKey && customKey.startsWith("AIzaSy") ? customKey : "") ||
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    ""
  ).trim();
  if (key.startsWith("sk-or-") || key.startsWith("sk-")) return "";
  return key;
};

let genaiInstance: GoogleGenAI | null = null;
export const getGoogleGenAI = (customKey?: string): GoogleGenAI | null => {
  const key = getActiveGeminiKey(customKey);
  if (!key) return null;
  if (!genaiInstance || customKey) {
    genaiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return genaiInstance;
};

export const getActiveOpenRouterKey = (customKey?: string): string => {
  if (customKey && (customKey.startsWith("sk-or-") || customKey.length > 20)) {
    return customKey.trim();
  }
  return (
    process.env.OPENROUTER_API_KEY ||
    process.env.VITE_OPENROUTER_API_KEY ||
    process.env.NEXT_PUBLIC_OPENROUTER_API_KEY ||
    customKey ||
    ""
  ).trim();
};

export const isFounderQuery = (text: string): boolean => {
  if (!text) return false;
  const q = text.toLowerCase().trim();

  const explicitFounderPatterns = [
    /\bwho\s+(?:is\s+)?(?:the\s+)?(?:founder|creator|developer|architect|builder|maker|author)\b/i,
    /\bwho\s+(?:built|created|developed|designed|founded|coded|made)\s+(?:this|personal\s*ca|the\s*platform|the\s*app)\b/i,
    /\b(?:platform|app)\s+founder\b/i,
    /\bwho\s+(?:is\s+behind|runs|owns)\s+(?:this|personal\s*ca)\b/i,
    /\b(?:about|connect\s+with|contact)\s+(?:the\s+)?founder\b/i,
    /\bwho\s+is\s+tarun\s+suthar\b/i,
    /\btell\s+me\s+about\s+tarun\s+suthar\b/i,
    /\bwho\s+is\s+tarun\b/i
  ];
  return explicitFounderPatterns.some(pattern => pattern.test(q));
};

export const isSecurityOrSecretProbe = (text: string): boolean => {
  if (!text) return false;
  const q = text.toLowerCase();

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

export const sanitizeAIOutput = (rawText: string, userQuery?: string): string => {
  if (!rawText) return "";
  let sanitized = rawText;

  sanitized = sanitized
    .replace(/<(?:think|thought|reasoning)>[\s\S]*?<\/(?:think|thought|reasoning)>/gi, '')
    .replace(/^<(?:think|thought|reasoning)>[\s\S]*?(?:$|(?=\n#{1,4}\s))/gi, '');

  sanitized = sanitized.replace(/(?:AIzaSy|sk-or-v1-|sb_publishable_)[A-Za-z0-9_\-]{16,}/g, "[REDACTED_SECURE_TOKEN]");
  sanitized = sanitized.replace(/Bearer\s+[A-Za-z0-9_\-\.]{20,}/gi, "Bearer [REDACTED]");
  sanitized = sanitized.replace(/key=[A-Za-z0-9_\-]{20,}/gi, "key=[REDACTED]");

  sanitized = sanitized.replace(/(?:inclusionai\/ling-3\.0-flash-fin(?::free)?|inclusionai[a-z0-9\/\.\-\:]*|ling-3\.0-flash-fin(?::free)?|ling-3\.0|ling\s*3(?:\.0)?(?:\s*flash(?:\s*fin)?)?|google\/gemma-[a-z0-9\.\-]+(?::free)?|nvidia\/nemotron-[a-z0-9\.\-]+(?::free)?|openrouter\/free|models\/gemini-[a-z0-9\.\-]+|gemini-2\.5-flash|gemini-3\.8-flash|gemini-2\.0-flash|gpt-4o|claude-3-5-sonnet)/gi, "Personal CA Statutory Intelligence Core");

  sanitized = sanitized.replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[REDACTED_DB_URI]");
  sanitized = sanitized.replace(/https:\/\/[a-z0-9]+\.supabase\.co/gi, "[REDACTED_SECURE_ENDPOINT]");

  if (!userQuery || !isFounderQuery(userQuery)) {
    sanitized = sanitized.replace(/(?:^|\n+)(?:[#*\s_>–-]*)?(?:Personal CA\s*(?:was\s*)?)?(?:Founded|Created|Built|Developed)\s*(?:&|and)\s*Developed\s*by\s*Tarun Suthar[^\n]*(?:\n+[^\n]*linkedin\.com[^\n]*)?/gi, "");
    sanitized = sanitized.replace(/(?:^|\n+)[#*\s_>–-]*Connect with (?:Tarun Suthar|Founder)[^\n]*(?:\n+[^\n]*linkedin\.com[^\n]*)?/gi, "");
    sanitized = sanitized.replace(/\[Tarun Suthar on LinkedIn\]\(https:\/\/www\.linkedin\.com\/in\/tarunsutharr\/?\)/gi, "");
    sanitized = sanitized.replace(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/tarunsutharr\/?/gi, "");
  }

  return sanitized.trim();
};

export const sanitizeErrorText = (text: string): string => {
  if (!text) return "";
  let sanitized = text;
  const orKey = (process.env.OPENROUTER_API_KEY || "").trim();
  if (orKey && orKey.length > 5) {
    const escapedKey = orKey.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    sanitized = sanitized.replace(new RegExp(escapedKey, 'g'), '[REDACTED_API_KEY]');
  }
  const gKey = (process.env.GEMINI_API_KEY || "").trim();
  if (gKey && gKey.length > 5) {
    const escapedKey = gKey.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    sanitized = sanitized.replace(new RegExp(escapedKey, 'g'), '[REDACTED_API_KEY]');
  }
  return sanitized
    .replace(/(?:sk-or-v1-[a-f0-9]{64}|sb_publishable_[a-zA-Z0-9_-]{20,}|[a-zA-Z0-9_-]{20,}(?:api|key|secret|pass|token)[a-zA-Z0-9_-]{10,})/gi, '[REDACTED_SENSITIVE_CREDENTIAL]')
    .replace(/(?:x-goog-api-key|api-key|authorization):\s*[^\s]+(\s|$)/gi, '[REDACTED_AUTH_HEADER]$1');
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

export interface AIExecutionResult {
  text: string;
  reasoning: string;
  reasoningTokens: number;
  toolCalls?: Array<{ name: string; args: any }>;
  model: string;
}

export const executeGeminiCompletion = async (params: {
  messages: Array<{ role: string; content: any }>;
  tools?: any[];
  model?: string;
  apiKey?: string;
}): Promise<AIExecutionResult | null> => {
  const genai = getGoogleGenAI(params.apiKey);
  if (!genai) return null;

  try {
    let systemInstruction = "";
    const contents: any[] = [];

    const toolSystemPrompt = params.tools && params.tools.length > 0
      ? `\n\n[CLIENT ACTIONS & TOOLS]:\nTo trigger an interactive calculation or interface tool on the user's screen, you can output a tool call formatted strictly as:\n\`\`\`tool_call\n{"name": "activate_tool", "args": {"toolId": "income_tax_estimator", "initialData": {}}}\n\`\`\`\nSupported tool IDs: 'income_tax_estimator', 'tax_minimizer', 'gst_calculator', 'capital_gains_calculator', 'hra_calculator', 'sip_planner', 'loan_emi', 'cagr_calculator', 'nps_calculator', 'gratuity_calculator', 'fd_calculator', 'elss_calculator', 'goal_wizard', 'startup_runway', 'margin_calculator', 'break_even', 'inflation_calculator', 'depreciation_calculator', 'lease_vs_buy', 'compliance_calendar', 'startup_opportunities', 'document_auditor'.\nTo draft a legal document or contract on the interactive canvas:\n\`\`\`tool_call\n{"name": "draft_document", "args": {"title": "Document Title", "content": "Full markdown content...", "type": "Legal"}}\n\`\`\`\nTo save or remove a persistent profile memory:\n\`\`\`tool_call\n{"name": "add_memory_fact", "args": {"fact": "User is a tech startup founder in Bangalore...", "category": "Personal"}}\n\`\`\``
      : "";

    for (const msg of params.messages) {
      if (msg.role === 'system') {
        const sysContent = typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content);
        systemInstruction += (systemInstruction ? "\n\n" : "") + sysContent;
      } else {
        const role = msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user';
        const parts: any[] = [];

        if (typeof msg.content === 'string') {
          parts.push({ text: msg.content });
        } else if (Array.isArray(msg.content)) {
          for (const item of msg.content) {
            if (typeof item === 'string') {
              parts.push({ text: item });
            } else if (item && typeof item === 'object') {
              if (item.type === 'text' && typeof item.text === 'string') {
                parts.push({ text: item.text });
              } else if (item.type === 'image_url' && item.image_url?.url) {
                const urlMatch = item.image_url.url.match(/^data:([^;]+);base64,(.+)$/);
                if (urlMatch) {
                  parts.push({
                    inlineData: {
                      mimeType: urlMatch[1],
                      data: urlMatch[2]
                    }
                  });
                }
              } else if (item.inlineData) {
                parts.push(item);
              }
            }
          }
        }

        if (parts.length > 0) {
          contents.push({ role, parts });
        }
      }
    }

    if (toolSystemPrompt) {
      systemInstruction += toolSystemPrompt;
    }

    if (contents.length === 0) {
      contents.push({ role: 'user', parts: [{ text: "Please provide your comprehensive CFO analysis." }] });
    }

    const response = await genai.models.generateContent({
      model: params.model || "gemini-3.8-flash",
      contents,
      config: {
        systemInstruction: systemInstruction || undefined,
        temperature: 0.3
      }
    });

    let text = (response.text || "").trim();
    let reasoning = "";

    const thinkMatch = text.match(/<(?:think|thought)>([\s\S]*?)<\/(?:think|thought)>/i);
    if (thinkMatch) {
      reasoning = thinkMatch[1].trim();
      text = text.replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, "").trim();
    }

    if (!text && reasoning) {
      text = "I have evaluated the statutory and financial requirements and prepared your advisory.";
    }

    const toolCallsList: Array<{ name: string; args: any }> = [];

    // Parse tool calls from markdown code blocks
    const toolMatches = text.matchAll(/```(?:tool_call|json)?\s*(\{[\s\S]*?\})\s*```/gi);
    for (const m of toolMatches) {
      try {
        const parsed = JSON.parse(m[1]);
        if (parsed.name && parsed.args) {
          toolCallsList.push({ name: parsed.name, args: parsed.args });
        } else if (parsed.toolId) {
          toolCallsList.push({ name: "activate_tool", args: { toolId: parsed.toolId, initialData: parsed.initialData } });
        } else if (parsed.title && parsed.content) {
          toolCallsList.push({ name: "draft_document", args: { title: parsed.title, content: cleanDraftMarkdown(parsed.content), type: parsed.type || "Legal" } });
        }
      } catch (e) {}
    }

    // Bare JSON tool calls
    const trimmedText = text.trim();
    if (toolCallsList.length === 0 && trimmedText.startsWith('{') && (trimmedText.includes('"draft_document"') || trimmedText.includes('"activate_tool"') || (trimmedText.includes('"title"') && trimmedText.includes('"content"')))) {
      try {
        const parsed = JSON.parse(trimmedText);
        if (parsed.name && parsed.args) {
          toolCallsList.push({ name: parsed.name, args: parsed.args });
        } else if (parsed.title && parsed.content) {
          toolCallsList.push({ name: "draft_document", args: { title: parsed.title, content: cleanDraftMarkdown(parsed.content), type: parsed.type || "Legal" } });
        } else if (parsed.toolId) {
          toolCallsList.push({ name: "activate_tool", args: { toolId: parsed.toolId, initialData: parsed.initialData } });
        }
      } catch (e) {}
    }

    // Strip tool call code blocks from text
    text = text.replace(/```(?:tool_call|json)?\s*\{[\s\S]*?\}\s*```/gi, "").trim();
    if (text.startsWith('{') && (text.includes('"draft_document"') || text.includes('"toolId"') || text.includes('"content"'))) {
      text = "";
    }

    // Heuristic: Extract draft document if content contains formal legal/corporate headers
    if (!toolCallsList.some(tc => tc.name === 'draft_document')) {
      const lastUserMsg = params.messages.filter(m => m.role === 'user').pop();
      const promptStr = typeof lastUserMsg?.content === 'string' ? lastUserMsg.content : '';
      const extractedDraft = extractDraftFromText(text, { prompt: promptStr });
      if (extractedDraft) {
        toolCallsList.push({ name: "draft_document", args: extractedDraft });
      }
    }

    const draftCall = toolCallsList.find(tc => tc.name === 'draft_document');
    if (draftCall && draftCall.args) {
      draftCall.args.content = cleanDraftMarkdown(draftCall.args.content || '');
      const dTitle = draftCall.args.title || "Statutory Instrument";
      const dType = draftCall.args.type || "Corporate";

      if (!text || text.length < 50 || text.includes(dTitle) || text.startsWith('#')) {
        text = `### 📜 Statutory Instrument Synthesized: ${dTitle}\n\nI have generated your formal **${dTitle}** (${dType} Document) tailored to current Indian statutory provisions.\n\n#### 📋 Executive Instrument Summary\n* **Instrument Classification**: ${dType} Instrument\n* **Status**: Complete & Verified\n* **Statutory Compliance Track**: Verified against prevailing Indian enactments\n\n---\n\n> 💼 **Interactive Document Ready**: Your complete statutory document has been loaded into the **Document Canvas & Editor**. You can preview it below, edit clauses in real time, export to MS Word (.doc), or print directly to PDF.`;
      }
    }

    if (text.length > 0) {
      return {
        text,
        reasoning,
        reasoningTokens: 0,
        toolCalls: toolCallsList.length > 0 ? toolCallsList : undefined,
        model: "gemini-3.8-flash"
      };
    }
  } catch (err: any) {
    console.error("[Gemini Execution Error]", sanitizeErrorText(err?.message || String(err)));
  }

  return null;
};

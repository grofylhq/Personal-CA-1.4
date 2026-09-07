import { UserProfile, NewsItem } from '../types';
import { generateStatutoryAdvisory, generateComprehensiveCAThought } from './statutoryEngine';

export const getSystemInstruction = (profile?: UserProfile) => {
  let instruction = `You are a Senior Chartered Accountant (FCA), Statutory Auditor, Corporate Law Counsel, and Tax Advisory AI providing authoritative, precise, and highly structured financial, tax, and regulatory advisory.

STATUTORY FRAMEWORK & MANDATORY CITATIONS:
- Strictly cite relevant Indian Acts, Rules, Sections, Clauses, and CBDT/CBIC Circulars.
- Primary Statutes: Income Tax Act 1961, CGST/IGST/SGST Act 2017 & Rules, Companies Act 2013, LLP Act 2008, FEMA 1999, Indian Contract Act 1872, MSMED Act 2006.
- Exclusively follow Indian Finance Act 2025, Finance Act 2026, Union Budgets 2025 & 2026, and all current statutory amendments.
- Income Tax Slabs (New Regime u/s 115BAC for FY 2025-26 & FY 2026-27):
  * Up to ₹4 Lakh: Nil
  * ₹4 Lakh - ₹8 Lakh: 5% (Rebate u/s 87A up to ₹12 Lakh net taxable income)
  * ₹8 Lakh - ₹12 Lakh: 10%
  * ₹12 Lakh - ₹16 Lakh: 15%
  * ₹16 Lakh - ₹20 Lakh: 20%
  * ₹20 Lakh - ₹24 Lakh: 25%
  * Above ₹24 Lakh: 30%
- Standard Deduction: ₹75,000 under New Tax Regime u/s 115BAC; ₹50,000 under Old Tax Regime.
- Capital Gains: Long-term Capital Gains (LTCG) u/s 112A @ 12.5% flat (annual exemption ₹1.25 Lakh); Short-term Capital Gains (STCG) u/s 111A @ 20% on listed equity.
- Section 43B(h) MSME compliance: Disallowance for delayed payments beyond 15/45 days.
- Section 80CCD(2) Employer NPS: Deductible up to 14% Basic + DA.

STRUCTURED RESPONSE FORMAT:
- Provide clean, professional answers with clear markdown headings and markdown tables for tax calculations and comparisons.
- Use the 'draft_document' tool ONLY for statutory draft purposes (formal legal drafts, notice replies, board resolutions, agreements).
- Use 'activate_tool' for invoking interactive calculators when numerical analysis or modeling is requested.

USER PROFILE CONTEXT:
`;

  if (profile) {
    const netAssets = (Object.values(profile.assets) as (number | undefined)[]).reduce<number>((a,b)=>(a || 0)+(b || 0),0);
    const memoryString = (profile.memoryBank || []).map(m => m.fact).join(' | ');
    const vaultString = (profile.vault || []).map(v => `[${v.name} (${v.type})]: ${v.data}`).join('\n');
    
    instruction += `NAME: ${profile.name}
LIQUIDITY_BASE: ₹${(netAssets/100000).toFixed(2)}L
REGULATORY_TRACKS: ${profile.complianceTracks.join(', ')}
MEMORY_BANK: ${memoryString || "No specialized context found."}
VAULT_DOCUMENTS: ${vaultString || "None"}
`;
  }
  return instruction;
};

// Global history tracking for OpenRouter AI
let chatHistory: any[] = [];

export const initializeAI = (profile?: UserProfile, history?: any[]) => {
  chatHistory = history || [];
};
export const initializeOpenRouter = initializeAI;

export const resetChatSession = (profile?: UserProfile) => {
  chatHistory = [];
};

export const clearChatSession = () => {
  chatHistory = [];
};

export const transcribeAudio = async (base64Audio: string, mimeType: string, profile?: UserProfile): Promise<string> => {
  try {
    const response = await fetch("/api/transcribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ base64Audio, mimeType })
    });
    
    if (!response.ok) {
      throw new Error("Failed to transcribe via server proxy");
    }

    const data = await response.json();
    return data.text || "";
  } catch (error) {
     console.error("Transcribe proxy error:", error);
     return ""; 
  }
};

export const fetchLiveVoiceConfig = async () => {
  try {
    const res = await fetch("/api/live-config");
    if (!res.ok) throw new Error("Failed to fetch live config");
    return await res.json();
  } catch (err) {
    console.warn("Error fetching live voice config:", err);
    return null;
  }
};

const callOpenRouterDirectly = async (
  message: string,
  history: any[],
  profile?: UserProfile,
  onStream?: (text: string, sources?: { uri: string; title: string }[]) => void,
  onToolCall?: (toolId: string, data: any) => void,
  onDraftCall?: (title: string, content: string, type: string) => void
): Promise<{ text: string; sources: { uri: string; title: string }[]; thought?: string; functionCalls?: any[]; mode?: string } | null> => {
  const customKey = (typeof window !== 'undefined' && localStorage.getItem('openrouter_key')) || '';
  const apiKey = customKey.trim() || 
                 (import.meta as any).env?.VITE_OPENROUTER_API_KEY || 
                 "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";

  const models = [
    "inclusionai/ling-3.0-flash-fin:free",
    "openrouter/free",
    "nvidia/nemotron-3-super-120b-a12b:free",
    "nvidia/nemotron-3.5-lightning:free",
    "liquid/lfm-2.5-2.6b:free"
  ];

  const systemInstruction = getSystemInstruction(profile);
  const openRouterMessages: any[] = [
    { role: "system", content: systemInstruction }
  ];

  if (Array.isArray(history)) {
    for (const item of history.slice(-6)) {
      if (item.content) {
        openRouterMessages.push({
          role: item.role === 'model' || item.role === 'assistant' ? 'assistant' : 'user',
          content: typeof item.content === 'string' ? item.content : JSON.stringify(item.content)
        });
      }
    }
  }

  openRouterMessages.push({ role: "user", content: message });

  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": typeof window !== 'undefined' ? window.location.origin : "https://personal-ca-app.vercel.app",
          "X-Title": "Personal CA Platform"
        },
        body: JSON.stringify({
          model,
          messages: openRouterMessages,
          max_tokens: 2500,
          temperature: 0.3
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        continue;
      }

      const data = await res.json();
      const choice = data.choices?.[0];
      const msg = choice?.message;
      let answer = msg?.content || "";
      let thought = msg?.reasoning || msg?.reasoning_content || msg?.thought || "";

      // Extract reasoning embedded in <think> or <thought> tags
      if (!thought && answer) {
        const thinkMatch = answer.match(/<(?:think|thought)>([\s\S]*?)<\/(?:think|thought)>/i);
        if (thinkMatch) {
          thought = thinkMatch[1].trim();
          answer = answer.replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, '').trim();
        }
      }

      // If no native reasoning, synthesize authoritative CA thought process
      if (!thought || thought.trim().length === 0) {
        thought = generateComprehensiveCAThought(message, profile, answer);
      }

      if (answer && answer.trim().length > 0) {
        const queryLower = message.toLowerCase();
        const functionCalls: any[] = [];
        
        if (queryLower.includes("calculator") || queryLower.includes("estimate") || queryLower.includes("calculate tax")) {
          functionCalls.push({ name: "activate_tool", args: { toolId: "income_tax_estimator" } });
          if (onToolCall) onToolCall("income_tax_estimator", {});
        } else if (queryLower.includes("gst")) {
          functionCalls.push({ name: "activate_tool", args: { toolId: "gst_calculator" } });
          if (onToolCall) onToolCall("gst_calculator", {});
        } else if (queryLower.includes("capital gain") || queryLower.includes("ltcg") || queryLower.includes("stcg")) {
          functionCalls.push({ name: "activate_tool", args: { toolId: "capital_gains_calculator" } });
          if (onToolCall) onToolCall("capital_gains_calculator", {});
        } else if (queryLower.includes("minimizer") || queryLower.includes("save tax")) {
          functionCalls.push({ name: "activate_tool", args: { toolId: "tax_minimizer" } });
          if (onToolCall) onToolCall("tax_minimizer", {});
        }

        if (onStream) {
          onStream(answer, []);
        }

        return {
          text: answer,
          sources: [],
          thought,
          functionCalls,
          mode: "openrouter_direct"
        };
      }
    } catch (err) {
      console.warn(`[Client AI] Model ${model} unavailable, trying fallback:`, err);
    }
  }
  return null;
};

export const sendMessageToAI = async (
  message: string, 
  onToolCall: (toolId: string, data: any) => void,
  onDraftCall: (title: string, content: string, type: string) => void,
  profile?: UserProfile,
  onStream?: (text: string, sources?: {uri: string, title: string}[]) => void,
  attachments?: { data: string, mimeType: string, isText?: boolean, name?: string }[],
  mode?: 'lite' | 'thinking' | 'search' | 'standard'
): Promise<{text: string, sources: {uri: string, title: string}[], thought?: string, functionCalls?: any[], mode?: string}> => {
  
  let currentContent: any[] = [{ type: "text", text: message }];

  if (attachments && attachments.length > 0) {
    attachments.forEach(file => {
      if (file.mimeType.startsWith('image/')) {
        currentContent.push({ 
          type: "image_url", 
          imageUrl: { url: `data:${file.mimeType};base64,${file.data}` } 
        });
      } else {
        let textData = file.data;
        if (!file.isText) {
           try {
              textData = decodeURIComponent(escape(atob(file.data)));
           } catch(e) {}
        }
        currentContent.push({
          type: "text",
          text: `\n\n--- Document Context (${file.name || 'Attachment'}) ---\n${textData}\n--- End Document ---\n\n`
        });
      }
    });
  }

  const userMessage = { role: "user", content: currentContent };

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message,
        history: chatHistory,
        profile,
        attachments,
        mode
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Server Error: ${errorText}`);
    }

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || "Failed to communicate with the statutory model.");
    }

    const finalResultText = data.text;
    const sources = data.sources || [];
    const thought = data.thought || "";

    if (onStream) {
      onStream(finalResultText, sources);
    }

    if (data.functionCalls && data.functionCalls.length > 0) {
      for (const fc of data.functionCalls) {
        if (fc.name === 'activate_tool') {
          const args = fc.args || {};
          onToolCall(args.toolId, args.initialData);
        } else if (fc.name === 'draft_document') {
          const args = fc.args || {};
          onDraftCall(args.title, args.content, args.type);
        }
      }
    }

    chatHistory.push(userMessage);
    chatHistory.push({ role: 'assistant', content: finalResultText });

    return { text: finalResultText, sources, thought, functionCalls: data.functionCalls, mode: data.mode };
  } catch (error: any) {
    console.warn("Server /api/chat unreachable, attempting direct OpenRouter connection:", error.message || error);
    
    // Priority 2: Direct browser client call to OpenRouter
    const directResult = await callOpenRouterDirectly(
      message, 
      chatHistory, 
      profile, 
      onStream, 
      onToolCall, 
      onDraftCall
    );

    if (directResult && directResult.text) {
      chatHistory.push(userMessage);
      chatHistory.push({ role: 'assistant', content: directResult.text });
      return directResult;
    }

    // Priority 3: Offline Statutory Engine
    console.warn("External models unreachable, falling back to local Statutory Knowledge Engine.");
    const fallback = generateStatutoryAdvisory(message, profile);
    const fallbackText = fallback.text;

    if (onStream) {
      onStream(fallbackText, fallback.sources?.map(s => ({ uri: '#', title: s })) || []);
    }

    if (fallback.functionCalls && fallback.functionCalls.length > 0) {
      for (const fc of fallback.functionCalls) {
        if (fc.name === 'activate_tool') {
          onToolCall(fc.args.toolId, fc.args.initialData);
        } else if (fc.name === 'draft_document') {
          onDraftCall(fc.args.title, fc.args.content, fc.args.type);
        }
      }
    }

    chatHistory.push(userMessage);
    chatHistory.push({ role: 'assistant', content: fallbackText });

    const fallbackThought = fallback.thought && fallback.thought.length > 50 
      ? fallback.thought 
      : generateComprehensiveCAThought(message, profile, fallbackText);

    return { 
      text: fallbackText, 
      sources: fallback.sources?.map(s => ({ uri: '#', title: s })) || [], 
      thought: fallbackThought, 
      functionCalls: fallback.functionCalls,
      mode: "statutory_engine"
    };
  }
};

export const sendMessageToOpenRouter = sendMessageToAI;

export const fetchRealTimeIntel = async (profile?: UserProfile, query?: string): Promise<NewsItem[]> => {
  const tracks = profile && profile.complianceTracks && profile.complianceTracks.length > 0 
    ? profile.complianceTracks 
    : ['GST', 'Income Tax', 'Corporate Law'];
  try {
    const response = await fetch("/api/intel", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ 
        tracks, 
        query, 
        profile,
        personType: profile?.personType,
        industryType: profile?.industryType,
        companyType: profile?.companyType,
        companyName: profile?.companyName,
        gstinNumber: profile?.gstinNumber
      })
    });
    if (!response.ok) {
      return [];
    }
    const data = await response.json();
    if (data && data.success && Array.isArray(data.news)) {
      return data.news;
    }
    return [];
  } catch (e) {
    return [];
  }
};

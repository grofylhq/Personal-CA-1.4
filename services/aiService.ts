import { UserProfile, NewsItem } from '../types';
import { generateStatutoryAdvisory } from './statutoryEngine';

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

const getClientFallbackCAResponse = (message: string, profile?: UserProfile) => {
  const query = (message || "").toLowerCase();
  const name = profile?.name || "Taxpayer";
  let text = "";
  let functionCalls: any[] = [];

  if (query.includes("minimizer") || query.includes("save tax") || query.includes("minimize tax") || query.includes("tax planning") || query.includes("savings")) {
    text = `### 💼 Professional CA Advisory: Tax Savings & Legal Optimization\n\nHello **${name}**, let's optimize your tax structure legally under the **Indian Income Tax Act u/s 80C, 80D, and 80G**.\n\nKey tax-saving options:\n1. **Section 80C Deductions (limit: ₹1.5L)**: Invest in ELSS Mutual Funds, PPF, or Tax-Saving FDs.\n2. **Section 80D (Health Insurance)**: Medical insurance premium deduction up to ₹25,000 (₹50,000 for senior citizen parents).\n3. **Section 80CCD(1B) (NPS)**: Save an additional ₹50,000 u/s 80CCD(1B) above 80C.\n\nI have launched the **Tax Minimizer Engine** on your screen to calculate your live tax rebate!`;
    functionCalls.push({ name: "activate_tool", args: { toolId: "tax_minimizer" } });
  } else if (query.includes("slab") || query.includes("regime") || query.includes("old vs new") || query.includes("rate") || query.includes("estimator") || query.includes("calculate")) {
    text = `### 📊 Personal Income Tax Slab Comparison (Finance Act 2025 vs Finance Act 2026)\n\nHello **${name}**, under the **New Tax Regime** (Finance Act 2026):\n- **Standard Deduction**: ₹75,000\n- **Up to ₹4 Lakhs**: Exempt (Nil)\n- **₹4 Lakhs - ₹8 Lakhs**: 5% (Section 87A rebate up to ₹8L taxable)\n- **₹8 Lakhs - ₹12 Lakhs**: 10%\n- **₹12 Lakhs - ₹16 Lakhs**: 15%\n- **₹16 Lakhs - ₹20 Lakhs**: 20%\n- **₹20 Lakhs - ₹24 Lakhs**: 25%\n- **Above ₹24 Lakhs**: 30%\n\nI have pre-loaded the **Income Tax Estimator** on your screen to view your comparative liability!`;
    functionCalls.push({ name: "activate_tool", args: { toolId: "income_tax_estimator" } });
  } else if (query.includes("gst") || query.includes("indirect tax") || query.includes("igst") || query.includes("cgst")) {
    text = `### 🧾 GST Compliance & Statutory Schedules\n\nHello **${name}**, goods and services are classified under standard statutory schedules:\n- **0% (Exempt)**: Grains, fresh milk, statutory healthcare, education.\n- **5%**: Essential commodities, tea, coffee, life-saving medicines.\n- **12%**: Business software licenses, computers, state cloud infrastructure.\n- **18%**: Standard commercial services, consulting, SaaS, legal advisory.\n- **28%**: Luxury vehicles, aerated beverages.\n\nI have launched the **GST Calculator Tool** on your screen.`;
    functionCalls.push({ name: "activate_tool", args: { toolId: "gst_calculator" } });
  } else if (query.includes("capital gain") || query.includes("ltcg") || query.includes("stcg") || query.includes("equity") || query.includes("property") || query.includes("gold")) {
    text = `### 📈 Capital Gains Tax Reforms (Finance Act Amendments)\n\nHello **${name}**, key capital gains tax rules:\n1. **LTCG**: Flat **12.5%** on listed equities, mutual funds, real estate, and gold (with **₹1.25 Lakhs** exemption limit for listed equities).\n2. **STCG**: **20%** flat on listed equities.\n\nI have opened the **Capital Gains Calculator** in your workspace.`;
    functionCalls.push({ name: "activate_tool", args: { toolId: "capital_gains_calculator" } });
  } else if (query.includes("hra") || query.includes("rent")) {
    text = `### 🏠 HRA Exemption Rules u/s 10(13A)\n\nHello **${name}**, House Rent Allowance (HRA) exemption is the minimum of:\n1. Actual HRA received\n2. Rent paid minus 10% of basic salary\n3. 50% of basic salary (Metros: Mumbai, Delhi, Kolkata, Chennai) or 40% (Non-Metros)\n\nI have launched the **HRA Exemption Calculator** on your screen.`;
    functionCalls.push({ name: "activate_tool", args: { toolId: "hra_calculator" } });
  } else if (query.includes("nps") || query.includes("pension")) {
    text = `### ☂️ National Pension System (NPS) Statutory Benefits\n\nHello **${name}**, NPS deductions include:\n- **Section 80CCD(1B)**: Invest up to ₹50,000 for an exclusive deduction over Section 80C.\n- **Section 80CCD(2)**: Employer contribution up to 10% or 14% of basic salary.\n\nI have launched the **NPS Calculator** on your screen.`;
    functionCalls.push({ name: "activate_tool", args: { toolId: "nps_calculator" } });
  } else {
    text = `### 🏛️ Senior Chartered Accountant Advisor\n\nHello **${name}**, I am your Senior Financial & Tax Advisory Assistant.\n\nI can help you compute taxes, analyze capital gains, check GST schedules, or optimize Section 80C/80D investments.\n\nWhich compliance tool or calculation would you like me to open for you?`;
  }

  return { text, functionCalls };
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
    console.warn("Chat API offline/busy, falling back gracefully:", error.message || error);
    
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

    return { 
      text: fallbackText, 
      sources: fallback.sources?.map(s => ({ uri: '#', title: s })) || [], 
      thought: fallback.thought || "Statutory Knowledge Engine active.", 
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

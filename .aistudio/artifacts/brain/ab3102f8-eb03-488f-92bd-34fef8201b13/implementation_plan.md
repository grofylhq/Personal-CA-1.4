# Fix Chat Thinking-Text Leak on Circular Queries & Remove Dashboard Market Pulse

This plan resolves two issues:
1. **Chat Showing Thinking Process Instead of Advisory Output**: Fixes the AI chat pipeline so queries about latest circulars or "Ask CA Impact" always return a structured executive CFO advisory rather than raw internal chain-of-thought reasoning.
2. **Remove "Live Market, RBI & Tax Policy Pulse" from Dashboard**: Removes the `LiveMarketPulse` strip from the Financial Dashboard view to keep the dashboard clean and focused.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> **Root Cause of the "Thinking Process" Bug**:
> 1. **Reasoning Fallback Bug (`if (!text && reasoning) text = reasoning`)**: In both `server.ts` and `api/chat.ts`, when an OpenRouter reasoning model spent its token budget generating internal reasoning (`msg.reasoning` / `msg.reasoning_content`) and returned an empty `msg.content`, the server explicitly copied `reasoning` into `text`—causing the raw internal thinking monologue to be displayed as the chat answer.
> 2. **Unclosed `<think>` / `<thought>` Tags & Duplicate Context Bloat**: `dynamicRAGContext` was being injected twice into the prompt alongside live `treg` context, causing models to hit token limits mid-thought with unclosed `<think>` tags that bypassed the closing-tag regex.
> 3. **Semantic Cache Pollution**: Once a thinking-only response was produced, it was saved into `statutorySemanticCache`, causing subsequent circular queries to immediately return the cached thinking text.

- **Decision 1**: Never promote `reasoning` into `text`. Strip both closed and unclosed `<think>` / `<thought>` blocks, remove duplicate RAG context injection, clear polluted semantic cache entries, and synthesize a structured CFO Regulatory Advisory from live `treg` circulars whenever a model fails to produce final output.
- **Decision 2**: Remove the `LiveMarketPulse` component from `FinancialDashboard.tsx` while keeping live `treg` regulatory search in AI Chat, Intel Hub, and calculators.

---

## 1. Overview & Core Concept

- **What It Does**:
  - Ensures every chat consultation about latest CBDT, GST, MCA, RBI, or SEBI circulars (or triggered via "Ask CA Impact") renders a clean, structured **Executive Summary**, **Statutory & Circular Analysis**, **Financial Impact**, and **CFO Action Items** in the message body—keeping any reasoning strictly inside the collapsible thought drawer.
  - Removes the **Live Market, RBI & Tax Policy Pulse** section from the **Financial Dashboard**.
- **Target Audience / Persona**: Founders, business owners, and taxpayers consulting Personal CA for real-time regulatory impact and wealth tracking.
- **Key Value**: Clean, executive-ready answers in AI chat and a streamlined Financial Dashboard.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Asking Chat About Latest Circulars / Impact**: The user asks about a circular (e.g., *"What are the latest CBDT circulars?"* or clicks **Analyze Impact with CA** in Intel Hub / Calculators). The chat streams and renders the formatted markdown CFO advisory with clickable official source badges below the message, while internal reasoning stays neatly tucked inside the collapsible thought header.
  2. **Financial Dashboard**: Opens directly from the Executive Action & Status Bar into the **Financial Vitality Score** and **Quick Reconciliations** bento grid without the "Live Market, RBI & Tax Policy Pulse" banner.
- **Visual Identity & Theme**:
  - Maintains the existing Personal CA design system, typography, and dark/light theme tokens.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Strict Separation of `thought` vs. `text` in `/api/chat`**
  - *Chosen Approach*:
    - Remove `if (!text && reasoning) { text = reasoning; }` in `server.ts` and `api/chat.ts`.
    - Add a sanitizer that strips both closed (`<think>...</think>`, `<thought>...</thought>`) and unclosed/truncated (`<think>...$`, `<thought>...$`) reasoning blocks from `text`.
    - If a model returns only reasoning and empty `text`, reject that model attempt and move to the next candidate model.
    - Eliminate duplicate `getKnowledgeRAGContext` injection so models have ample token budget to complete their final output.
    - If all models time out on a live `treg` query, synthesize a structured CFO advisory directly from the fetched `treg` regulatory snippets so live circular facts are always presented in full markdown format.
  - *Why*: Guarantees raw thinking text can never leak into the visible chat response or pollute the semantic cache.

- **Decision 2: Remove `LiveMarketPulse` from `FinancialDashboard.tsx`**
  - *Chosen Approach*: Remove `<LiveMarketPulse ... />` from `FinancialDashboard.tsx` and clean up its unused import and prop wiring in `FinancialDashboard.tsx` and `App.tsx`.
  - *Why*: Directly fulfills your request to remove the "Live Market, RBI & Tax Policy Pulse" section from the dashboard.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Chat Response Sanitization Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    User Prompt / Circular Consultation                  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│             Smart Treg Grounding + Single RAG Context Pass              │
│   (Bypasses static semantic cache when live circular intent triggered)  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                 LLM Execution & Output Separation Guard                 │
│  1. Extract <think>/<thought> (closed & unclosed) into `thought` only   │
│  2. Reject empty `text` (never fallback `text = reasoning`)             │
│  3. If LLM fails, synthesize structured CFO markdown from live treg     │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     Clean Executive CFO Chat Output                     │
│  • Main Bubble: Structured Markdown Advisory + Verified Source Badges   │
│  • Collapsible Drawer: Internal CFO Reasoning (`thought`)               │
└─────────────────────────────────────────────────────────────────────────┘
```

### Interactive Component & State Mapping
- **Chat Pipeline (`server.ts` & `api/chat.ts`)**:
  - Bypass `statutorySemanticCache.lookup` when `tregIntent.trigger` is true so live regulatory queries always use fresh data and never return stale/polluted cache entries.
  - Clear any existing dynamic cache entries on startup/update and prevent caching responses that lack structured advisory content.
  - Update Gemini fallback model identifiers to valid production models (`gemini-2.5-flash`) and strip all `<thought>` / `<think>` blocks reliably.
  - Add `synthesizeLiveTregAdvisory(cleanMessage, tregSnippets, profile)` in `server/tregService.ts` as a guaranteed structured fallback when live `treg` snippets are available.
- **Financial Dashboard (`components/FinancialDashboard.tsx` & `App.tsx`)**:
  - Remove `<LiveMarketPulse defaultCategory="all" contextLabel="Live Market, RBI & Tax Policy Pulse" onConsultCA={onConsultCA} />` from `FinancialDashboard.tsx`.

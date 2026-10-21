# Implementation Plan: Chat Reliability, Model Selection & Consultation Flow Fixes

## 1. Root Cause Analysis

1. **Non-Working Model Options & Selection Glitches**
   - Several hardcoded model IDs in `constants.ts` and `server/chatConstants.ts` (such as `inclusionai/ling-3.1-flash`, `inclusionai/ling-3.0-flash-fin`, `nvidia/nemotron-3.5-lightning:free`, and `nvidia/nemotron-3-ultra-550b-a55b:free`) are invalid or unavailable on OpenRouter, causing HTTP 404/400 failures and cascading timeouts before reaching a working model.
   - `openrouter/free` (**Personal CFO RAG**) is OpenRouter's live free-model router and works reliably, yet the app defaults to `inclusionai/ling-3.1-flash` across `App.tsx`, `components/PromptBar.tsx`, `services/database.ts`, `services/aiService.ts`, and `server/chatConstants.ts`.
   - In `App.tsx`, the model selector trigger button in the prompt bar displays a static `"AI Model"` label instead of the active model's name, and selecting a model triggers a full profile reload via `syncService.subscribe('ALL')`, causing UI flicker and dropdown state resets.

2. **Identical Outputs Across Different Queries**
   - Both `/server.ts` and `/api/chat.ts` run `statutorySemanticCache.lookup(cleanMessage, { profile })` **before** calling any live AI model.
   - `server/semanticCache.ts` is pre-warmed with 20 broad regex/keyword patterns (matching common terms like `tax slab`, `115bac`, `ltcg`, `stcg`, `capital gain`, `43b`, `msme`, `gst`, `hra`, `advance tax`, `148`) plus fuzzy TF-IDF matching, returning identical canned responses whenever a query touches those topics.
   - When live models fail and fall back to `generateStatutoryAdvisory` in `services/statutoryEngine.ts`, static template blocks are returned for broad keyword matches.

3. **"Start Consult" Screen Repeatedly Showing Again**
   - `hasStarted` in `App.tsx` is initialized to `false` and repeatedly reset by a `useEffect` on `[currentUser?.profile?.currentSessionId]` that runs `setHasStarted((session.messages || []).length > 0)`, as well as in `handleLogin`, `onAuthStateChange`, and `syncCrossDeviceState`.
   - Whenever a user clicks **Start Consult**, creates a new consultation session (`messages: []`), or changes the selected AI model before sending a message, the profile/session sync re-evaluates `messages.length === 0` and resets `hasStarted` to `false`, kicking the user back to the "Start Consult" splash overlay.

---

## 2. Planned Changes

### A. Make "Personal CFO RAG" (`openrouter/free`) Default & Route All Options Through Working Live Models
- **Default Model Standardization**:
  - Set `openrouter/free` (**Personal CFO RAG**) as the default model across `constants.ts`, `server/chatConstants.ts`, `App.tsx`, `components/PromptBar.tsx`, `services/database.ts`, and `services/aiService.ts`, and auto-migrate legacy broken model IDs stored in `localStorage` to `openrouter/free`.
- **Reliable Live Routing for Every Model Option**:
  - Keep all user-facing model choices in `AVAILABLE_AI_MODELS` (`Personal CFO RAG` placed first as default, followed by specialized modes like `Ling 3.1 Flash`, `Step 3.5 Flash`, `DeepSeek R1`, `Nemotron 3.5`, `Llama 3.3 70B`, `Qwen3 235B`, etc.).
  - In `server/modelRouter.ts`, `server.ts`, and `api/chat.ts`, map every selectable model option to verified, working live endpoints (`openrouter/free`, verified live OpenRouter free models such as `meta-llama/llama-3.3-70b-instruct:free`, `deepseek/deepseek-r1:free`, `google/gemma-3-27b-it:free`, `qwen/qwen-2.5-72b-instruct:free`, and direct server-side Gemini fallback via `gemini-3-flash-preview` / `gemini-2.5-flash`).
  - Attach a model-specific analytical directive (e.g., Deep Statutory Reasoning, High-Speed Flash Advisory, Quantitative Tax Computation, Audit & Compliance Verification) to the system prompt based on the user's selected model so each option delivers a distinct, responsive, live AI experience without 404 failures.

### B. Always Generate Fresh AI Responses Online (Offline-Only Cache)
- **Bypass Pre-Execution Semantic Cache**:
  - Remove the pre-flight `statutorySemanticCache.lookup(...)` interception in `server.ts` (`/api/chat`) and `api/chat.ts` so every online user query goes directly to the live AI model with full conversation history, RAG context, and user profile context.
- **Offline / Emergency Fallback Only**:
  - Only consult `statutorySemanticCache` or the local statutory engine if all live AI endpoints (OpenRouter and Gemini) are unreachable or the client is offline, and include the user's specific query parameters when constructing fallback guidance.

### C. Fix "Start Consult" Screen Reset & Model Selector UI Glitches
- **Eliminate `hasStarted` Splash Resets**:
  - Initialize `hasStarted` to `true` once authenticated (or persist consultation entry state in `sessionStorage`/`localStorage`) and remove all `setHasStarted((session.messages || []).length > 0)` resets inside `useEffect([currentUser?.profile?.currentSessionId])`, `handleLogin`, `onAuthStateChange`, and `syncCrossDeviceState`.
  - Ensure clicking **Start Consult**, **New Chat**, or switching models stays smoothly inside the active consultation workspace without re-showing the splash screen.
- **Smooth Model Selector UX**:
  - Update the model selector button in `App.tsx` and `components/PromptBar.tsx` to clearly display the currently selected model's name (e.g., `Personal CFO RAG`) instead of a static `"AI Model"` label.
  - Prevent `syncService.subscribe('ALL')` from overwriting in-flight local state or resetting dropdowns when `preferredModel` is updated.

---

## 3. Verification Plan
- Run `compile_applet` to verify TypeScript compilation and bundle integrity across frontend and backend files.
- Verify that:
  1. The app opens directly into the active consultation workspace and never loops back to the "Start Consult" overlay when clicking consult, starting a new chat, or switching models.
  2. **Personal CFO RAG** (`openrouter/free`) is selected by default and displayed on the model selector button.
  3. Switching to any model in the selector updates the active model cleanly and returns fresh, query-specific AI responses for every prompt.

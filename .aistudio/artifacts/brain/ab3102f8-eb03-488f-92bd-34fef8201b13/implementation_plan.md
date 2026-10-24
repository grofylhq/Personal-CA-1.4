# Sovereign Financial Bento Dashboard Redesign

Upgrade the Personal CA Financial Dashboard into a high-precision, responsive 12-column Bento analytics workspace inspired by the reference Finance Bento architecture, harmonized with the Personal CA Sovereign Cyan, Indigo, and Emerald glass palette and bidirectionally synced with real-time user profile balance sheet, cashflow, goal, and ledger data.

## User Review & Critical Decisions

> [!IMPORTANT]
> The following architectural and design choices have been confirmed from your answers and govern the new dashboard implementation:

- **Confirmed Decision 1 — Sovereign Glass Palette**: Replace the reference neon lime/pink/copper gradients with Personal CA's Sovereign Cyan, Indigo, Emerald, and Obsidian/Slate glass surfaces (`backdrop-blur-2xl`), supporting both Dark and Light theme modes while preserving the signature inner rim highlights and atmospheric radial cores.
- **Confirmed Decision 2 — Unified Bento Grid + Expandable Deep-Dive Modules**: Lead with the 12-column Finance Bento grid (Net Worth Stream, 56-Tick Allocation Gauge, 4 KPI Tiles, Mirrored Cash Flow Waves, Alternative/Crypto & Gold Sparklines, and Equity/Debt Capsule Columns), followed by integrated, expandable deep-dive sections for the **Multi-Trajectory FIRE Compound Simulator**, **Full Transaction Ledger & Category Breakdown**, and **Strategic Optimization Insights**.
- **Confirmed Decision 3 — Indian Profile Balance Sheet Mapping in INR (`₹`)**: Dynamically compute all streams, gauges, and KPI tiles directly from `profile.assets`, `profile.liabilities`, `profile.monthlyIncome`, `profile.monthlyExpenses`, `profile.goals`, and `profile.transactions` using Indian statutory currency formatting (`₹`, `k`, `L`, `Cr`) with an interactive unit display mode (`Compact ₹ Cr/L` vs `Exact ₹`).

---

## 1. Overview & Core Concept

- **What It Does**: Transforms the financial dashboard into an interactive executive command center that visualizes net worth history, asset class allocation, vitality score, liquidity runway, liabilities & quick statutory tool launchers, goal capitalizations, mirrored income/spending cashflow waves, and market/portfolio breakdowns—while keeping every existing modal, calculator launcher, transaction logger, and FIRE simulator fully operational.
- **Target Audience / Persona**: Indian salaried professionals, founders, HUF/corporate entities, and Chartered Accountants tracking real-time solvency, tax optimization, and long-term compounding.
- **Key Value**: Eliminates visual clutter by unifying disjointed cards into a cohesive 12-column Bento grid where every chart is driven by live `UserProfile` state and every edit (income/expenses, goal contributions, logged transactions) immediately recalculates all charts and metrics.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Executive Header & Period/Format Controls**: View real-time Net Solvency status, switch historical time horizons (`1M`, `3M`, `1Y`, `All`), toggle number display (`Compact` vs `Full ₹`), open the **Adjust Monthly Flow** modal, or trigger **Log Transaction**.
  2. **Row 1 — Net Worth Stream (8 Cols) & Allocation Half-Gauge (4 Cols)**:
     - *Net Worth Stream*: Symmetrical 3-band stream graph mapping **Liquid & Fixed (`Cash + Emergency + Bonds + EPF/PPF`)**, **Equities (`Equity + Mutual Funds`)**, and **Real & Alternative Assets (`Real Estate + Gold + Crypto`)** net of liabilities, paired with the animated dot-matrix / tabular counter and interactive pointer-scrub tooltip.
     - *Allocation Half-Gauge*: 56-tick radial arc gauge showing the exact percentage of invested capital vs liquid reserves, with an interactive breakdown of all 9 Indian profile asset classes and debt-to-asset ratio.
  3. **Row 2 — 4 Executive KPI Bento Tiles (3 Cols Each on Desktop, 2x2 on Tablet, 1 Col on Mobile)**:
     - *Tile 1 — Financial Vitality & Return*: Displays the computed **Financial Vitality Score (0–100)**, statutory health status (`Optimal / Stable / Vulnerable`), savings ratio, and portfolio CAGR velocity.
     - *Tile 2 — Free Cash & Emergency Runway*: Displays liquid cash + emergency fund coverage in months (`Mo`) with the 36-tick animated runway bar against the 6-month statutory target.
     - *Tile 3 — Liabilities & Quick Statutory Reconciliations*: Displays active loan/credit obligations alongside one-click launchers for **Tax Matrix (`income_tax_estimator`)**, **Tax Minimizer (`tax_minimizer`)**, **HRA Exemption (`hra_calculator`)**, and **Runway Planner (`startup_runway`)**.
     - *Tile 4 — Goal Capitalizations*: Displays active `profile.goals` with animated 40-tick progress bars, target dates, **+ Log Contribution** triggers, and **+ Add Goal (`goal_wizard`)** / **SIP Planner (`sip_planner`)** actions.
  4. **Row 3 — Mirrored Cash Flow Waves (5 Cols), Gold/Crypto & Alternative Sparklines (4 Cols), Equity/MF/Debt Velocity Columns (3 Cols)**:
     - *Mirrored Cash Flow Waves*: Plots 6-month / 12-month **Monthly Inflow (Income)** above the midline and **Outflow & Statutory Tax** below the midline, synced with `profile.monthlyIncome`, `profile.monthlyExpenses`, and logged `profile.transactions`. Includes quick **Adjust Flow** and **Log Entry** triggers.
     - *Hard & Alternative Assets Card*: Displays Real Estate, Gold, and Crypto holdings from `profile.assets` with segmented share bars and 7-period trend sparklines.
     - *Core Growth & Fixed Capital Card*: Capsule column chart comparing Equity, Mutual Funds, EPF/PPF, Bonds, and Cash reserves with interactive hover tooltips.
  5. **Integrated Deep-Dive Modules Below the Bento Grid**:
     - **Strategic Optimization Insights**: Actionable tax and liquidity findings based on Section 115BAC slabs, savings rate, and emergency runway.
     - **Financial Freedom (FIRE) Compound Trajectory Simulator**: Full multi-trajectory simulation engine (`Breakdown`, `Scenarios`, `Velocity` views, `5Y / 10Y / 15Y / 20Y` horizon selector, `Nominal vs Real -6% CPI` inflation toggle, `4%–22%` CAGR slider, `8% FD / 12% Nifty / 15% Alpha` presets, and 4 FIRE KPI cards).
     - **Historical Cashflow & Transaction Ledger**: Full transaction logging modal, category filter (`All`, `Business`, `Personal`, `Tax`, `Investments`), and expandable transaction table with delete support.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Sovereign Financial Intelligence—precision dark obsidian (`#0a0a0a`) and crisp light slate (`#ffffff` / `#f8fafc`) surfaces with subtle radial atmospheric cores and `1px` specular inner rims.
  - *Color Palette & Mood*:
    - **Sovereign Indigo Core**: `#4f46e5` / `#6366f1` for Net Worth Stream and Primary Equity bands.
    - **Quantum Cyan Core**: `#0891b2` / `#06b6d4` for Mirrored Cash Flow and Allocation accents.
    - **Emerald Vitality Core**: `#059669` / `#10b981` for Vitality Score, Positive Surplus, and Growth Capsules.
    - **Amber & Violet Accents**: `#f59e0b` and `#8b5cf6` for Gold, Real Estate, and Alternative asset telemetry.
  - *Typography & Hierarchy*: `Satoshi` for card titles and section headers, `General Sans` for body copy and insights, and `JetBrains Mono` (`tabular-nums`) for all currency figures, percentages, tick labels, and tooltips.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Native React + SVG Rendering Over Imperative `innerHTML` Injection**
  - *Chosen Approach*: Convert the reference component's imperative DOM/SVG patterns into clean, reactive TypeScript/React SVG subcomponents with `ResizeObserver` responsiveness and Framer Motion / requestAnimationFrame transitions.
  - *Why*: Ensures zero memory leaks, seamless Light/Dark mode reactivity, direct access to React state (`profile`, modals, tool launchers), and instant re-rendering whenever the user updates their profile balances or logs a transaction.
- **Decision 2: Bidirectional Profile Sync & Historical Series Synthesis**
  - *Chosen Approach*: Derive the Net Worth stream history and Cash Flow waves deterministically from the user's current `profile.assets`, `profile.liabilities`, `profile.monthlyIncome`, `profile.monthlyExpenses`, and `profile.transactions` (using actual transaction dates when logged, and compounding backward from current balances and monthly surplus for historical months).
  - *Why*: Guarantees 100% consistency between the Profile Panel balance sheet, the Bento charts, and the FIRE simulator without artificial disconnected numbers.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```
┌────────────────────────────────────────────────────────────────────────────┐
│                        UserProfile State (App.tsx)                         │
│   assets · liabilities · monthlyIncome · monthlyExpenses · goals · txns    │
└───────────────────┬────────────────────────────────────┬───────────────────┘
                    │ props.profile                      │ onUpdateProfile()
                    ▼                                    ▲
┌────────────────────────────────────────────────────────────────────────────┐
│                     FinancialDashboard.tsx (Container)                     │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ 1. Executive Top Bar                                                 │  │
│  │    Period [1M|3M|1Y|All] · Format [Compact|Full ₹] · [Adjust Flow]   │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│  ┌─────────────────────────────────────────────┬────────────────────────┐  │
│  │ 2. Net Worth Stream Card (8 Cols)           │ 3. Allocation Gauge    │  │
│  │    • Dot-Matrix / Tabular INR Counter       │    (4 Cols)            │  │
│  │    • 3-Band Smooth Bezier SVG Stream        │    • 56-Tick Arc Gauge │  │
│  │    • Interactive Pointer Scrub & Tooltip    │    • 9-Asset Breakdown │  │
│  └─────────────────────────────────────────────┴────────────────────────┘  │
│  ┌─────────────────┬─────────────────┬─────────────────┬────────────────┐  │
│  │ 4. Vitality &   │ 5. Free Cash &  │ 6. Liabilities  │ 7. Active      │  │
│  │    Return KPI   │    36-Tick      │    & Quick Tool │    Goals & 40- │  │
│  │    (Score 0-100)│    Runway Bar   │    Launchers    │    Tick Bars   │  │
│  └─────────────────┴─────────────────┴─────────────────┴────────────────┘  │
│  ┌───────────────────────────┬─────────────────────┬────────────────────┐  │
│  │ 8. Mirrored Cash Flow     │ 9. Real & Alt       │ 10. Core Capital   │  │
│  │    Waves (5 Cols)         │    Assets (4 Cols)  │     Pillars (3Col) │  │
│  │    • Inflow vs Outflow    │    • Gold/RE/Crypto │     • Capsule Bars │  │
│  │    • Hover Scrub Tooltip  │    • 7-Pt Sparkline │     • Asset Hover  │  │
│  └───────────────────────────┴─────────────────────┴────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ 11. Strategic Optimization Insights + FIRE Compound Simulator +      │  │
│  │     Historical Ledger & Modals (Adjust Flow, Log Goal, Log Entry)    │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State Mapping**:
  - ** Bucket 1 — Liquid & Fixed (`liquidFixed`)**: `cash + emergencyFund + bonds + epf_ppf`
  - **Bucket 2 — Equities (`equities`)**: `equity + mutualFunds`
  - **Bucket 3 — Real & Alternative (`realAlt`)**: `realEstate + gold + crypto`
  - **Net Solvency**: `(liquidFixed + equities + realAlt) - totalLiabilities`
  - **Interactive State Transitions**:
    - Clicking **Adjust Monthly Flow** opens the Income/Expense modal; submitting calls `onUpdateProfile`, immediately updating the Mirrored Cash Flow waves, Savings Rate, Vitality Score, and FIRE Simulator.
    - Clicking **Log Contribution** or **+ Add Goal** in the Goals Bento tile updates `profile.goals` or launches `goal_wizard`.
    - Clicking any Quick Reconciliation button launches the corresponding calculator (`income_tax_estimator`, `tax_minimizer`, `hra_calculator`, `startup_runway`, `sip_planner`).

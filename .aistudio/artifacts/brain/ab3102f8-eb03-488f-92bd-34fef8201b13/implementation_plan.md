# Responsive Multi-Device Architecture for Dash, Financial Tools & Platform UX

This plan transforms the Personal CFO platform—including the Financial Dashboard ("Dash"), all 22 Statutory & Financial Calculators, and the surrounding workspace shells—into a fluid, responsive experience tailored across mobile (`375px–639px`), tablet (`640px–1023px`), and desktop (`1024px–1440px+`) viewports.

## User Review & Critical Decisions

> [!IMPORTANT]
> The following architectural and UX decisions were confirmed during Phase 1 and govern this responsive transformation across all breakpoints:

- **Confirmed Decision 1 — Adaptive Wide Drawer with Container-Aware Layouts & Expand Toggle**: On tablet and desktop, the Financial Tools and Intelligence panels will dynamically widen when a calculator or deep-dive view is active (expanding from a compact `380px–420px` catalog drawer to an adaptive `640px–960px` workspace drawer or full-canvas toggle) while using CSS container queries (`@container`) so internal calculator grids respond to the drawer's actual width rather than just the browser window.
- **Confirmed Decision 2 — Responsive Card Stacks on Mobile & Full Tables on Tablet/Desktop**: Dense financial tables—including Loan Amortization schedules, Old vs. New Tax Regime breakdowns, GST multi-tier ledgers, and Dashboard transaction/holding rows—will render as scannable, touch-friendly stacked cards on mobile viewports (`< 640px`) and transition cleanly to full tabular-numeral data grids on tablet and desktop (`>= 640px`).
- **Confirmed Decision 3 — Adaptive Top Bar with Slide-Over Drawers & Safe-Area Bottom Prompt**: Mobile and tablet navigation will feature a streamlined, single-row glassmorphic top bar (`<= 56px` height) with 44px minimum touch targets, full-viewport or adaptive slide-over drawers for Sidebar History, Tools, Intel, and Profile, and an ergonomic safe-area-aware bottom Prompt Bar that respects the 15% mobile sticky viewport cap.

---

## 1. Overview & Core Concept

- **What It Does**: Eliminates horizontal overflow, clipped charts, cramped multi-column forms, and desktop-only table layouts across the entire Personal CFO platform, delivering an ergonomic touch interface on phones, a balanced split-pane workspace on tablets, and a high-density executive command center on desktop monitors.
- **Target Audience / Persona**: Founders, executives, and Chartered Accountants reviewing live net worth, running statutory tax/compliance calculations on the go from smartphones or iPads, and conducting deep financial modeling on desktop displays.
- **Key Value**: Every financial workflow—from toggling between Chat and Dash to adjusting interactive sliders on 22 financial calculators, inspecting historical cash-flow charts, and editing live reports in the Document Canvas—operates with zero horizontal scrolling, crisp `tabular-nums` legibility, and native-grade touch responsiveness.

---

## 2. User Experience & Visual Design

### Key User Flows Across Breakpoints
1. **Switching Between Chat & Dash**:
   - **Mobile (`< 640px`)**: The top navigation bar condenses brand identity, mode switcher (`Chat` / `Dash`), and quick-action triggers into a single uncluttered row (`h-14`) with `min-h-[44px] min-w-[44px]` touch hitboxes. The mode switcher uses a clean icon + concise label segmented control so it never collides with drawer icons.
   - **Tablet (`640px–1023px`) & Desktop (`>= 1024px`)**: Full three-zone header contract with expandable sidebar navigation, breadcrumb/session context, and one-click access to Tools, Intel, and Profile drawers.
2. **Exploring & Using the Financial Dashboard ("Dash")**:
   - **KPI & Health Score Hero**: Stacks vertically on mobile (`1 column`), pairs into a balanced `2x2` grid on tablet, and expands to a `4-column` executive ribbon on desktop. Typography scales fluidly (`clamp(1.5rem, 3vw, 2.25rem)`) with `tabular-nums` so large INR/USD figures never truncate or wrap mid-number.
   - **Interactive Charts (Cash Flow, Net Worth, Asset Allocation, Historical Trends)**: Chart headers stack title and timeframe/type controls cleanly on narrow screens; legends wrap gracefully without overlapping axes; Recharts containers adjust margins and tick density dynamically on mobile so Y-axis labels and tooltips remain completely legible on `375px` screens.
   - **Holdings, Liabilities & Goal Trackers**: Render as high-contrast interactive card stacks on mobile with clear primary/secondary hierarchy and full-row tap targets, expanding into structured multi-column grids and sortable tables on tablet and desktop.
   - **Add/Edit Metric & Transaction Modals**: Transition into bottom-anchored sheets (`rounded-t-3xl` with drag-handle affordance and sticky bottom action bar) on mobile, and centered glassmorphic modals on tablet and desktop.
3. **Running the 22 Financial & Statutory Calculators**:
   - **Catalog to Calculator Transition**: Browsing the 22 tools uses a compact drawer on desktop/tablet (`400px`) and full-screen sheet on mobile. Selecting any calculator automatically widens the drawer (`720px–920px` on desktop, `85vw` on tablet, `100vw` on mobile) and reveals a header **Expand / Collapse Workspace Toggle** so users can switch between side-by-side chat reference and full-width financial modeling.
   - **Container-Aware Form & Result Grids**: Inside the Tools drawer, calculators use container queries (`@container`) so input forms, slider controls, KPI summary banners, and charts stack into single-column cards when the drawer is narrow and expand into side-by-side input/output split layouts when widened.
   - **Dual-View Financial Schedules**: Amortization schedules, SIP/CAGR yearly projections, and tax comparison matrices automatically display as compact summary cards on mobile (`< 640px`) and full right-aligned `tabular-nums` tables on tablet/desktop.

### Visual Identity & Theme Continuity
- **Aesthetic Direction**: Maintains the pure monochrome dark mode (`#000000` canvas, `#0a0a0a` primary containers, `#141414` nested interactive surfaces, `#1f1f1f` active states) and liquid glassmorphic landing/header surfaces established across the platform.
- **Typography & Tabular Discipline**:
  - Display & Section Headings: Fluid sizing with `text-wrap: balance` to prevent orphan words across viewports.
  - Numeric Values & Tables: Strict `font-mono tabular-nums` alignment on all currency values, percentages, tax slabs, and amortization rows.
- **Touch & Spatial Ergonomics**:
  - Minimum `44px × 44px` interactive hitboxes on mobile/tablet for all buttons, close icons, range sliders, and segmented tabs.
  - Aggregate sticky header + bottom prompt bar height capped below 15% of the mobile viewport height, preserving 85%+ vertical canvas for active content.
  - Safe-area inset padding (`pb-[env(safe-area-inset-bottom)]`) on mobile bottom sheets, drawers, and the Prompt Bar.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: CSS Container Queries (`@container`) Inside Adaptive Drawers**
  - *Chosen Approach*: Wrap the Tools Panel, Intel Hub, and Document Canvas interiors in CSS `@container` contexts and replace viewport-locked breakpoints (`md:grid-cols-2`, `lg:grid-cols-4`) inside calculators with container-aware breakpoints (`@md:grid-cols-2`, `@xl:grid-cols-4`) alongside an explicit drawer width toggle.
  - *Why*: Standard `@media (min-width: 768px)` queries check the browser window width, not the drawer width—causing calculators inside a `420px` desktop drawer to render broken multi-column desktop grids. Container queries combined with auto-widening drawers solve both desktop drawer cramping and mobile responsiveness simultaneously.
  - *Alternatives Considered*: Keeping a fixed narrow drawer and forcing all calculators into single-column layouts permanently (sacrifices desktop modeling productivity).

- **Decision 2: Dual-Render Card Stacks vs. Horizontal Scroll Tables on Mobile**
  - *Chosen Approach*: Render structured mobile card stacks for multi-column financial tables on `< 640px` viewports while preserving full semantic `<table>` grids on `>= 640px` viewports.
  - *Why*: Horizontal scrolling across 6–8 columns of financial figures on a phone forces users to lose row context (such as matching Year/Month to Principal, Interest, and Closing Balance). Card stacks keep all key metrics for a period or tax slab visible in a single glance.
  - *Alternatives Considered*: Only wrapping tables in `overflow-x-auto` (requires tedious two-axis scrolling on mobile).

- **Decision 3: Split-Pane Document Canvas on Desktop, Full-Sheet Tabbed Overlay on Mobile/Tablet**
  - *Chosen Approach*: When opening a generated financial report or calculation artifact in Document Canvas, use a side-by-side split workspace on desktop (`>= 1024px`) and a full-viewport slide-over sheet with a quick "Back to Chat" header pill on mobile and tablet (`< 1024px`).
  - *Why*: A 50/50 horizontal split on mobile or portrait tablet crushes both the chat stream and the financial document into unreadable `< 200px` strips.

---

## 4. Technical Architecture & Data Strategy

### Responsive Workspace & Breakpoint Architecture

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                     VIEWPORT & CONTAINER ADAPTATION LAYER                        │
│  • Mobile (<640px)       : Single-col canvas, Bottom Sheets, Card-Stack Tables   │
│  • Tablet (640px–1023px) : 2-col grids, Adaptive Slide-Over Drawers (75–85vw)    │
│  • Desktop (>=1024px)    : Multi-col workspace, Auto-Widening Drawers + Split UI │
└────────────────────────────────────────┬─────────────────────────────────────────┘
                                         │
        ┌────────────────────────────────┼────────────────────────────────┐
        ▼                                ▼                                ▼
┌────────────────────────┐  ┌─────────────────────────┐  ┌─────────────────────────┐
│   NAVIGATION & SHELL   │  │   FINANCIAL DASHBOARD   │  │  22 TOOLS & INTEL HUB   │
│  • Compact Top Bar     │  │  • Fluid 1→2→4 Col KPIs │  │  • @container Context   │
│    (44px Touch Targets)│  │  • Responsive Recharts  │  │  • Auto-Widen on Active │
│  • Slide-Over History  │  │    (Dynamic Margins &   │  │    Tool + Expand Toggle │
│    Sidebar + Backdrop  │  │     Wrapped Controls)   │  │  • Container-Aware Form │
│  • Safe-Area PromptBar │  │  • Mobile Card Stacks ↔ │  │    & KPI Split Grids    │
│    & Popover Menus     │  │    Desktop Data Tables  │  │  • Dual-View Schedules  │
└────────────────────────┘  └─────────────────────────┘  └─────────────────────────┘
```

### Interactive Component & State Mapping
- **Adaptive Drawer Sizing & Expand State (`ToolsPanel`, `NewsPanel`, `ProfilePanel`, `DocumentCanvas`)**:
  - State tracks `activeTool` and `isExpanded`. On mobile (`< 640px`), drawers occupy `w-full max-w-full`. On tablet (`640px–1023px`), drawers scale from `w-[420px]` (catalog) to `w-[88vw] max-w-[760px]` (active tool). On desktop (`>= 1024px`), drawers scale from `w-[440px]` (catalog) to `w-[780px] xl:w-[920px]` (active tool), or `w-[95vw] max-w-[1360px]` when the user clicks the **Expand Workspace** toggle in the tool header.
- **Financial Dashboard (`FinancialDashboard` & `HistoricalTrendsChart`)**:
  - **Header & Action Controls**: Period selectors (`1M`, `3M`, `6M`, `1Y`, `ALL`), currency/regime filters, and "Add Metric" buttons wrap cleanly into scrollable or segmented mobile toolbars without overflowing.
  - **Chart Responsiveness**: Dynamically adjusts X/Y axis tick widths, font sizes, and legend placement on `< 640px` viewports; prevents tooltip clipping at screen edges.
  - **Holdings, Debt & Cash Flow Breakdowns**: Uses responsive grid templates (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`) and mobile card stacks for itemized rows.
- **22 Financial & Statutory Calculators (`components/calculators/*`)**:
  - **Input Controls**: Touch-friendly sliders (`h-6` thumb touch area), numeric inputs with clear unit suffixes (`₹`, `%`, `Yrs`), and single-line segmented toggles that wrap or scroll horizontally on narrow containers.
  - **Summary Banners & Charts**: Hero output metrics use fluid typography (`text-xl @sm:text-2xl @lg:text-3xl font-mono tabular-nums`) with `min-w-0 break-words` protection so 10-digit Crore/Lakh figures never burst out of their container.
  - **Schedule & Comparison Tables**: Amortization, SIP step-up, Income Tax slab comparisons, and GST breakdowns render dual layouts—clean mobile cards (`@md:hidden`) and full tabular-numeral tables (`hidden @md:block`).
- **Platform Shell, Landing Page, Modals & Prompt Bar (`App.tsx`, `LandingPage.tsx`, `PromptBar.tsx`)**:
  - **Landing Page**: Liquid glassmorphic hero, interactive bento grid, and pricing/feature showcases scale smoothly from `375px` mobile screens to `1440px` desktops with balanced typography and touch-friendly CTAs.
  - **Prompt Bar**: Adapts tool pills, attachment previews, and model/calculator popovers on mobile so menus open upward within viewport bounds and never clip horizontally.
  - **Onboarding, Auth & Subscription Modals**: Scroll safely within `max-h-[90dvh]` containers with sticky headers/footers and keyboard-friendly mobile spacing.

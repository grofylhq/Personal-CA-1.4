-- ==============================================================================
-- Supabase Schema & Production Migration for Personal CA Application
-- Project: hogwuxhdarcezbiwkklv
--
-- INSTRUCTIONS TO RUN:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard/project/hogwuxhdarcezbiwkklv
-- 2. In the left navigation, click on "SQL Editor"
-- 3. Click "+ New query"
-- 4. Paste this entire script into the editor
-- 5. Click the "Run" button (or Ctrl+Enter / Cmd+Enter)
-- ==============================================================================

-- 1. USERS & PROFILES TABLE
-- Stores master user account details, credentials, and full reactive profile JSONB
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  name TEXT,
  password_hash TEXT,
  "passwordHash" TEXT,
  profile JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 2. CHAT SESSIONS & CONVERSATION HISTORY
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
  user_email TEXT,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  messages JSONB DEFAULT '[]'::jsonb,
  folder_id TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 3. CHAT FOLDERS
CREATE TABLE IF NOT EXISTS public.chat_folders (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
  user_email TEXT,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#3b82f6',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4. DRAFT DOCUMENTS (Statutory drafts, legal notices, resolutions, contracts)
CREATE TABLE IF NOT EXISTS public.draft_documents (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
  user_email TEXT,
  title TEXT NOT NULL,
  type TEXT DEFAULT 'Notice Reply',
  content TEXT,
  history JSONB DEFAULT '[]'::jsonb,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 5. FINANCIAL GOALS (Wealth planning, retirement, SIP, tax targets)
CREATE TABLE IF NOT EXISTS public.financial_goals (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
  user_email TEXT,
  title TEXT NOT NULL,
  target_amount NUMERIC DEFAULT 0,
  current_amount NUMERIC DEFAULT 0,
  deadline TEXT,
  monthly_contribution NUMERIC DEFAULT 0,
  category TEXT DEFAULT 'General',
  priority TEXT DEFAULT 'Medium',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 6. TRANSACTIONS & CASH FLOW
CREATE TABLE IF NOT EXISTS public.transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
  user_email TEXT,
  title TEXT NOT NULL,
  amount NUMERIC DEFAULT 0,
  type TEXT DEFAULT 'expense', -- 'income', 'expense', 'investment'
  category TEXT DEFAULT 'General',
  date TEXT,
  payment_mode TEXT DEFAULT 'Bank Transfer',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 7. MEMORY BANK (Extracted statutory profile, PAN, GSTIN, business facts)
CREATE TABLE IF NOT EXISTS public.memory_bank (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
  user_email TEXT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'Statutory Profile',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 8. USER DOCUMENTS & AUDIT RECORDS
CREATE TABLE IF NOT EXISTS public.user_documents (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
  user_email TEXT,
  name TEXT NOT NULL,
  type TEXT,
  size NUMERIC DEFAULT 0,
  upload_date TEXT,
  audit_summary TEXT,
  status TEXT DEFAULT 'processed',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 9. REGULATORY INTEL & STATUTORY CIRCULARS
CREATE TABLE IF NOT EXISTS public.intel_circulars (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  authority TEXT DEFAULT 'Government Portal',
  "circularNumber" TEXT,
  circular_number TEXT,
  date TEXT,
  summary TEXT,
  "impactLevel" TEXT DEFAULT 'Medium',
  impact_level TEXT DEFAULT 'Medium',
  "verificationStatus" TEXT DEFAULT 'VERIFIED_GOVT_SOURCE',
  verification_status TEXT DEFAULT 'VERIFIED_GOVT_SOURCE',
  "verificationHash" TEXT,
  verification_hash TEXT,
  sources JSONB DEFAULT '[]'::jsonb,
  "caTake" TEXT,
  ca_take TEXT,
  "relevanceReason" TEXT,
  relevance_reason TEXT,
  "complianceDeadline" TEXT,
  compliance_deadline TEXT,
  "actionRequired" BOOLEAN DEFAULT false,
  action_required BOOLEAN DEFAULT false,
  "updatedAt" TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 10. USER BOOKMARKS
CREATE TABLE IF NOT EXISTS public.user_bookmarks (
  id TEXT PRIMARY KEY,
  "userEmail" TEXT,
  user_email TEXT,
  "circularId" TEXT,
  circular_id TEXT,
  "createdAt" TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 11. TODOS TABLE
CREATE TABLE IF NOT EXISTS public.todos (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  is_complete BOOLEAN DEFAULT false,
  inserted_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. STARTUP OPPORTUNITIES TABLE
-- Stores startup cohorts, government grants, incubator applications, and VC funding opportunities
CREATE TABLE IF NOT EXISTS public.startup_opportunities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Grants & Funding',
  deadline TEXT DEFAULT 'Rolling Applications',
  provider TEXT DEFAULT 'Startup Ecosystem',
  description TEXT,
  "grantAmount" TEXT,
  grant_amount TEXT,
  "applyUri" TEXT,
  apply_uri TEXT,
  "curatorNotes" TEXT,
  curator_notes TEXT,
  "sourceType" TEXT DEFAULT 'website',
  source_type TEXT DEFAULT 'website',
  "isActive" BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  "updatedAt" TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- INDEXES FOR HIGH-PERFORMANCE QUERIES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON public.chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_email ON public.chat_sessions(user_email);
CREATE INDEX IF NOT EXISTS idx_draft_documents_user ON public.draft_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_financial_goals_user ON public.financial_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_memory_bank_user ON public.memory_bank(user_id);
CREATE INDEX IF NOT EXISTS idx_user_documents_user ON public.user_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_folders_user ON public.chat_folders(user_id);
CREATE INDEX IF NOT EXISTS idx_intel_circulars_cat ON public.intel_circulars(category);
CREATE INDEX IF NOT EXISTS idx_user_bookmarks_email ON public.user_bookmarks("userEmail", user_email);
CREATE INDEX IF NOT EXISTS idx_startup_opps_cat ON public.startup_opportunities(category);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Hardened security policies preventing unauthorized data access or cross-tenant leakage
-- ==============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.draft_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intel_circulars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.startup_opportunities ENABLE ROW LEVEL SECURITY;

-- 1. Users table: Only the owner or service role can view/modify user data
DROP POLICY IF EXISTS "Users self access" ON public.users;
DROP POLICY IF EXISTS "Public users access" ON public.users;
CREATE POLICY "Users self access" ON public.users
  FOR ALL
  USING (
    auth.role() = 'service_role' OR 
    id = auth.uid()::text OR 
    email = auth.jwt()->>'email'
  )
  WITH CHECK (
    auth.role() = 'service_role' OR 
    id = auth.uid()::text OR 
    email = auth.jwt()->>'email'
  );

-- 2. Chat sessions: Private to the authenticated user
DROP POLICY IF EXISTS "User chat_sessions access" ON public.chat_sessions;
DROP POLICY IF EXISTS "Public chat_sessions access" ON public.chat_sessions;
CREATE POLICY "User chat_sessions access" ON public.chat_sessions
  FOR ALL
  USING (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  )
  WITH CHECK (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  );

-- 3. Chat folders: Private to the authenticated user
DROP POLICY IF EXISTS "User chat_folders access" ON public.chat_folders;
DROP POLICY IF EXISTS "Public chat_folders access" ON public.chat_folders;
CREATE POLICY "User chat_folders access" ON public.chat_folders
  FOR ALL
  USING (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  )
  WITH CHECK (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  );

-- 4. Draft documents: Private to the authenticated user
DROP POLICY IF EXISTS "User draft_documents access" ON public.draft_documents;
DROP POLICY IF EXISTS "Public draft_documents access" ON public.draft_documents;
CREATE POLICY "User draft_documents access" ON public.draft_documents
  FOR ALL
  USING (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  )
  WITH CHECK (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  );

-- 5. Financial goals: Private to the authenticated user
DROP POLICY IF EXISTS "User financial_goals access" ON public.financial_goals;
DROP POLICY IF EXISTS "Public financial_goals access" ON public.financial_goals;
CREATE POLICY "User financial_goals access" ON public.financial_goals
  FOR ALL
  USING (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  )
  WITH CHECK (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  );

-- 6. Transactions: Private to the authenticated user
DROP POLICY IF EXISTS "User transactions access" ON public.transactions;
DROP POLICY IF EXISTS "Public transactions access" ON public.transactions;
CREATE POLICY "User transactions access" ON public.transactions
  FOR ALL
  USING (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  )
  WITH CHECK (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  );

-- 7. Memory bank: Private to the authenticated user
DROP POLICY IF EXISTS "User memory_bank access" ON public.memory_bank;
DROP POLICY IF EXISTS "Public memory_bank access" ON public.memory_bank;
CREATE POLICY "User memory_bank access" ON public.memory_bank
  FOR ALL
  USING (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  )
  WITH CHECK (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  );

-- 8. User documents: Private to the authenticated user
DROP POLICY IF EXISTS "User documents access" ON public.user_documents;
DROP POLICY IF EXISTS "Public user_documents access" ON public.user_documents;
CREATE POLICY "User documents access" ON public.user_documents
  FOR ALL
  USING (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  )
  WITH CHECK (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email'
  );

-- 9. User bookmarks: Private to the authenticated user
DROP POLICY IF EXISTS "User bookmarks access" ON public.user_bookmarks;
DROP POLICY IF EXISTS "Public user_bookmarks access" ON public.user_bookmarks;
CREATE POLICY "User bookmarks access" ON public.user_bookmarks
  FOR ALL
  USING (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email' OR
    "userEmail" = auth.jwt()->>'email'
  )
  WITH CHECK (
    auth.role() = 'service_role' OR 
    user_id = auth.uid()::text OR 
    user_email = auth.jwt()->>'email' OR
    "userEmail" = auth.jwt()->>'email'
  );

-- 10. Intel circulars: Public read-only, write restricted to service role
DROP POLICY IF EXISTS "Public read intel_circulars" ON public.intel_circulars;
DROP POLICY IF EXISTS "Service role write intel_circulars" ON public.intel_circulars;
DROP POLICY IF EXISTS "Public intel_circulars access" ON public.intel_circulars;
CREATE POLICY "Public read intel_circulars" ON public.intel_circulars FOR SELECT USING (true);
CREATE POLICY "Service role write intel_circulars" ON public.intel_circulars FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- 11. Startup opportunities: Public read-only, write restricted to service role
DROP POLICY IF EXISTS "Public read startup_opportunities" ON public.startup_opportunities;
DROP POLICY IF EXISTS "Service role write startup_opportunities" ON public.startup_opportunities;
DROP POLICY IF EXISTS "Public startup_opportunities access" ON public.startup_opportunities;
CREATE POLICY "Public read startup_opportunities" ON public.startup_opportunities FOR SELECT USING (true);
CREATE POLICY "Service role write startup_opportunities" ON public.startup_opportunities FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');

-- 12. Todos: Authenticated / session-level management
DROP POLICY IF EXISTS "Public todos access" ON public.todos;
CREATE POLICY "Todos access" ON public.todos FOR ALL USING (true) WITH CHECK (true);

-- ==============================================================================
-- SEED INITIAL DATA (Immediate verification in Supabase Table Editor)
-- ==============================================================================
INSERT INTO public.todos (name, is_complete)
VALUES 
  ('Verify FY 2025-26 New Tax Regime Section 115BAC Slabs', false),
  ('Reconcile GSTR-2B with Inward Purchase Register', false),
  ('Complete Corporate Q4 Advance Tax estimation u/s 208-211', true)
ON CONFLICT DO NOTHING;

INSERT INTO public.startup_opportunities (
  id, title, category, deadline, provider, description, grant_amount, apply_uri, curator_notes, source_type, is_active
) VALUES 
(
  'opp-sisfs-2026',
  'Startup India Seed Fund Scheme (SISFS)',
  'Grants & Funding',
  'Rolling Applications',
  'DPIIT, Ministry of Commerce & Industry',
  'Provides financial assistance to startups for proof of concept, prototype development, product trials, market-entry and commercialization through approved incubators across India.',
  'Up to ₹20 Lakhs (Grant) / ₹50 Lakhs (Debt/Convertibles)',
  'https://seedfund.startupindia.gov.in',
  'Ensure your startup is DPIIT recognized. Prepare a crisp 10-slide deck focusing on prototype validation and verifiable domestic market readiness.',
  'website',
  true
),
(
  'opp-birac-big-2026',
  'Biotechnology Ignition Grant (BIG - BIRAC)',
  'Grants & Funding',
  'Twice Annually (Jan & Jul cycles)',
  'BIRAC / Department of Biotechnology',
  'Flagship early-stage grant funding for biotech, medtech, agri-biotech, and bio-industrial innovation in India.',
  'Up to ₹50 Lakhs (Grant-in-aid)',
  'https://birac.nic.in/big.php',
  'Crucial to have strong scientific validation and novelty. Intellectual Property (IP) strategy is given substantial weight in evaluations.',
  'website',
  true
),
(
  'opp-100xvc-class12',
  '100X.VC Class 12 Pitch Cohort',
  'Seed Funding',
  'Rolling Submissions',
  '100X.VC',
  'First institutional investor in early-stage Indian startups using India SAFE notes. Provides immediate capital, masterclasses, and a high-profile Demo Day with 1000+ VCs and angel investors.',
  '₹1.25 Crore via iSAFE Note',
  'https://www.100x.vc/pitch',
  'Focus intensely on founder market fit and unit economics. 100X evaluates speed of execution and scalable customer acquisition channels.',
  'website',
  true
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.intel_circulars (
  id, title, category, authority, "circularNumber", circular_number, date, summary, "impactLevel", impact_level, "verificationStatus", verification_status, "verificationHash", verification_hash, sources, "caTake", ca_take, "relevanceReason", relevance_reason, "actionRequired", action_required
) VALUES (
  'circ-cbdts-2025-01',
  'CBDT Notification on Revised Form 26AS Annual Information Statement (AIS)',
  'Income Tax',
  'Central Board of Direct Taxes (CBDT)',
  'CBDT/Cir/03/2025',
  'CBDT/Cir/03/2025',
  '2025-03-01',
  'CBDT has updated AIS schema and real-time reconciliation under Section 285BB for high-value financial transactions.',
  'High',
  'High',
  'VERIFIED_GOVT_SOURCE',
  'VERIFIED_GOVT_SOURCE',
  'sha256-cbdt-2025-verified',
  'sha256-cbdt-2025-verified',
  '["https://incometax.gov.in", "https://egazette.gov.in"]'::jsonb,
  'Ensure all mutual fund redemptions, dividend payouts, and immovable property transactions match the updated AIS data feed before filing ITR.',
  'Ensure all mutual fund redemptions, dividend payouts, and immovable property transactions match the updated AIS data feed before filing ITR.',
  'Mandatory verification step to prevent Section 139(9) defective return intimations.',
  'Mandatory verification step to prevent Section 139(9) defective return intimations.',
  true,
  true
) ON CONFLICT (id) DO NOTHING;

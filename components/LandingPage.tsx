import React, { useState } from 'react';
import { 
  Shield, BrainCircuit, Activity, CheckCircle2, Bot, Upload, Cpu, Zap, 
  ArrowRight, ShieldCheck, FileText, Smartphone, Users, 
  BarChart3, Clock, Lock, Check, TrendingUp, Scale, Building2, User,
  Crown, Star, MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Logo } from './Logo';

export const LandingPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  const [activePersona, setActivePersona] = useState<'individual' | 'business' | 'professional'>('individual');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-brand-500/30 overflow-x-hidden relative">
      {/* Absolute mesh background */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-900/20 via-[#050505] to-[#050505]"></div>
      
      {/* Navigation */}
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="fixed top-0 left-0 right-0 z-50 bg-[#050505]/60 backdrop-blur-xl border-b border-white/5"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/10">
              <Logo size={20} />
            </div>
            <span className="font-display font-bold tracking-tight">Personal CA</span>
          </div>
          <button 
            onClick={onGetStarted}
            className="px-4 py-2 bg-white text-black hover:bg-slate-200 text-xs font-bold uppercase tracking-widest rounded-lg transition-all"
          >
            Start Free
          </button>
        </div>
      </motion.nav>

      <main className="pt-32 pb-0">
        {/* Hero Section */}
        <motion.section 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
          className="max-w-5xl mx-auto px-6 text-center space-y-8 mb-24 relative z-10 pt-10"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-brand-500/10 blur-[120px] rounded-[100%] pointer-events-none"></div>
          
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/[0.03] border border-white/10 rounded-full text-xs font-medium text-slate-300 relative z-10 backdrop-blur-sm"
          >
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse shadow-[0_0_10px_rgba(20,184,166,0.8)]"></span>
            India's First Vertical Agentic AI CFO
          </motion.div>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-black tracking-tighter leading-[1.05] relative z-10">
            The AI CFO that<br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-brand-200 to-brand-500">files, not just advises.</span>
          </h1>
          
          <p className="text-lg md:text-xl lg:text-2xl text-slate-400 max-w-4xl mx-auto font-medium leading-relaxed relative z-10">
            Dashboards diagnose. ChatGPT guesses. Personal CA executes — GST reconciled, ITR filed, invoices recovered — grounded in the exact CBDT circular from this morning. Not last year's training data.
          </p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="pt-6 relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 w-full sm:w-auto bg-white text-black rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-slate-200 transition-all shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] hover:scale-105"
            >
              Start Executing — Free <ArrowRight size={16} />
            </button>
          </motion.div>
          
          {/* Trust Banner */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="pt-12 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-500 relative z-10"
          >
            <span className="px-3 py-1 bg-white/[0.02] rounded-full border border-white/5">Reads CBDT · RBI · GSTN · MCA</span>
            <span className="px-3 py-1 bg-white/[0.02] rounded-full border border-white/5">Files on 100+ Indian bank feeds</span>
            <span className="px-3 py-1 bg-white/[0.02] rounded-full border border-white/5">Cited to the paragraph</span>
            <span className="px-3 py-1 bg-white/[0.02] rounded-full border border-white/5">Reversible for 24h</span>
          </motion.div>
        </motion.section>

        {/* The Execution Gap */}
        <motion.section 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="max-w-7xl mx-auto px-6 py-32"
        >
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div className="sticky top-32">
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">The Execution Gap</h2>
              <p className="text-slate-400 text-xl leading-relaxed mb-8">
                You know what to do. You don't have four hours on a Tuesday to do it.
              </p>
            </div>
            
            <div className="space-y-8">
              <div className="p-8 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-6">
                  <BarChart3 size={24} />
                </div>
                <h4 className="text-2xl font-bold text-white mb-3">Dashboards just watch.</h4>
                <p className="text-lg text-slate-400 leading-relaxed">
                  They show you the GST due, the SIP shortfall, the credit-card leak. Then they wait for you. A dashboard has never filed a single return.
                </p>
              </div>
              
              <div className="p-8 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 mb-6">
                  <Bot size={24} />
                </div>
                <h4 className="text-2xl font-bold text-white mb-3">General AI makes it up.</h4>
                <p className="text-lg text-slate-400 leading-relaxed">
                  Ask ChatGPT about Section 87A rebate for FY 25-26 — it quotes FY 23-24 with total confidence. In tax, one hallucination is one penalty notice.
                </p>
              </div>
              
              <div className="p-8 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 mb-6">
                  <Clock size={24} />
                </div>
                <h4 className="text-2xl font-bold text-white mb-3">Your CA is bandwidth-locked.</h4>
                <p className="text-lg text-slate-400 leading-relaxed">
                  ₹15K–₹1L a year for work that is 80% procedural. You wait three weeks for an ITR an agent could file in eleven minutes.
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Comparison Table */}
        <section className="bg-white/[0.02] border-y border-white/5 py-32">
          <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">From apps that watch, <br className="hidden md:block"/>to agents that act.</h2>
              <p className="text-slate-400 text-xl max-w-3xl mx-auto">
                The old finance stack was a System of Record. Personal CA is a System of Action. Same data. Very different Monday morning.
              </p>
            </div>

            <div className="bg-[#050505] rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
              <div className="grid grid-cols-2 border-b border-white/10 bg-white/5">
                <div className="p-6 text-center border-r border-white/10">
                  <h4 className="text-slate-400 font-bold uppercase tracking-widest text-sm">Yesterday</h4>
                  <p className="text-white mt-1">System of Record</p>
                </div>
                <div className="p-6 text-center bg-brand-500/10">
                  <h4 className="text-brand-400 font-bold uppercase tracking-widest text-sm">Personal CA</h4>
                  <p className="text-white mt-1">System of Action</p>
                </div>
              </div>
              
              <div className="divide-y divide-white/5">
                {[
                  ["A PDF from your CA in July", "AIS/TIS reconciled at 9 AM every morning"],
                  ["ChatGPT quotes a 2023 tax rate", "Anchored to a specific CBDT circular, cited inline"],
                  ["\"File GSTR-1 by the 11th\"", "Files it. Reconciles it. Emails the challan."],
                  ["Chasing debtors on your Sunday", "WhatsApp agent chasing, in their language"],
                  ["Excel → CA → Excel → penalty", "Bank PDF → CA-ready pack in 4 minutes"]
                ].map((row, i) => (
                  <div key={i} className="grid grid-cols-2 hover:bg-white/[0.02] transition-colors">
                    <div className="p-6 text-slate-400 border-r border-white/10 flex items-center">
                      <span className="line-through opacity-70 decoration-rose-500/50">{row[0]}</span>
                    </div>
                    <div className="p-6 text-white font-medium flex items-center gap-3">
                      <CheckCircle2 size={18} className="text-brand-400 shrink-0" />
                      {row[1]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features by Persona */}
        <section className="py-32 max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">We do. You relax.</h2>
            <p className="text-slate-400 text-xl">One AI CFO. Dedicated to your personal financial strategy.</p>
          </div>

          <div className="bg-gradient-to-b from-white/5 to-transparent border border-white/10 rounded-3xl p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/10 blur-[100px] rounded-full pointer-events-none"></div>
            
            <div className="relative z-10">
              <div className="mb-12 max-w-2xl">
                <h3 className="text-3xl font-display font-bold mb-4">Your money runs a full-time job. So do we.</h3>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <FeatureBlock 
                  title="Intel Hub. Regulation, live."
                  desc="Section 87A tweaks. New STCG rates. The 8th Pay Commission. We read the gazette every 15 minutes and translate it to what it means for your bracket, your portfolio, your notice."
                />
                <FeatureBlock 
                  title="AIS/TIS reconciled in real time."
                  desc="Every dividend, F&O tick, freelance UPI credit — matched against the department's own record the day it hits. No more July shocks."
                />
                <FeatureBlock 
                  title="ITR that files itself."
                  desc="Old regime vs new, computed to the last rupee. ITR-1 auto-filed on your consent. ITR-2 and 3 — you review the PDF, we hit submit. Eleven minutes. Not eleven days."
                />
                <FeatureBlock 
                  title="Financial Vitality Score."
                  desc="One number. Refreshed hourly. It tells you if retirement, the down-payment, and school fees are actually on track — or if you're optimising vibes."
                />
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-[#020202] py-32 border-y border-white/5 relative">
          <div className="max-w-7xl mx-auto px-6">
            <div className="mb-16">
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">Under the hood</h2>
              <p className="text-slate-400 text-xl">Three steps. Zero hallucinations. Full audit trail.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <WorkflowStep 
                num="01" 
                total="03" 
                title="Ingest"
                subtitle="Connect once. We read everything."
                desc="Bank feeds via RBI Account Aggregator, GSTN, Income Tax portal, MCA, NSDL, WhatsApp bill photos and Gmail invoices. One consent, revocable in one tap."
              />
              <WorkflowStep 
                num="02" 
                total="03" 
                title="Reason"
                subtitle="Cited to the paragraph. Not a vibe."
                desc="Every decision is anchored to a specific gazette notification, ITAT ruling, or circular — cited inline. If CBDT amends a rule at 4:00 PM, your plan updates by 4:03. This is what 'vertical' means."
              />
              <WorkflowStep 
                num="03" 
                total="03" 
                title="Execute"
                subtitle="Files. Reconciles. Recovers. Reminds."
                desc="With your consent, agents log in to portals, submit the return, download the challan, ping the vendor, journal the entry. You get a Slack/WhatsApp receipt. OTPs never touched without a green light."
              />
            </div>
            
            <div className="mt-16 pt-8 border-t border-white/10 flex flex-wrap gap-x-8 gap-y-4 text-sm font-bold text-slate-500 uppercase tracking-widest justify-center">
              <span>Every agent action logged</span>
              <span className="hidden md:inline">·</span>
              <span>Reversible for 24h</span>
              <span className="hidden md:inline">·</span>
              <span>RBI-compliant AA framework</span>
              <span className="hidden md:inline">·</span>
              <span>Data stays in India</span>
            </div>
          </div>
        </section>

        {/* Vertical vs General AI */}
        <section className="py-32 max-w-7xl mx-auto px-6">
          <div className="mb-16 max-w-3xl">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">General AI is confident. Vertical AI is accountable.</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 border border-white/10 rounded-3xl bg-white/[0.02]">
              <Clock className="text-brand-400 mb-6" size={32} />
              <h4 className="text-xl font-bold mb-3">Fresh as this morning's circular</h4>
              <p className="text-slate-400 leading-relaxed">
                CBDT, RBI, GSTN, MCA, and SEBI feeds re-indexed every 15 minutes. If they published it at breakfast, we cite it by lunch.
              </p>
            </div>
            <div className="p-8 border border-white/10 rounded-3xl bg-white/[0.02]">
              <ShieldCheck className="text-brand-400 mb-6" size={32} />
              <h4 className="text-xl font-bold mb-3">Every filing, receipted</h4>
              <p className="text-slate-400 leading-relaxed">
                Confidence score. Citation chain. 24-hour rollback window. If we file it, we stand behind it. Not "as-is" disclaimers.
              </p>
            </div>
            <div className="p-8 border border-white/10 rounded-3xl bg-white/[0.02]">
              <Scale className="text-brand-400 mb-6" size={32} />
              <h4 className="text-xl font-bold mb-3">Built in India, for Indian law</h4>
              <p className="text-slate-400 leading-relaxed">
                Not a US model with an Indian wrapper. Trained ground-up on 30 years of ITAT judgments, gazette PDFs, and real CA firm working papers.
              </p>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-24 border-y border-white/5 bg-white/[0.01]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-10 bg-[#050505] rounded-3xl border border-white/10">
                <p className="text-xl md:text-2xl font-medium leading-relaxed mb-8 text-slate-300">
                  "I closed month-end for 40 clients in the time it takes to make chai. GST 2B matching used to eat my Sundays. It doesn't anymore."
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xl">A</div>
                  <div>
                    <h4 className="font-bold text-white">Anuja R., FCA</h4>
                    <p className="text-sm text-slate-500">Bengaluru</p>
                  </div>
                </div>
              </div>
              <div className="p-10 bg-[#050505] rounded-3xl border border-white/10">
                <p className="text-xl md:text-2xl font-medium leading-relaxed mb-8 text-slate-300">
                  "It caught a ₹42,000 AIS mismatch I would have paid as penalty. F&O + salary is a nightmare. Not with this."
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xl">R</div>
                  <div>
                    <h4 className="font-bold text-white">Rohan M.</h4>
                    <p className="text-sm text-slate-500">F&O trader + salaried</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="py-32 max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-4xl md:text-5xl font-display font-bold mb-4">Pricing</h2>
            <p className="text-slate-400 text-lg md:text-xl">Simple, transparent individual plans for every financial strategy.</p>
          </div>

          {/* Billing Cycle Toggle */}
          <div className="flex flex-col items-center justify-center gap-3 mb-16">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Select Billing Cycle</span>
            <div className="relative bg-white/[0.03] p-1 rounded-2xl flex items-center w-64 border border-white/10">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`relative flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-300 z-10 ${billingCycle === 'monthly' ? 'text-white' : 'text-slate-400'}`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annually')}
                className={`relative flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-300 z-10 flex items-center justify-center gap-1 ${billingCycle === 'annually' ? 'text-white' : 'text-slate-400'}`}
              >
                Annually
                <span className="text-[9px] bg-emerald-500 text-white font-black px-1.5 py-0.5 rounded-full scale-90">
                  -20%
                </span>
              </button>
              
              {/* Active slider indicator */}
              <motion.div
                className="absolute top-1 bottom-1 bg-white/10 shadow-sm rounded-xl"
                initial={false}
                animate={{
                  left: billingCycle === 'monthly' ? '4px' : '124px',
                  right: billingCycle === 'monthly' ? '124px' : '4px',
                }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 items-stretch">
            <PricingCard 
              title="Free Starter"
              price="₹0"
              sub="/ month"
              note="Sandbox limits apply"
              icon={MessageSquare}
              iconColor="text-slate-400"
              features={[
                "10 free AI chat consultations",
                "Access to standard tax slabs",
                "Basic HRA & EMI calculators",
                "Standard latency responses",
                "Local browser session saving"
              ]}
              onGetStarted={onGetStarted}
            />
            <PricingCard 
              title="Core Plan"
              price={billingCycle === 'monthly' ? '₹89' : '₹71'}
              sub="/ month"
              note={billingCycle === 'annually' ? 'Billed ₹852/yr' : 'Billed monthly'}
              icon={Shield}
              iconColor="text-indigo-400"
              features={[
                "Unlimited AI chatbot access",
                "All standard tax rate slabs",
                "Extended conversation history",
                "Basic personal wealth modeling",
                "Email support assistance",
                "1 Mock bank profile sync"
              ]}
              onGetStarted={onGetStarted}
            />
            <PricingCard 
              title="Expert Plan"
              price={billingCycle === 'monthly' ? '₹99' : '₹79'}
              sub="/ month"
              note={billingCycle === 'annually' ? 'Billed ₹948/yr' : 'Billed monthly'}
              icon={Zap}
              iconColor="text-brand-400"
              features={[
                "Everything in Core plan",
                "Budget 2025/26 instant updates",
                "Marginal Relief 87A modeler",
                "OCR Receipt Scanner & Uploader",
                "Priority server AI execution speed",
                "Professional report PDF export"
              ]}
              onGetStarted={onGetStarted}
            />
            <PricingCard 
              title="Professional"
              price={billingCycle === 'monthly' ? '₹149' : '₹119'}
              sub="/ month"
              note={billingCycle === 'annually' ? 'Billed ₹1428/yr' : 'Billed monthly'}
              icon={Crown}
              iconColor="text-violet-400"
              features={[
                "Everything in Expert plan",
                "Multi-profile family tax models",
                "SME business valuation tools",
                "Up to 5 business profiles managed",
                "Beta CA expert routing gateway",
                "Access to standard API endpoints"
              ]}
              onGetStarted={onGetStarted}
            />
          </div>
          
          <p className="text-center text-slate-500 font-medium">
            No credit card. No lock-in. Cancel with one click. Because trust is earned every month.
          </p>
        </section>

        {/* Final CTA */}
        <section className="py-32">
          <div className="max-w-5xl mx-auto px-6 text-center">
            <div className="bg-gradient-to-br from-brand-900/40 to-indigo-900/40 border border-white/10 rounded-[40px] p-12 md:p-20 relative overflow-hidden">
               <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
               <div className="relative z-10">
                 <h4 className="text-brand-400 font-bold tracking-widest uppercase mb-4">Join the MVP</h4>
                 <h2 className="text-4xl md:text-6xl font-display font-black mb-6">Stop reading about your finances.<br/>Start finishing them.</h2>
                 <p className="text-slate-300 text-lg md:text-xl mb-10 max-w-3xl mx-auto leading-relaxed">
                   July doesn't have to be painful. Your CA doesn't have to be a bottleneck. Your money doesn't have to leak while you sleep. Personal CA is agentic. Personal CA is vertical. Personal CA is the tool that finally does the work.
                 </p>
                 <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
                   <button 
                     onClick={onGetStarted}
                     className="inline-flex items-center justify-center gap-2 px-8 py-4 w-full sm:w-auto bg-white text-black rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-slate-200 transition-all shadow-xl hover:scale-105"
                   >
                     Start Executing — Free
                   </button>
                   <button 
                     className="inline-flex items-center justify-center gap-2 px-8 py-4 w-full sm:w-auto bg-transparent border border-white/20 text-white rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-white/5 transition-all"
                   >
                     Talk to founders
                   </button>
                 </div>
                 
                 <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <span>Free during MVP</span>
                    <span className="hidden md:inline">·</span>
                    <span>Data stays in India</span>
                    <span className="hidden md:inline">·</span>
                    <span>SOC 2 Type II ready</span>
                    <span className="hidden md:inline">·</span>
                    <span>Built on RBI Account Aggregator</span>
                 </div>
               </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/10 pt-20 pb-10 bg-[#020202]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-16">
              <div className="col-span-2">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/10">
                    <Logo size={20} />
                  </div>
                  <span className="font-display font-bold tracking-tight text-xl">Personal CA</span>
                </div>
                <p className="text-slate-400 font-medium">We do. You relax.</p>
              </div>
              
              <div>
                <h4 className="font-bold text-white mb-4">Product</h4>
                <ul className="space-y-3 text-slate-400 text-sm">
                  <li><a href="#" className="hover:text-white transition-colors">Individuals</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Business</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">CA Practice</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-bold text-white mb-4">Company</h4>
                <ul className="space-y-3 text-slate-400 text-sm">
                  <li>
                    <a 
                      href="https://www.linkedin.com/in/tarunsutharr/" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-brand-400 hover:text-brand-300 font-medium transition-colors flex items-center gap-1.5"
                    >
                      <span>Founder: Tarun Suthar</span>
                    </a>
                  </li>
                  <li>
                    <a 
                      href="https://www.linkedin.com/in/tarunsutharr/" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="hover:text-white transition-colors"
                    >
                      Connect on LinkedIn
                    </a>
                  </li>
                  <li><a href="#" className="hover:text-white transition-colors">About Platform</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-bold text-white mb-4">Trust</h4>
                <ul className="space-y-3 text-slate-400 text-sm">
                  <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Compliance</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">DPDPA</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Terms</a></li>
                </ul>
              </div>
            </div>
            
            <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              <div>
                © 2026 Personal CA · Founded by <a href="https://www.linkedin.com/in/tarunsutharr/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white underline transition-colors">Tarun Suthar</a>
              </div>
              <div className="flex gap-4">
                <span>Not a tax advisor</span>
                <span>Advisory via SEBI-RIA planners</span>
                <span>Built on RBI AA framework</span>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

const FeatureBlock: React.FC<{ title: string, desc: string }> = ({ title, desc }) => (
  <div className="flex gap-4">
    <div className="mt-1"><CheckCircle2 className="text-brand-400 shrink-0" size={20} /></div>
    <div>
      <h4 className="font-bold text-lg mb-2">{title}</h4>
      <p className="text-slate-400 leading-relaxed">{desc}</p>
    </div>
  </div>
);

const WorkflowStep: React.FC<{ num: string, total: string, title: string, subtitle: string, desc: string }> = ({ num, total, title, subtitle, desc }) => (
  <div className="relative group">
    <div className="text-xs font-bold text-slate-500 tracking-widest mb-4 font-mono">{num} / {total}</div>
    <h3 className="text-2xl font-display font-bold mb-2">{title}</h3>
    <h4 className="text-brand-400 font-medium mb-4">{subtitle}</h4>
    <p className="text-slate-400 leading-relaxed">{desc}</p>
  </div>
);

const PricingCard: React.FC<{ 
  title: string, 
  price: string, 
  sub: string, 
  note: string, 
  features: string[], 
  highlight?: string, 
  comingSoon?: boolean, 
  icon?: any,
  iconColor?: string,
  onGetStarted: () => void 
}> = ({ title, price, sub, note, features, highlight, comingSoon, icon: Icon, iconColor, onGetStarted }) => (
  <div className={`p-8 rounded-3xl border ${comingSoon ? 'border-white/5 bg-white/[0.01] opacity-65' : highlight ? 'border-brand-500 bg-brand-950/20 shadow-[0_0_50px_rgba(20,184,166,0.15)] scale-[1.02] z-10' : 'border-white/10 bg-white/[0.02]'} flex flex-col relative overflow-hidden transition-all duration-300`}>
    {comingSoon && (
      <div className="absolute top-4 right-4 px-2.5 py-0.5 bg-white/10 border border-white/10 text-slate-300 text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm">
        Coming Soon
      </div>
    )}
    {highlight && !comingSoon && (
      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-brand-500 via-indigo-500 to-violet-500 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg flex items-center gap-1">
        <Star size={10} className="fill-white" /> {highlight} <Star size={10} className="fill-white" />
      </div>
    )}
    <div className="flex justify-between items-start mb-6">
      <h3 className="text-xl font-bold">{title}</h3>
      {Icon && (
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 border border-white/10`}>
          <Icon size={20} className={iconColor || "text-brand-400"} />
        </div>
      )}
    </div>
    <div className="mb-2">
      <span className="text-4xl font-display font-black">{price}</span>
      <span className="text-slate-400 text-sm ml-2">{sub}</span>
    </div>
    <div className="text-xs text-brand-400 font-semibold mb-8 h-5">{note}</div>
    
    <div className="space-y-4 mb-10 flex-1">
      {features.map((f, i) => (
        <div key={i} className="flex gap-3 text-slate-300">
          <Check size={18} className={`${comingSoon ? 'text-slate-600' : 'text-brand-400'} shrink-0 mt-0.5`} />
          <span className="text-xs md:text-sm leading-tight">{f}</span>
        </div>
      ))}
    </div>
    
    <button 
      onClick={comingSoon ? undefined : onGetStarted}
      disabled={comingSoon}
      className={`w-full py-4 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
        comingSoon 
          ? 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/5' 
          : highlight 
            ? 'bg-gradient-to-r from-brand-500 via-indigo-500 to-violet-500 text-white hover:opacity-95 shadow-lg shadow-brand-500/20 hover:scale-[1.02]' 
            : 'bg-white/10 text-white hover:bg-white/20 hover:scale-[1.02]'
      }`}
    >
      {comingSoon ? 'Coming Soon' : 'Start free'}
    </button>
  </div>
);

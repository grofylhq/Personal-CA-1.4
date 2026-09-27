import React, { useState } from 'react';
import { 
  Check, Shield, Zap, Crown, X, Loader2, Star, HelpCircle, 
  ChevronDown, Landmark, Lock, Calendar, MessageSquare, Sparkles, ShieldCheck 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SubscriptionTier, UserProfile } from '../types';
import { userAPI } from '../services/database';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onUpgrade: (tier: SubscriptionTier) => void;
}

interface FAQItemProps {
  question: string;
  answer: string;
}

const FAQItem: React.FC<FAQItemProps> = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-slate-200 dark:border-slate-800/60 py-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left py-2 font-medium text-slate-800 dark:text-slate-200 hover:text-brand-500 dark:hover:text-brand-400 transition-colors focus:outline-none"
      >
        <span className="text-sm md:text-base font-semibold">{question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="text-slate-400 dark:text-slate-500 shrink-0 ml-2"
        >
          <ChevronDown size={18} />
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed pt-2 pb-3">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose, profile, onUpgrade }) => {
  const [loadingTier, setLoadingTier] = useState<SubscriptionTier | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annually'>('monthly');

  if (!isOpen) return null;

  const handleSubscribe = async (tier: SubscriptionTier) => {
    setLoadingTier(tier);
    try {
      if (tier === 'free') {
        await userAPI.updateProfile(profile.id, {
          subscription: {
            tier: 'free',
            messageCount: 0
          }
        });
      } else {
        await userAPI.upgradeSubscription(profile.id, tier);
      }
      onUpgrade(tier);
    } catch (error) {
      console.error("Subscription upgrade failed", error);
    } finally {
      setLoadingTier(null);
    }
  };

  // Pricing config (Annually offers ~20% discount)
  const prices = {
    free: 0,
    core: billingCycle === 'monthly' ? 89 : 71,
    expert: billingCycle === 'monthly' ? 99 : 79,
    professional: billingCycle === 'monthly' ? 149 : 119
  };

  const PlanCard = ({ tier, price, name, tagline, features, popular, icon: Icon, color, badgeText }: any) => {
    const isCurrent = profile.subscription?.tier === tier || (!profile.subscription?.tier && tier === 'free');
    const isProcessing = loadingTier === tier;
    const isFree = tier === 'free';

    return (
      <motion.div
        whileHover={{ y: -6, transition: { duration: 0.2 } }}
        className={`relative p-6 md:p-8 rounded-3xl border transition-all duration-300 flex flex-col h-full ${
          popular
            ? 'bg-gradient-to-b from-slate-900 to-slate-950 text-white border-slate-800 shadow-2xl scale-[1.03] lg:scale-105 z-10'
            : isCurrent
              ? 'bg-white dark:bg-slate-950 border-brand-500/40 dark:border-brand-500/30 text-slate-900 dark:text-white shadow-md'
              : 'bg-white dark:bg-slate-950 border-slate-200/80 dark:border-slate-800/80 text-slate-900 dark:text-white shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700'
        }`}
      >
        {popular && (
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-brand-500 via-indigo-500 to-violet-500 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg flex items-center gap-1">
            <Star size={10} className="fill-white animate-spin-slow" /> Most Popular <Star size={10} className="fill-white animate-spin-slow" />
          </div>
        )}

        <div className="flex justify-between items-start mb-4">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${popular ? 'bg-white/10 text-white' : 'bg-brand-50 dark:bg-brand-950/40'}`}>
            <Icon size={22} className={color} />
          </div>
          {isCurrent && (
            <span className="text-[10px] font-bold uppercase tracking-widest bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
            </span>
          )}
        </div>

        <h3 className="text-xl font-display font-bold mb-1 tracking-tight">{name}</h3>
        <p className={`text-xs mb-6 min-h-[32px] ${popular ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400 font-medium'}`}>
          {tagline}
        </p>

        <div className="flex items-baseline gap-1 mb-2">
          <span className="text-4xl font-bold tracking-tight">
            {isFree ? 'Free' : `₹${price}`}
          </span>
          {!isFree && <span className={`text-xs font-bold uppercase tracking-wide ${popular ? 'text-slate-400' : 'text-slate-500'}`}>/mo</span>}
        </div>

        <div className="min-h-[20px] mb-6">
          {billingCycle === 'annually' && !isFree && (
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              Billed ₹{price * 12}/yr (Save 20%)
            </span>
          )}
          {isFree && (
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
              Sandbox limits apply
            </span>
          )}
        </div>

        <div className="space-y-3 flex-1 mb-8">
          {features.map((feat: string, i: number) => (
            <div key={i} className="flex items-start gap-2.5">
              <span className={`mt-0.5 shrink-0 p-0.5 rounded-full ${popular ? 'bg-white/10 text-brand-400' : 'bg-slate-100 dark:bg-slate-900 text-brand-600 dark:text-brand-400'}`}>
                <Check size={11} className="stroke-[3]" />
              </span>
              <span className={`text-[11px] md:text-xs leading-relaxed ${popular ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'}`}>
                {feat}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={() => !isCurrent && !isFree && handleSubscribe(tier)}
          disabled={isCurrent || isFree || loadingTier !== null}
          className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 select-none
            ${isCurrent
              ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 cursor-default border border-slate-200 dark:border-slate-800'
              : isFree
                ? 'bg-slate-50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-600 cursor-not-allowed border border-slate-200 dark:border-slate-800'
                : popular
                  ? 'bg-gradient-to-r from-brand-500 via-indigo-500 to-violet-500 text-white hover:opacity-95 shadow-lg shadow-brand-500/20 hover:shadow-brand-500/35 hover:-translate-y-0.5'
                  : 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-50 shadow-sm hover:shadow-md hover:-translate-y-0.5'
            }
          `}
        >
          {isProcessing ? (
            <Loader2 size={16} className="animate-spin" />
          ) : isCurrent ? (
            "Current Plan"
          ) : isFree ? (
            "Sandbox Mode"
          ) : (
            "Upgrade Plan"
          )}
        </button>
      </motion.div>
    );
  };

  const currentTier = profile.subscription?.tier || 'free';
  const currentMessages = profile.subscription?.messageCount || 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: "spring", duration: 0.5, bounce: 0.12 }}
          className="relative w-full max-w-6xl bg-slate-50 dark:bg-[#0b0c10] rounded-[2.5rem] shadow-3xl overflow-hidden flex flex-col max-h-[92vh] my-4 md:my-8 border border-slate-200/50 dark:border-slate-800/50"
        >
          {/* Floating Close Button */}
          <button
            onClick={onClose}
            className="p-2.5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all text-slate-500 hover:text-slate-900 dark:hover:text-white absolute top-5 right-5 z-30 shadow-sm"
            aria-label="Close Pricing Modal"
          >
            <X size={20} />
          </button>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6 md:p-10 pt-12 md:pt-12 custom-scrollbar space-y-12 bg-slate-50/50 dark:bg-[#08090d]">
            
            {/* Real-time Free Tier limit indicator */}
            {currentTier === 'free' ? (
              <div className="max-w-4xl mx-auto w-full bg-gradient-to-r from-brand-500/10 to-indigo-500/10 dark:from-brand-500/5 dark:to-indigo-500/5 border border-brand-500/20 dark:border-brand-500/10 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 bg-brand-500/20 text-brand-500 dark:text-brand-400 rounded-xl shrink-0">
                    <Sparkles size={20} className="animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                      Free Starter Plan Active
                      <span className="text-[9px] font-bold bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-400 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        10 free messages
                      </span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      You get 10 free AI-powered chats to try the platform. Upgrade below for unlimited chats and advanced statutory tools.
                    </p>
                  </div>
                </div>
                
                <div className="w-full md:w-64 shrink-0 flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Sandbox Message Usage</span>
                    <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                      {currentMessages} <span className="text-slate-400">/ 10 Free</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800/80 rounded-full overflow-hidden p-[2px] border border-slate-300/10">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-brand-500 via-indigo-500 to-violet-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((currentMessages / 10) * 100, 100)}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                  {currentMessages >= 10 && (
                    <button
                      type="button"
                      onClick={() => handleSubscribe('free')}
                      className="text-[10px] text-brand-600 dark:text-brand-400 font-bold hover:underline self-end pt-1"
                    >
                      Reset Sandbox Limit (Demo)
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto w-full bg-emerald-500/10 dark:bg-emerald-500/5 border border-emerald-500/20 dark:border-emerald-500/10 rounded-2xl p-4 md:p-5 flex items-center gap-3.5">
                <div className="p-2.5 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 capitalize">
                    Premium Active: {currentTier} Plan
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    You have unlocked unlimited high-speed AI queries, professional tax advisory models, and matching premium platform assets.
                  </p>
                </div>
              </div>
            )}

            {/* Billing cycle toggle */}
            <div className="flex flex-col items-center justify-center gap-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Billing Cycle</span>
              <div className="relative bg-slate-200/60 dark:bg-slate-900/60 p-1.5 rounded-2xl flex items-center w-64 border border-slate-300/20 dark:border-slate-800/30">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`relative flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-300 z-10 ${billingCycle === 'monthly' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annually')}
                  className={`relative flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-300 z-10 flex items-center justify-center gap-1 ${billingCycle === 'annually' ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}
                >
                  Annually
                  <span className="text-[9px] bg-emerald-500 text-white font-black px-1.5 py-0.5 rounded-full scale-90">
                    -20%
                  </span>
                </button>
                
                {/* Active slider indicator */}
                <motion.div
                  className="absolute top-1.5 bottom-1.5 bg-white dark:bg-slate-800 shadow-sm rounded-xl"
                  initial={false}
                  animate={{
                    left: billingCycle === 'monthly' ? '6px' : '126px',
                    right: billingCycle === 'monthly' ? '126px' : '6px',
                  }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              </div>
            </div>

            {/* Grid - 4 Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch max-w-6xl mx-auto pt-2">
              
              {/* FREE TIER */}
              <PlanCard
                tier="free"
                price={0}
                name="Free Starter"
                tagline="Perfect for testing out statutory AI capabilities."
                icon={MessageSquare}
                color="text-slate-500 dark:text-slate-400"
                features={[
                  "10 free AI chat consultations",
                  "Access to standard tax slabs",
                  "Basic HRA & EMI calculators",
                  "Standard latency responses",
                  "Local browser session saving"
                ]}
              />

              {/* CORE TIER */}
              <PlanCard
                tier="core"
                price={prices.core}
                name="Core Plan"
                tagline="Essential tax modules & unlimited chat."
                icon={Shield}
                color="text-indigo-500 dark:text-indigo-400"
                features={[
                  "Unlimited AI chatbot access",
                  "All standard tax rate slabs",
                  "Extended conversation history",
                  "Basic personal wealth modeling",
                  "Email support assistance",
                  "1 Mock bank profile sync"
                ]}
              />

              {/* EXPERT TIER (POPULAR) */}
              <PlanCard
                tier="expert"
                price={prices.expert}
                name="Expert Plan"
                tagline="Intelligent tax optimization & receipt scans."
                icon={Zap}
                color="text-brand-500 dark:text-brand-400"
                popular={true}
                features={[
                  "Everything in Core plan",
                  "Budget 2025/26 instant updates",
                  "Marginal Relief 87A modeler",
                  "OCR Receipt Scanner & Uploader",
                  "Priority server AI execution speed",
                  "Professional report PDF export"
                ]}
              />

              {/* PROFESSIONAL TIER */}
              <PlanCard
                tier="professional"
                price={prices.professional}
                name="Professional"
                tagline="Multi-entity corporate advisory suite."
                icon={Crown}
                color="text-violet-500 dark:text-violet-400"
                features={[
                  "Everything in Expert plan",
                  "Multi-profile family tax models",
                  "SME business valuation tools",
                  "Up to 5 business profiles managed",
                  "Beta CA expert routing gateway",
                  "Access to standard API endpoints"
                ]}
              />

            </div>

            {/* Security and Trust section */}
            <div className="border-t border-slate-200/60 dark:border-slate-800/50 pt-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#050608] border border-slate-150 dark:border-slate-850/40 shadow-sm">
                  <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0">
                    <Lock size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">Bank-Grade Encryption</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      All financial data and OCR scans are processed under AES-256 standards with transit TLS tunnels.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#050608] border border-slate-150 dark:border-slate-850/40 shadow-sm">
                  <div className="p-2.5 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-xl shrink-0">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">Cancel Anytime</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Upgrade, downgrade, or cancel at any moment. Your changes take effect instantly with zero contract penalty.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#050608] border border-slate-150 dark:border-slate-850/40 shadow-sm">
                  <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl shrink-0">
                    <Landmark size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-1">Finance Act 2025/26 Ready</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Calculators and AI intelligence are updated instantly to support new tax slabs and Marginal Relief rules.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Accordion FAQ section */}
            <div className="max-w-3xl mx-auto space-y-6 pt-4">
              <div className="text-center">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Answers to common questions about statutory rules, free message usage, and upgrading.
                </p>
              </div>

              <div className="bg-white dark:bg-[#050608] border border-slate-200/60 dark:border-slate-800/50 rounded-2xl p-6 md:p-8 space-y-1 shadow-sm">
                <FAQItem
                  question="How is my free message limit tracked?"
                  answer="Each newly registered account begins on our Free Starter plan, which grants 10 AI queries to try out the chat assistant. Your usage is updated in real-time. Once the 10-message quota is met, upgrading to any tier instantly unlocks unlimited high-speed chats."
                />
                <FAQItem
                  question="What features can I access on the free tier?"
                  answer="On the Free tier, you can consult the AI chat for up to 10 queries, use basic calculators (including GST computation, standard HRA rebate modeling, and Fixed Deposit analytics), and compare fundamental New vs. Old Tax Regime slabs."
                />
                <FAQItem
                  question="How does OCR Receipt & Document analysis work?"
                  answer="Under our Expert and Professional plans, you can directly upload screenshots, photos, or PDF documents of receipts, forms, or bank statements in the chat panel. The system's OCR engine extracts structured transactions and maps them automatically to your tax logs."
                />
                <FAQItem
                  question="What are the billing options?"
                  answer="We offer Monthly and Annual billing. Choosing Annual billing charges you once a year and provides an immediate 20% discount across Core, Expert, and Professional tiers."
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SubscriptionModal;

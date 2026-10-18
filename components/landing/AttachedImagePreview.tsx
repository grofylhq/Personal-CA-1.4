import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  PanelLeftClose, 
  Plus, 
  Folder, 
  FolderPlus, 
  Library, 
  ChevronDown, 
  LayoutGrid, 
  Bell, 
  Mic, 
  Send, 
  Sparkles 
} from 'lucide-react';
import { Logo } from '../Logo';
import { getPersonalizedGreeting } from '../../utils/greeting';

interface AttachedImagePreviewProps {
  onLaunch?: () => void;
}

export const AttachedImagePreview: React.FC<AttachedImagePreviewProps> = ({ onLaunch }) => {
  const previewGreeting = useMemo(() => getPersonalizedGreeting(), []);
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7 }}
      className="relative my-8 mb-16"
    >
      {/* 1. Blur Effect: Ambient Neon Backdrop Glow */}
      <div 
        aria-hidden="true"
        className="absolute -inset-6 sm:-inset-10 bg-gradient-to-tr from-amber-500/20 via-indigo-600/30 to-purple-600/20 rounded-[3rem] blur-3xl opacity-75 pointer-events-none -z-10 animate-pulse duration-1000" 
      />
      <div 
        aria-hidden="true"
        className="absolute inset-x-20 -top-12 h-36 bg-[#6366F1]/25 rounded-full blur-[80px] pointer-events-none -z-10" 
      />

      {/* 2. Top Header / Caption for Context */}
      <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
        <span className="meta text-[#6366F1] font-bold">
          LIVE WORKSPACE PREVIEW
        </span>
        <h3 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
          Personal CFO Autonomous Advisory Engine
        </h3>
        <p className="text-sm text-[#9CA3AF]">
          Deterministic multi-agent reasoning for direct tax, board resolutions, and capital gains planning.
        </p>
      </div>

      {/* 3. The Attached Image Mockup Window (Pixel-Perfect Recreation with Liquid Glass Effect) */}
      <div className="relative rounded-2xl sm:rounded-[2rem] border border-white/20 bg-white/[0.04] backdrop-blur-3xl saturate-180 shadow-[0_20px_70px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.2)] overflow-hidden">
        
        {/* Subtle Frosted Header Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
            <span className="text-[11px] font-mono text-zinc-500 ml-2 hidden sm:inline">personal-cfo.app · advisory-node-v1.4</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-black/40 border border-white/10 p-0.5 rounded-lg text-xs font-mono">
              <span className="px-3 py-1 bg-zinc-800 text-white rounded-md font-medium text-[11px]">CHAT</span>
              <span className="px-3 py-1 text-zinc-400 font-medium text-[11px]">DASH</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400">
              <LayoutGrid size={15} />
            </div>
            <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 relative">
              <Bell size={15} />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#6366F1]" />
            </div>
          </div>
        </div>

        {/* Mockup Workspace Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
          
          {/* Left Sidebar (240px equivalent) */}
          <div className="hidden lg:flex lg:col-span-3 border-r border-white/10 bg-[#0a0a0a] p-4 flex-col justify-between">
            <div className="space-y-6">
              {/* App Brand */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Logo size={20} />
                  <span className="font-display font-extrabold text-white text-sm tracking-wide">
                    PERSONAL CFO
                  </span>
                </div>
                <button 
                  type="button" 
                  aria-label="Toggle sidebar"
                  className="text-zinc-400 hover:text-white transition-colors"
                >
                  <PanelLeftClose size={16} />
                </button>
              </div>

              {/* New Consultation Button */}
              <button 
                onClick={onLaunch}
                className="w-full py-2.5 px-3 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <Plus size={14} />
                <span>NEW CONSULTATION</span>
              </button>

              {/* Folders Section */}
              <div className="space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                  <span className="tracking-wider">FOLDERS</span>
                  <FolderPlus size={14} className="hover:text-white cursor-pointer" />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-zinc-300 px-2 py-1.5 rounded-lg bg-white/5">
                    <div className="flex items-center gap-2">
                      <Library size={13} className="text-[#6366F1]" />
                      <span className="text-[11px]">LIBRARY</span>
                    </div>
                    <div className="flex items-center gap-1 text-zinc-400 text-[10px]">
                      <span>0 DOCS</span>
                      <ChevronDown size={12} />
                    </div>
                  </div>
                  <div className="pl-6 text-[10px] text-zinc-400 italic">
                    No drafted documents yet.
                  </div>
                </div>

                <div className="space-y-1 pt-2">
                  <span className="text-zinc-400 text-[11px] block">CONSULTATIONS</span>
                  <div className="pl-2 text-[10px] text-zinc-400 italic">
                    No uncategorized consultations.
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Sidebar: Glowing Orange Executive Advisory Badge & User */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              {/* Vibrant Amber/Orange Card as in attached screenshot */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 shadow-[0_0_25px_rgba(249,115,22,0.4)] text-black relative overflow-hidden">
                <div className="absolute right-0 top-0 w-24 h-24 bg-white/15 rounded-full blur-xl pointer-events-none" />
                <span className="inline-block text-[9px] font-mono font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-black/20 text-white mb-1">
                  PROFESSIONAL NODE
                </span>
                <h4 className="text-xs font-display font-black text-white tracking-wide">
                  EXECUTIVE CFO ADVISORY
                </h4>
              </div>

              {/* User Identity */}
              <div className="flex items-center gap-2.5 px-1">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
                  <Logo size={14} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">User</div>
                  <div className="text-[9px] font-mono text-zinc-400 tracking-wider">IDENTITY HUB</div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Stage (Center Advisory View) */}
          <div className="lg:col-span-9 bg-[#000000] p-6 sm:p-10 flex flex-col justify-between relative">
            {/* Ambient Radial Spotlight inside canvas */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/[0.02] rounded-full blur-[100px] pointer-events-none" />

            {/* Mobile Sidebar Trigger Notice */}
            <div className="lg:hidden flex items-center justify-between pb-4 border-b border-white/5 mb-4 text-xs font-mono text-zinc-400">
              <div className="flex items-center gap-2">
                <Logo size={16} />
                <span className="font-bold text-white">PERSONAL CFO</span>
              </div>
              <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full">EXECUTIVE ADVISORY</span>
            </div>

            {/* Center Content: Dynamic Greeting */}
            <div className="max-w-xl mx-auto w-full my-auto text-center space-y-6 pt-6 sm:pt-10">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
                  {previewGreeting.headline}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 font-medium max-w-md mx-auto">
                  {previewGreeting.subtitle}
                </p>
              </div>

              {/* 2x2 Grid of Consultation Action Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {/* Card 1 */}
                <div 
                  onClick={onLaunch}
                  className="p-4 rounded-2xl bg-[#0a0a0a] hover:bg-[#141414] border border-white/10 hover:border-white/20 transition-all cursor-pointer group shadow-sm"
                >
                  <h3 className="text-sm font-bold text-white group-hover:text-[#6366F1] transition-colors">
                    Founders Agreement
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Draft startup equity vesting agreement.
                  </p>
                </div>

                {/* Card 2 */}
                <div 
                  onClick={onLaunch}
                  className="p-4 rounded-2xl bg-[#0a0a0a] hover:bg-[#141414] border border-white/10 hover:border-white/20 transition-all cursor-pointer group shadow-sm"
                >
                  <h3 className="text-sm font-bold text-white group-hover:text-[#6366F1] transition-colors">
                    Draft Notice Response
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Draft reply to Section 143(1) Intimation.
                  </p>
                </div>

                {/* Card 3 */}
                <div 
                  onClick={onLaunch}
                  className="p-4 rounded-2xl bg-[#0a0a0a] hover:bg-[#141414] border border-white/10 hover:border-white/20 transition-all cursor-pointer group shadow-sm"
                >
                  <h3 className="text-sm font-bold text-white group-hover:text-[#6366F1] transition-colors">
                    Capital Gains Tax
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Assess impact of 12.5% LTCG and 20% STCG.
                  </p>
                </div>

                {/* Card 4 (Teal Accent as in attached screenshot) */}
                <div 
                  onClick={onLaunch}
                  className="p-4 rounded-2xl bg-[#0a0a0a] hover:bg-[#141414] border border-white/10 hover:border-emerald-500/30 transition-all cursor-pointer group shadow-sm"
                >
                  <h3 className="text-sm font-bold text-[#2DD4BF] group-hover:text-[#5EEAD4] transition-colors">
                    Board Resolution
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Draft borrowings approval u/s 179(3)(d).
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Bar: Action Pills and Query Input Box */}
            <div className="max-w-2xl mx-auto w-full pt-8 space-y-3">
              {/* Strategic Options Pills */}
              <div className="flex items-center gap-2">
                <button 
                  onClick={onLaunch}
                  className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs text-zinc-300 font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus size={13} />
                  <span>STRATEGIC OPTIONS</span>
                </button>
                <button 
                  onClick={onLaunch}
                  className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-xs text-zinc-400 font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Sparkles size={13} className="text-zinc-500" />
                  <span>Improve Prompt</span>
                </button>
              </div>

              {/* Capsule Input Bar as in attached screenshot */}
              <div 
                onClick={onLaunch}
                className="w-full rounded-full bg-[#0a0a0a] border border-white/10 px-5 py-3.5 flex items-center justify-between gap-3 shadow-inner hover:border-white/20 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 text-zinc-400 text-sm overflow-hidden">
                  <Plus size={16} className="text-zinc-500 shrink-0" />
                  <span className="text-zinc-400 truncate">Ask about Budget 2025 &amp; 2026...</span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button 
                    type="button" 
                    aria-label="Voice input"
                    className="p-1 text-zinc-400 hover:text-white transition-colors"
                  >
                    <Mic size={17} />
                  </button>
                  <div className="w-8 h-8 rounded-full bg-zinc-800/90 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-[#6366F1] transition-all">
                    <Send size={14} />
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </motion.div>
  );
};

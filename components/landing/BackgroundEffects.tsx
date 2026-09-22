import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

// Scroll Progress Bar at the very top of the page
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-500 z-[100] origin-left shadow-[0_0_12px_rgba(139,92,246,0.9)]"
      style={{ scaleX }}
    />
  );
};

// Ambient Floating Parallax Geometric Nodes
export const FloatingParallaxOrbs: React.FC = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 2000], [0, -200]);
  const y2 = useTransform(scrollY, [0, 2000], [0, -350]);
  const y3 = useTransform(scrollY, [0, 2000], [0, 150]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Parallax Orb 1: Upper Right */}
      <motion.div
        style={{ y: y1 }}
        className="absolute top-[18%] right-[8%] w-36 h-36 rounded-full border border-violet-500/20 bg-gradient-to-br from-violet-600/10 to-transparent blur-xl pointer-events-none"
      />

      {/* Parallax Orb 2: Mid Left */}
      <motion.div
        style={{ y: y2 }}
        className="absolute top-[50%] left-[5%] w-48 h-48 rounded-full border border-indigo-500/20 bg-gradient-to-tr from-indigo-600/10 to-transparent blur-2xl pointer-events-none"
      />

      {/* Parallax Orb 3: Lower Center */}
      <motion.div
        style={{ y: y3 }}
        className="absolute top-[75%] right-[20%] w-40 h-40 rounded-full border border-purple-500/15 bg-purple-600/10 blur-xl pointer-events-none"
      />

      {/* Floating Animated Geometric SVG Glyphs */}
      <div className="absolute top-[28%] left-[12%] opacity-30">
        <motion.svg 
          animate={{ rotate: 360, y: [0, -15, 0] }}
          transition={{ rotate: { duration: 40, repeat: Infinity, ease: "linear" }, y: { duration: 6, repeat: Infinity, ease: "easeInOut" } }}
          width="48" 
          height="48" 
          viewBox="0 0 48 48"
        >
          <polygon points="24,4 44,24 24,44 4,24" fill="none" stroke="#8B5CF6" strokeWidth="1.5" strokeDasharray="3 3" />
        </motion.svg>
      </div>

      <div className="absolute top-[60%] right-[12%] opacity-25">
        <motion.svg 
          animate={{ rotate: -360, y: [0, 20, 0] }}
          transition={{ rotate: { duration: 35, repeat: Infinity, ease: "linear" }, y: { duration: 7, repeat: Infinity, ease: "easeInOut" } }}
          width="56" 
          height="56" 
          viewBox="0 0 56 56"
        >
          <circle cx="28" cy="28" r="24" fill="none" stroke="#6366F1" strokeWidth="1.2" strokeDasharray="6 4" />
          <circle cx="28" cy="28" r="12" fill="none" stroke="#A855F7" strokeWidth="1" />
        </motion.svg>
      </div>
    </div>
  );
};

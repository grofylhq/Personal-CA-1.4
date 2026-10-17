"use client";
import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "motion/react";

/**
 * Apple Human Interface Guidelines (HIG) Spring Presets
 */
export const APPLE_SPRING = {
  snappy: { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.75 },
  fluid: { type: "spring" as const, stiffness: 320, damping: 28, mass: 0.85 },
  gentle: { type: "spring" as const, stiffness: 220, damping: 26, mass: 1 },
  sheet: { type: "spring" as const, stiffness: 360, damping: 34, mass: 0.8 },
  bounce: { type: "spring" as const, stiffness: 450, damping: 22, mass: 0.7 },
};

export const APPLE_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * AppleReveal: Signature Apple blur + scale + vertical lift reveal
 */
export interface AppleRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  scale?: number;
  blur?: number;
  inView?: boolean;
  once?: boolean;
  style?: React.CSSProperties;
}

export const AppleReveal: React.FC<AppleRevealProps> = ({
  children,
  className = "",
  delay = 0,
  duration = 0.65,
  y = 20,
  scale = 0.975,
  blur = 8,
  inView = true,
  once = true,
  style,
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y,
        scale,
        filter: `blur(${blur}px)`,
      }}
      whileInView={
        inView
          ? {
              opacity: 1,
              y: 0,
              scale: 1,
              filter: "blur(0px)",
            }
          : undefined
      }
      animate={
        !inView
          ? {
              opacity: 1,
              y: 0,
              scale: 1,
              filter: "blur(0px)",
            }
          : undefined
      }
      viewport={{ once, margin: "-40px" }}
      transition={{
        duration,
        delay,
        ease: APPLE_EASE,
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
};

/**
 * AppleSpotlightCard: visionOS / macOS Sequoia card with cursor-tracking radial specular highlight
 * and optional 3D perspective micro-tilt.
 */
export interface AppleSpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
  maxTilt?: number;
  spotlightColor?: string;
  as?: "div" | "section" | "article";
}

export const AppleSpotlightCard: React.FC<AppleSpotlightCardProps> = ({
  children,
  className = "",
  tilt = true,
  maxTilt = 3.5,
  spotlightColor = "rgba(99, 102, 241, 0.14)",
  onClick,
  style,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]), {
    stiffness: 300,
    damping: 28,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]), {
    stiffness: 300,
    damping: 28,
  });

  const [spotPos, setSpotPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setSpotPos({ x, y });

    if (tilt) {
      const pctX = x / rect.width - 0.5;
      const pctY = y / rect.height - 0.5;
      mouseX.set(pctX);
      mouseY.set(pctY);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      whileHover={{ y: -3, scale: 1.006 }}
      whileTap={onClick ? { scale: 0.985 } : undefined}
      transition={APPLE_SPRING.snappy}
      style={{
        rotateX: tilt && isHovered ? rotateX : 0,
        rotateY: tilt && isHovered ? rotateY : 0,
        transformPerspective: 1100,
        ...style,
      }}
      className={`relative overflow-hidden apple-specular-surface ${className}`}
      {...(rest as any)}
    >
      {/* Cursor-following visionOS Specular Spotlight */}
      <div
        className="pointer-events-none absolute -inset-px z-10 transition-opacity duration-500"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(480px circle at ${spotPos.x}px ${spotPos.y}px, ${spotlightColor}, transparent 45%)`,
        }}
      />
      {/* Top edge Apple glass rim light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 dark:via-white/20 to-transparent z-10"
      />
      {children}
    </motion.div>
  );
};

/**
 * AppleStaggerGroup & AppleStaggerItem: Orchestrated Apple keynote cascade for grids & lists
 */
export const AppleStaggerGroup: React.FC<{
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  inView?: boolean;
}> = ({ children, className = "", staggerDelay = 0.065, inView = true }) => {
  return (
    <motion.div
      initial="hidden"
      whileInView={inView ? "visible" : undefined}
      animate={!inView ? "visible" : undefined}
      viewport={{ once: true, margin: "-30px" }}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const AppleStaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18, scale: 0.96, filter: "blur(6px)" },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          transition: APPLE_SPRING.fluid,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Global Cursor Specular Tracker: Attaches CSS variables `--apple-mouse-x` and `--apple-mouse-y`
 * to hovered `.apple-card`, `.glass-panel`, and `.apple-interactive` elements across the entire DOM
 * so even deeply nested calculator cards get authentic visionOS cursor-tracking border & surface illumination.
 */
export const AppleGlobalEffectsObserver: React.FC = () => {
  useEffect(() => {
    let rafId: number | null = null;

    const handlePointerMove = (e: PointerEvent) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const target = e.target as HTMLElement | null;
        if (!target) return;
        const card = target.closest(
          ".apple-card, .glass-panel, .apple-glass, .apple-spotlight"
        ) as HTMLElement | null;
        if (card) {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty("--mouse-x", `${x}px`);
          card.style.setProperty("--mouse-y", `${y}px`);
        }
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return null;
};

export { motion, AnimatePresence };

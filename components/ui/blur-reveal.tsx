"use client";
import { AnimatePresence, motion } from "motion/react";
import type React from "react";

export interface BlurRevealSegment {
  text: string;
  className?: string;
  superscript?: string;
  superscriptClassName?: string;
}

export interface BlurRevealProps {
  children?: string;
  segments?: BlurRevealSegment[];
  className?: string;
  delay?: number;
  speedReveal?: number;
  speedSegment?: number;
  trigger?: boolean;
  onAnimationComplete?: () => void;
  onAnimationStart?: () => void;
  as?: keyof React.JSX.IntrinsicElements;
  style?: React.CSSProperties;
  inView?: boolean;
  once?: boolean;
  letterSpacing?: string | number;
}

export function BlurReveal({
  children = "",
  segments,
  className,
  delay = 0,
  speedReveal = 1.5,
  speedSegment = 0.5,
  trigger = true,
  onAnimationComplete,
  onAnimationStart,
  as = "p",
  style,
  inView = false,
  once = true,
  letterSpacing,
}: BlurRevealProps) {
  const MotionTag = motion[as as keyof typeof motion] as typeof motion.div;

  const stagger = 0.03 / speedReveal;
  const baseDuration = 0.3 / speedSegment;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
    exit: {
      transition: {
        staggerChildren: stagger,
        staggerDirection: -1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, filter: "blur(12px)", y: 10 },
    visible: {
      opacity: 1,
      filter: "blur(0px)",
      y: 0,
      transition: {
        duration: baseDuration,
      },
    },
    exit: { opacity: 0, filter: "blur(12px)", y: 10 },
  };

  const normalizedSegments: BlurRevealSegment[] =
    segments && segments.length > 0
      ? segments
      : [{ text: children || "" }];

  const fullAccessibleText = normalizedSegments.map((s) => s.text).join(" ");

  return (
    <AnimatePresence mode="popLayout">
      {trigger && (
        <MotionTag
          initial="hidden"
          whileInView={inView ? "visible" : undefined}
          animate={inView ? undefined : "visible"}
          exit="exit"
          variants={containerVariants}
          viewport={{ once }}
          className={className}
          onAnimationComplete={onAnimationComplete}
          onAnimationStart={onAnimationStart}
          style={style}
        >
          <span className="sr-only">{fullAccessibleText}</span>
          {normalizedSegments.map((segment, segIndex) => {
            const words = segment.text.split(" ").filter(Boolean);
            return (
              <span
                key={`seg-${segIndex}`}
                className={segment.className}
                aria-hidden="true"
              >
                {words.map((word, wordIndex) => {
                  const isLastWordInSegment = wordIndex === words.length - 1;
                  const isLastSegment = segIndex === normalizedSegments.length - 1;
                  return (
                    <span
                      key={`seg-${segIndex}-word-${wordIndex}`}
                      className="inline-block whitespace-nowrap"
                    >
                      {word.split("").map((char, charIndex) => (
                        <motion.span
                          key={`seg-${segIndex}-char-${wordIndex}-${charIndex}`}
                          variants={itemVariants}
                          className="inline-block"
                          style={
                            letterSpacing
                              ? { marginRight: letterSpacing }
                              : undefined
                          }
                        >
                          {char}
                        </motion.span>
                      ))}
                      {isLastWordInSegment && segment.superscript && (
                        <motion.sup
                          variants={itemVariants}
                          className={
                            segment.superscriptClassName ||
                            "inline-block align-super text-[0.28em] font-plex not-italic font-semibold tracking-widest ml-1 px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30"
                          }
                        >
                          {segment.superscript}
                        </motion.sup>
                      )}
                      {(!isLastWordInSegment || !isLastSegment) && (
                        <motion.span
                          key={`seg-${segIndex}-space-${wordIndex}`}
                          variants={itemVariants}
                          className="inline-block"
                        >
                          &nbsp;
                        </motion.span>
                      )}
                    </span>
                  );
                })}
              </span>
            );
          })}
        </MotionTag>
      )}
    </AnimatePresence>
  );
}

export default BlurReveal;


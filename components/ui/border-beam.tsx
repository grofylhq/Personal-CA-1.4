import React, { forwardRef } from "react";

export type BorderBeamSize = "sm" | "md" | "line" | "pulse-outside" | "pulse-inner";
export type BorderBeamColorVariant =
  | "colorful"
  | "mono"
  | "ocean"
  | "sunset"
  | "forest"
  | "candy"
  | "ice"
  | "gold";
export type BorderBeamTheme = "dark" | "light" | "auto";

export interface BorderBeamProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  size?: BorderBeamSize;
  colorVariant?: BorderBeamColorVariant;
  theme?: BorderBeamTheme;
  staticColors?: boolean;
  duration?: number;
  active?: boolean;
  borderRadius?: number | string;
  brightness?: number;
  saturation?: number;
  glowSize?: number;
  borderWidth?: number;
  strength?: number;
  className?: string;
  style?: React.CSSProperties;
}

const COLOR_GRADIENTS: Record<BorderBeamColorVariant, string> = {
  colorful:
    "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 180deg, #ec4899 230deg, #a855f7 270deg, #3b82f6 310deg, #10b981 345deg, #06b6d4 358deg, transparent 360deg)",
  ocean:
    "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 200deg, #38bdf8 260deg, #3b82f6 300deg, #6366f1 340deg, #818cf8 355deg, transparent 360deg)",
  sunset:
    "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 200deg, #ef4444 260deg, #f97316 295deg, #f59e0b 335deg, #fbbf24 355deg, transparent 360deg)",
  forest:
    "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 200deg, #10b981 260deg, #14b8a6 295deg, #34d399 335deg, #6ee7b7 355deg, transparent 360deg)",
  gold:
    "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 200deg, #d97706 260deg, #f59e0b 295deg, #fbbf24 335deg, #fde047 355deg, transparent 360deg)",
  candy:
    "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 200deg, #ec4899 260deg, #d946ef 295deg, #f43f5e 335deg, #fda4af 355deg, transparent 360deg)",
  ice:
    "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 200deg, #0284c7 260deg, #38bdf8 295deg, #a5f3fc 335deg, #e0f2fe 355deg, transparent 360deg)",
  mono:
    "conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 200deg, rgba(255,255,255,0.2) 260deg, rgba(255,255,255,0.6) 300deg, #ffffff 345deg, rgba(255,255,255,0.8) 355deg, transparent 360deg)",
};

export const BorderBeam = forwardRef<HTMLDivElement, BorderBeamProps>(
  (
    {
      children,
      size = "md",
      colorVariant = "colorful",
      duration = 3.5,
      active = true,
      borderRadius,
      borderWidth = 2,
      strength = 1,
      glowSize = 1,
      className = "",
      style = {},
      ...props
    },
    ref
  ) => {
    const gradient = COLOR_GRADIENTS[colorVariant] || COLOR_GRADIENTS.colorful;
    const computedDuration = size === "sm" ? 2.5 : size === "line" ? 2.8 : duration;
    const computedWidth = size === "sm" ? 1.5 : borderWidth;

    const radiusStyle =
      borderRadius !== undefined
        ? typeof borderRadius === "number"
          ? `${borderRadius}px`
          : borderRadius
        : "inherit";

    return (
      <div
        ref={ref}
        className={`relative isolate ${className}`}
        style={{
          borderRadius: radiusStyle,
          ...style,
        }}
        {...props}
      >
        <style>{`
          @keyframes border-beam-spin-cw {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>

        {/* The Child Element */}
        {children}

        {/* Animated Border Beam Outline */}
        {active && (
          <>
            {/* Outer Glow Halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              style={{
                borderRadius: radiusStyle,
                padding: `${computedWidth}px`,
                filter: `blur(${Math.max(4, 7 * glowSize)}px)`,
                opacity: 0.9 * strength,
                WebkitMask:
                  "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "-150%",
                  width: "400%",
                  height: "400%",
                  left: "-150%",
                  top: "-150%",
                  background: gradient,
                  animation: `border-beam-spin-cw ${computedDuration}s linear infinite`,
                  transformOrigin: "center center",
                }}
              />
            </div>

            {/* Sharp Core Beam */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              style={{
                borderRadius: radiusStyle,
                padding: `${computedWidth}px`,
                opacity: 1 * strength,
                WebkitMask:
                  "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: "-150%",
                  width: "400%",
                  height: "400%",
                  left: "-150%",
                  top: "-150%",
                  background: gradient,
                  animation: `border-beam-spin-cw ${computedDuration}s linear infinite`,
                  transformOrigin: "center center",
                }}
              />
            </div>
          </>
        )}
      </div>
    );
  }
);

BorderBeam.displayName = "BorderBeam";
export default BorderBeam;

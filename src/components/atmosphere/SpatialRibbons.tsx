import React from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

interface SpatialRibbonsProps {
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  reducedMotion: boolean;
}

/**
 * Layer 2: Mid-distance floating translucent curved glass ribbons,
 * orbital light trails, and corner edge-lit forms with perspective parallax.
 */
export const SpatialRibbons: React.FC<SpatialRibbonsProps> = ({
  smoothX,
  smoothY,
  reducedMotion,
}) => {
  const x = useTransform(smoothX, [-1, 1], [22, -22]);
  const y = useTransform(smoothY, [-1, 1], [16, -16]);
  const rotateY = useTransform(smoothX, [-1, 1], [-2.5, 2.5]);
  const rotateX = useTransform(smoothY, [-1, 1], [2, -2]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-10"
      style={
        reducedMotion
          ? undefined
          : {
              x,
              y,
              rotateX,
              rotateY,
              transformPerspective: 1200,
            }
      }
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Left-side violet-to-white flowing glass ribbon */}
          <linearGradient id="ribbon-violet" x1="0" y1="0" x2="720" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0.22" />
            <stop offset="28%" stopColor="#8878F5" stopOpacity="0.24" />
            <stop offset="68%" stopColor="#6E5AE6" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#080A12" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="ribbon-violet-stroke" x1="0" y1="80" x2="640" y2="720" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0.52" />
            <stop offset="40%" stopColor="#B4A9FF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#8878F5" stopOpacity="0" />
          </linearGradient>

          {/* Right-side icy-blue flowing glass ribbon */}
          <linearGradient id="ribbon-blue" x1="1440" y1="120" x2="740" y2="860" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0.2" />
            <stop offset="32%" stopColor="#77A8FF" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#4A7CE0" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#080A12" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="ribbon-blue-stroke" x1="1440" y1="140" x2="820" y2="820" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0.5" />
            <stop offset="42%" stopColor="#77A8FF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#77A8FF" stopOpacity="0" />
          </linearGradient>

          {/* Subtle orbital ring gradient */}
          <linearGradient id="orbital-ring" x1="360" y1="160" x2="1080" y2="720" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8878F5" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#F4F5FC" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#77A8FF" stopOpacity="0.26" />
          </linearGradient>
        </defs>

        {/* Upper-left to lower-center flowing translucent ribbon */}
        <path
          d="M -80 180 C 160 220, 290 420, 460 560 C 590 665, 760 740, 1020 880 L 680 940 C 440 820, 240 690, 90 520 C -10 410, -60 320, -100 260 Z"
          fill="url(#ribbon-violet)"
        />
        <path
          d="M -80 180 C 160 220, 290 420, 460 560 C 590 665, 760 740, 1020 880"
          stroke="url(#ribbon-violet-stroke)"
          strokeWidth="1.5"
        />

        {/* Lower-left sweeping edge highlight curve */}
        <path
          d="M -40 740 C 140 640, 320 680, 520 790 C 620 845, 710 880, 820 920"
          stroke="url(#ribbon-violet-stroke)"
          strokeWidth="1.25"
          opacity="0.7"
        />

        {/* Upper-right to mid-right flowing icy-blue glass ribbon */}
        <path
          d="M 1520 140 C 1320 220, 1180 370, 1060 520 C 950 655, 840 770, 660 920 L 960 940 C 1140 790, 1280 620, 1410 430 C 1470 340, 1510 260, 1540 200 Z"
          fill="url(#ribbon-blue)"
        />
        <path
          d="M 1520 140 C 1320 220, 1180 370, 1060 520 C 950 655, 840 770, 660 920"
          stroke="url(#ribbon-blue-stroke)"
          strokeWidth="1.5"
        />

        {/* Distant tilted orbital arcs */}
        <ellipse
          cx="720"
          cy="430"
          rx="490"
          ry="185"
          transform="rotate(-14 720 430)"
          stroke="url(#orbital-ring)"
          strokeWidth="1"
          opacity="0.55"
        />
        <ellipse
          cx="720"
          cy="440"
          rx="360"
          ry="135"
          transform="rotate(10 720 440)"
          stroke="url(#orbital-ring)"
          strokeWidth="0.9"
          opacity="0.35"
        />
      </svg>
    </motion.div>
  );
};

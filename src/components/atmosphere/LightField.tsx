import React from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

interface LightFieldProps {
  intensity?: 'subtle' | 'normal' | 'expanded';
  sweepKey?: string | number;
  reducedMotion?: boolean;
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
}

/**
 * Volumetric cosmic cloud & white-purple-black space lighting:
 * - Organic SVG white nebula cloud formations in deep space
 * - Rich purple (#8878F5) & electric icy-blue (#77A8FF) atmospheric illumination
 * - Multi-layer pointer-driven 3D parallax
 */
export const LightField: React.FC<LightFieldProps> = ({
  intensity = 'normal',
  sweepKey,
  reducedMotion = false,
  smoothX,
  smoothY,
}) => {
  const baseOpacity =
    intensity === 'subtle' ? 0.38 : intensity === 'expanded' ? 0.94 : 0.82;

  const cloudX = useTransform(smoothX, [-1, 1], [28, -28]);
  const cloudY = useTransform(smoothY, [-1, 1], [20, -20]);
  const leftX = useTransform(smoothX, [-1, 1], [38, -38]);
  const leftY = useTransform(smoothY, [-1, 1], [26, -26]);
  const rightX = useTransform(smoothX, [-1, 1], [-38, 38]);
  const rightY = useTransform(smoothY, [-1, 1], [-26, 26]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Organic SVG White Nebula Cloud Formations */}
      <motion.div
        className={
          reducedMotion ? 'absolute -inset-12' : 'absolute -inset-12 animate-ambient-primary'
        }
        animate={{ opacity: baseOpacity }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{
          x: reducedMotion ? 0 : cloudX,
          y: reducedMotion ? 0 : cloudY,
        }}
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <filter id="nebula-blur-lg" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="52" />
            </filter>
            <linearGradient id="white-cloud-left" x1="0" y1="0" x2="620" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0.24" />
              <stop offset="45%" stopColor="#C8BEFF" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#8878F5" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="white-cloud-right" x1="1440" y1="60" x2="820" y2="460" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0.22" />
              <stop offset="48%" stopColor="#A9CAFF" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#77A8FF" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="white-cloud-center" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#8878F5" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#04050B" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g filter="url(#nebula-blur-lg)">
            <path
              d="M -60 40 C 140 10, 320 95, 480 180 C 590 240, 640 310, 420 350 C 210 385, 40 310, -80 220 Z"
              fill="url(#white-cloud-left)"
            />
            <path
              d="M 1500 80 C 1280 40, 1090 120, 960 220 C 860 295, 880 390, 1100 380 C 1290 370, 1430 290, 1520 200 Z"
              fill="url(#white-cloud-right)"
            />
            <ellipse cx="720" cy="240" rx="340" ry="130" fill="url(#white-cloud-center)" />
          </g>
        </svg>
      </motion.div>

      {/* Left-side violet & soft-white corner cloud illumination */}
      <motion.div
        className={
          reducedMotion ? 'absolute -inset-8' : 'absolute -inset-8 animate-ambient-primary'
        }
        animate={{ opacity: baseOpacity }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{
          x: reducedMotion ? 0 : leftX,
          y: reducedMotion ? 0 : leftY,
          background: `
            radial-gradient(44% 40% at 6% 12%, rgba(244, 245, 252, 0.16) 0%, rgba(136, 120, 245, 0.3) 34%, transparent 74%),
            radial-gradient(48% 44% at 12% 90%, rgba(136, 120, 245, 0.28) 0%, rgba(105, 86, 224, 0.14) 45%, transparent 76%)
          `,
        }}
      />

      {/* Right-side icy-blue & white cosmic rim lighting */}
      <motion.div
        className={
          reducedMotion ? 'absolute -inset-8' : 'absolute -inset-8 animate-ambient-secondary'
        }
        animate={{ opacity: baseOpacity }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        style={{
          x: reducedMotion ? 0 : rightX,
          y: reducedMotion ? 0 : rightY,
          background: `
            radial-gradient(44% 40% at 94% 14%, rgba(244, 245, 252, 0.15) 0%, rgba(119, 168, 255, 0.28) 34%, transparent 74%),
            radial-gradient(48% 44% at 88% 88%, rgba(119, 168, 255, 0.26) 0%, rgba(76, 130, 240, 0.12) 46%, transparent 76%)
          `,
        }}
      />

      {/* Gentle light sweep during major transitions */}
      {!reducedMotion && sweepKey !== undefined && (
        <motion.div
          key={sweepKey}
          initial={{ x: '-45%', opacity: 0 }}
          animate={{ x: '135%', opacity: [0, 0.26, 0] }}
          transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 w-[44%]"
          style={{
            background:
              'linear-gradient(105deg, transparent 0%, rgba(136, 120, 245, 0.14) 40%, rgba(244, 245, 252, 0.15) 52%, rgba(119, 168, 255, 0.16) 64%, transparent 100%)',
            transform: 'skewX(-12deg)',
          }}
        />
      )}
    </div>
  );
};

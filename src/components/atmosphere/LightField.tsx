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
 * - Soft luminous white nebula clouds in space (upper-left, upper-right, and central mist)
 * - Rich purple (#8878F5) & electric icy-blue (#77A8FF) atmospheric illumination
 * - Deep black space contrast + pointer-driven 3D parallax
 */
export const LightField: React.FC<LightFieldProps> = ({
  intensity = 'normal',
  sweepKey,
  reducedMotion = false,
  smoothX,
  smoothY,
}) => {
  const baseOpacity =
    intensity === 'subtle' ? 0.38 : intensity === 'expanded' ? 0.92 : 0.78;

  const cloudX = useTransform(smoothX, [-1, 1], [26, -26]);
  const cloudY = useTransform(smoothY, [-1, 1], [18, -18]);
  const leftX = useTransform(smoothX, [-1, 1], [36, -36]);
  const leftY = useTransform(smoothY, [-1, 1], [24, -24]);
  const rightX = useTransform(smoothX, [-1, 1], [-36, 36]);
  const rightY = useTransform(smoothY, [-1, 1], [-24, 24]);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Luminous white cosmic clouds in deep space */}
      <motion.div
        className={
          reducedMotion ? 'absolute -inset-10' : 'absolute -inset-10 animate-ambient-primary'
        }
        animate={{ opacity: baseOpacity }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{
          x: reducedMotion ? 0 : cloudX,
          y: reducedMotion ? 0 : cloudY,
          background: `
            radial-gradient(38% 32% at 14% 14%, rgba(244, 245, 252, 0.2) 0%, rgba(196, 186, 255, 0.14) 36%, rgba(136, 120, 245, 0.08) 62%, transparent 82%),
            radial-gradient(34% 28% at 84% 18%, rgba(244, 245, 252, 0.18) 0%, rgba(168, 202, 255, 0.13) 38%, rgba(119, 168, 255, 0.07) 64%, transparent 84%),
            radial-gradient(44% 26% at 52% 28%, rgba(244, 245, 252, 0.12) 0%, rgba(136, 120, 245, 0.16) 44%, transparent 78%)
          `,
        }}
      />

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

      {/* Soft white-violet nebula mist behind center */}
      <motion.div
        className="absolute inset-0"
        animate={{ opacity: intensity === 'subtle' ? 0.22 : 0.52 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background:
            'radial-gradient(52% 38% at 50% 46%, rgba(244, 245, 252, 0.06) 0%, rgba(136, 120, 245, 0.15) 38%, rgba(119, 168, 255, 0.1) 58%, transparent 80%)',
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

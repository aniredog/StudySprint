import React from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

interface StarFieldProps {
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  reducedMotion: boolean;
}

interface StarPoint {
  id: number;
  cx: number;
  cy: number;
  r: number;
  color: string;
  opacity: number;
  twinkleDelay: number;
}

const STARS: StarPoint[] = [
  { id: 1, cx: 8, cy: 14, r: 1.1, color: '#F4F5FC', opacity: 0.65, twinkleDelay: 0 },
  { id: 2, cx: 18, cy: 28, r: 0.9, color: '#9FC4FF', opacity: 0.55, twinkleDelay: 1.2 },
  { id: 3, cx: 26, cy: 10, r: 1.3, color: '#B4A9FF', opacity: 0.7, twinkleDelay: 0.4 },
  { id: 4, cx: 34, cy: 42, r: 0.8, color: '#F4F5FC', opacity: 0.4, twinkleDelay: 2.1 },
  { id: 5, cx: 44, cy: 18, r: 1.0, color: '#77A8FF', opacity: 0.6, twinkleDelay: 0.8 },
  { id: 6, cx: 56, cy: 8, r: 1.2, color: '#F4F5FC', opacity: 0.75, twinkleDelay: 1.7 },
  { id: 7, cx: 64, cy: 26, r: 0.9, color: '#8878F5', opacity: 0.55, twinkleDelay: 0.3 },
  { id: 8, cx: 74, cy: 12, r: 1.4, color: '#9FC4FF', opacity: 0.75, twinkleDelay: 1.9 },
  { id: 9, cx: 86, cy: 22, r: 1.0, color: '#F4F5FC', opacity: 0.6, twinkleDelay: 0.6 },
  { id: 10, cx: 92, cy: 36, r: 1.1, color: '#77A8FF', opacity: 0.65, twinkleDelay: 2.5 },
  { id: 11, cx: 12, cy: 62, r: 1.0, color: '#B4A9FF', opacity: 0.5, twinkleDelay: 1.1 },
  { id: 12, cx: 22, cy: 78, r: 1.3, color: '#F4F5FC', opacity: 0.7, twinkleDelay: 0.2 },
  { id: 13, cx: 32, cy: 88, r: 0.9, color: '#8878F5', opacity: 0.5, twinkleDelay: 1.5 },
  { id: 14, cx: 48, cy: 74, r: 0.8, color: '#9FC4FF', opacity: 0.45, twinkleDelay: 2.2 },
  { id: 15, cx: 62, cy: 84, r: 1.2, color: '#F4F5FC', opacity: 0.6, twinkleDelay: 0.9 },
  { id: 16, cx: 78, cy: 68, r: 1.1, color: '#77A8FF', opacity: 0.65, twinkleDelay: 1.4 },
  { id: 17, cx: 88, cy: 82, r: 1.3, color: '#F4F5FC', opacity: 0.75, twinkleDelay: 0.5 },
  { id: 18, cx: 94, cy: 56, r: 0.9, color: '#B4A9FF', opacity: 0.5, twinkleDelay: 2.0 },
  { id: 19, cx: 4, cy: 46, r: 1.2, color: '#9FC4FF', opacity: 0.6, twinkleDelay: 1.6 },
  { id: 20, cx: 69, cy: 48, r: 0.8, color: '#F4F5FC', opacity: 0.4, twinkleDelay: 0.7 },
];

/**
 * Layer 1: Distant starfield & micro-particles shifting subtly with 3D parallax.
 */
export const StarField: React.FC<StarFieldProps> = ({
  smoothX,
  smoothY,
  reducedMotion,
}) => {
  const x = useTransform(smoothX, [-1, 1], [8, -8]);
  const y = useTransform(smoothY, [-1, 1], [6, -6]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-4"
      style={reducedMotion ? undefined : { x, y }}
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {STARS.map((star) => (
          <motion.circle
            key={star.id}
            cx={star.cx}
            cy={star.cy}
            r={star.r * 0.14}
            fill={star.color}
            initial={{ opacity: star.opacity }}
            animate={
              reducedMotion
                ? { opacity: star.opacity }
                : { opacity: [star.opacity * 0.45, star.opacity, star.opacity * 0.45] }
            }
            transition={{
              duration: 4.5 + (star.id % 3),
              delay: star.twinkleDelay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>
    </motion.div>
  );
};

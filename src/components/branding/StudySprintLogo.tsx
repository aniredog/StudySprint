import React from 'react';
import { motion } from 'framer-motion';
import { LogoSegment, SegmentId } from './LogoSegment';

export interface SegmentDefinition {
  id: SegmentId;
  label: string;
  d: string;
  gradientIdSuffix: string;
}

export const LOGO_SEGMENTS: SegmentDefinition[] = [
  {
    id: 'topLeft',
    label: 'Plan',
    d: 'M 10 22 L 42 22 L 56 56 L 24 56 Z',
    gradientIdSuffix: 'tl',
  },
  {
    id: 'topRight',
    label: 'Focus',
    d: 'M 50 22 L 78 22 L 108 56 L 64 56 Z',
    gradientIdSuffix: 'tr',
  },
  {
    id: 'bottomLeft',
    label: 'Track',
    d: 'M 10 98 L 42 98 L 56 64 L 24 64 Z',
    gradientIdSuffix: 'bl',
  },
  {
    id: 'bottomRight',
    label: 'Advance',
    d: 'M 50 98 L 78 98 L 108 64 L 64 64 Z',
    gradientIdSuffix: 'br',
  },
];

export const CORE_DIAMOND_PATH = 'M 60 53 L 67 60 L 60 67 L 53 60 Z';

interface StudySprintLogoProps {
  size?: number;
  activated?: boolean;
  showCorePulse?: boolean;
  showOrbitalHalo?: boolean;
  className?: string;
}

/**
 * Reusable StudySprint emblem composed of four interconnected geometric segments
 * forming a symmetrical, forward-moving progress mark.
 */
export const StudySprintLogo: React.FC<StudySprintLogoProps> = ({
  size = 44,
  activated = false,
  showCorePulse = false,
  showOrbitalHalo = false,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {showOrbitalHalo && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full opacity-75 blur-md"
          style={{
            background:
              'radial-gradient(circle, rgba(136, 120, 245, 0.35) 0%, rgba(119, 168, 255, 0.16) 52%, transparent 74%)',
          }}
        />
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        overflow={showOrbitalHalo ? 'visible' : 'hidden'}
        role="img"
        aria-label="StudySprint logo"
      >
      <defs>
        <linearGradient id={`${uid}-tl`} x1="10" y1="22" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9C8EFF" />
          <stop offset="100%" stopColor="#8878F5" />
        </linearGradient>
        <linearGradient id={`${uid}-tr`} x1="50" y1="22" x2="108" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8878F5" />
          <stop offset="100%" stopColor="#77A8FF" />
        </linearGradient>
        <linearGradient id={`${uid}-bl`} x1="10" y1="98" x2="56" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6E61DC" />
          <stop offset="100%" stopColor="#77A8FF" />
        </linearGradient>
        <linearGradient id={`${uid}-br`} x1="50" y1="98" x2="108" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#77A8FF" />
          <stop offset="100%" stopColor="#A598FF" />
        </linearGradient>
        <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#8878F5" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#77A8FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {LOGO_SEGMENTS.map((segment, index) => (
        <LogoSegment
          key={segment.id}
          id={segment.id}
          d={segment.d}
          gradientId={`${uid}-${segment.gradientIdSuffix}`}
          activated={activated}
          highlightDelay={index * 0.06}
        />
      ))}

      <motion.path
        d={CORE_DIAMOND_PATH}
        fill={`url(#${uid}-core)`}
        initial={false}
        animate={
          showCorePulse
            ? { opacity: [0.3, 1, 0.72], scale: [0.8, 1.12, 1] }
            : { opacity: 0.72, scale: 1 }
        }
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: '60px 60px' }}
      />

      {showOrbitalHalo && (
        <ellipse
          cx="60"
          cy="60"
          rx="68"
          ry="28"
          transform="rotate(-22 60 60)"
          stroke={`url(#${uid}-tr)`}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
      )}
    </svg>
    </div>
  );
};

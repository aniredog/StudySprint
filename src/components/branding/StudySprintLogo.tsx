import React from 'react';
import { motion } from 'framer-motion';
import { LogoSegment, SegmentId } from './LogoSegment';

export interface SegmentDefinition {
  id: SegmentId;
  label: string;
  d: string;
  gradientIdSuffix: string;
}

/**
 * StudySprint 2.0 Original Momentum-Prism Symbol:
 * Four interlocking geometric facets forming an ascending, forward-swept
 * "S" momentum mark with balanced negative space and a luminous core.
 */
export const LOGO_SEGMENTS: SegmentDefinition[] = [
  {
    id: 'topLeft',
    label: 'Plan',
    d: 'M 22 24 L 62 10 L 62 34 L 34 48 L 16 42 Z',
    gradientIdSuffix: 'tl',
  },
  {
    id: 'topRight',
    label: 'Focus',
    d: 'M 66 10 L 104 28 L 96 52 L 66 36 Z',
    gradientIdSuffix: 'tr',
  },
  {
    id: 'bottomLeft',
    label: 'Track',
    d: 'M 24 68 L 54 84 L 54 110 L 16 92 Z',
    gradientIdSuffix: 'bl',
  },
  {
    id: 'bottomRight',
    label: 'Advance',
    d: 'M 86 72 L 104 78 L 98 96 L 58 110 L 58 86 Z',
    gradientIdSuffix: 'br',
  },
];

export const CORE_DIAMOND_PATH = 'M 60 44 L 74 60 L 60 76 L 46 60 Z';

interface StudySprintLogoProps {
  size?: number;
  activated?: boolean;
  showCorePulse?: boolean;
  showOrbitalHalo?: boolean;
  variant?: 'dark' | 'light';
  className?: string;
}

/**
 * Reusable StudySprint 2.0 geometric symbol with dark and light variations.
 */
export const StudySprintLogo: React.FC<StudySprintLogoProps> = ({
  size = 44,
  activated = false,
  showCorePulse = false,
  showOrbitalHalo = false,
  variant = 'dark',
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const isLight = variant === 'light';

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
            background: isLight
              ? 'radial-gradient(circle, rgba(108, 92, 231, 0.25) 0%, rgba(59, 130, 246, 0.12) 52%, transparent 74%)'
              : 'radial-gradient(circle, rgba(136, 120, 245, 0.38) 0%, rgba(119, 168, 255, 0.18) 52%, transparent 74%)',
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
          <linearGradient id={`${uid}-tl`} x1="16" y1="10" x2="62" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#7C6CF6' : '#B7ADFF'} />
            <stop offset="100%" stopColor={isLight ? '#5B4CE0' : '#8878F5'} />
          </linearGradient>
          <linearGradient id={`${uid}-tr`} x1="66" y1="10" x2="104" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#6C5CE7' : '#8878F5'} />
            <stop offset="100%" stopColor={isLight ? '#3B82F6' : '#77A8FF'} />
          </linearGradient>
          <linearGradient id={`${uid}-bl`} x1="16" y1="92" x2="54" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#4F46E5' : '#6A5AE0'} />
            <stop offset="100%" stopColor={isLight ? '#3B82F6' : '#77A8FF'} />
          </linearGradient>
          <linearGradient id={`${uid}-br`} x1="58" y1="110" x2="104" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#3B82F6' : '#77A8FF'} />
            <stop offset="100%" stopColor={isLight ? '#7C6CF6' : '#C8BFFF'} />
          </linearGradient>
          <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isLight ? '#FFFFFF' : '#F4F5FC'} stopOpacity="1" />
            <stop offset="55%" stopColor={isLight ? '#6C5CE7' : '#8878F5'} stopOpacity="0.82" />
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
              ? { opacity: [0.35, 1, 0.84], scale: [0.82, 1.14, 1] }
              : { opacity: 0.84, scale: 1 }
          }
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '60px 60px' }}
        />

        {showOrbitalHalo && (
          <ellipse
            cx="60"
            cy="60"
            rx="66"
            ry="26"
            transform="rotate(-22 60 60)"
            stroke={`url(#${uid}-tr)`}
            strokeWidth="1.2"
            strokeOpacity="0.48"
          />
        )}
      </svg>
    </div>
  );
};

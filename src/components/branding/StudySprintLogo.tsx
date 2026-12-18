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
 * StudySprint 2.0 Eastern Dragon — Wisdom & Celestial Power Emblem:
 * Four coordinated geometric paths that assemble into a coiled Eastern Dragon
 * rising above an illuminated open book within a celestial orbit.
 */
export const LOGO_SEGMENTS: SegmentDefinition[] = [
  {
    id: 'topLeft',
    label: 'Dragon Crest',
    // Flowing mane, horns, and Eastern dragon head profile facing right
    d: 'M 44 12 C 52 17, 56 21, 59 23 C 64 19, 71 16, 78 16 C 72 21, 69 24, 67 27 C 75 27, 83 31, 88 37 C 82 39, 77 38, 72 36 C 76 41, 81 42, 85 41 C 81 46, 74 48, 67 45 C 62 43, 57 38, 53 34 C 46 39, 39 45, 36 53 C 31 44, 33 32, 41 25 C 37 20, 39 14, 44 12 Z',
    gradientIdSuffix: 'tl',
  },
  {
    id: 'topRight',
    label: 'Celestial Orbit',
    // Sweeping celestial crescent orbit framing the dragon
    d: 'M 74 14 C 95 20, 108 40, 105 63 C 103 77, 94 89, 82 96 C 92 86, 98 73, 99 59 C 100 41, 90 25, 74 18 Z',
    gradientIdSuffix: 'tr',
  },
  {
    id: 'bottomLeft',
    label: 'Serpent Coil',
    // Graceful S-curved Eastern dragon body and dorsal ridge
    d: 'M 36 53 C 30 62, 34 74, 47 78 C 58 81, 70 79, 78 72 C 74 66, 65 61, 55 62 C 47 63, 44 58, 46 52 C 42 52, 38 53, 36 53 Z M 23 36 C 17 51, 20 71, 33 84 C 41 92, 52 95, 62 94 C 49 91, 36 83, 29 70 C 23 59, 23 47, 27 36 Z',
    gradientIdSuffix: 'bl',
  },
  {
    id: 'bottomRight',
    label: 'Wisdom Book',
    // Illuminated open book beneath the dragon
    d: 'M 58 95 C 47 89, 34 89, 23 94 L 28 106 C 39 101, 49 102, 58 108 Z M 62 95 C 73 89, 86 89, 97 94 L 92 106 C 81 101, 71 102, 62 108 Z',
    gradientIdSuffix: 'br',
  },
];

// Four-point celestial wisdom star above the open book
export const CORE_DIAMOND_PATH =
  'M 60 72 L 62.6 81.4 L 72 84 L 62.6 86.6 L 60 96 L 57.4 86.6 L 48 84 L 57.4 81.4 Z';

interface StudySprintLogoProps {
  size?: number;
  activated?: boolean;
  showCorePulse?: boolean;
  showOrbitalHalo?: boolean;
  variant?: 'dark' | 'light';
  className?: string;
}

/**
 * Reusable StudySprint 2.0 Eastern Dragon emblem with dark and light variations.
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
              : 'radial-gradient(circle, rgba(136, 120, 245, 0.42) 0%, rgba(119, 168, 255, 0.20) 52%, transparent 74%)',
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
        aria-label="StudySprint Eastern Dragon logo"
      >
        <defs>
          <linearGradient id={`${uid}-tl`} x1="33" y1="12" x2="88" y2="53" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#8B7CF6' : '#F4F5FC'} />
            <stop offset="48%" stopColor={isLight ? '#6C5CE7' : '#B7ADFF'} />
            <stop offset="100%" stopColor={isLight ? '#4F46E5' : '#8878F5'} />
          </linearGradient>
          <linearGradient id={`${uid}-tr`} x1="74" y1="14" x2="105" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#6C5CE7' : '#E0E9FF'} />
            <stop offset="55%" stopColor={isLight ? '#3B82F6' : '#77A8FF'} />
            <stop offset="100%" stopColor={isLight ? '#4F46E5' : '#8878F5'} />
          </linearGradient>
          <linearGradient id={`${uid}-bl`} x1="17" y1="36" x2="78" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#6C5CE7' : '#9E92FA'} />
            <stop offset="100%" stopColor={isLight ? '#3B82F6' : '#77A8FF'} />
          </linearGradient>
          <linearGradient id={`${uid}-br`} x1="23" y1="89" x2="97" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#3B82F6' : '#8878F5'} />
            <stop offset="50%" stopColor={isLight ? '#6C5CE7' : '#F4F5FC'} />
            <stop offset="100%" stopColor={isLight ? '#3B82F6' : '#77A8FF'} />
          </linearGradient>
          <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isLight ? '#FFFFFF' : '#FFFFFF'} stopOpacity="1" />
            <stop offset="55%" stopColor={isLight ? '#6C5CE7' : '#B7ADFF'} stopOpacity="0.88" />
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

        {/* Dragon eye & whisker accent */}
        <circle
          cx="73"
          cy="33"
          r="2.1"
          fill={isLight ? '#FFFFFF' : '#F4F5FC'}
          opacity={activated ? 0.96 : 0.75}
        />

        {/* Celestial Wisdom Star */}
        <motion.path
          d={CORE_DIAMOND_PATH}
          fill={`url(#${uid}-core)`}
          initial={false}
          animate={
            showCorePulse
              ? { opacity: [0.4, 1, 0.9], scale: [0.8, 1.18, 1] }
              : { opacity: 0.9, scale: 1 }
          }
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '60px 84px' }}
        />

        {showOrbitalHalo && (
          <ellipse
            cx="60"
            cy="60"
            rx="66"
            ry="24"
            transform="rotate(-22 60 60)"
            stroke={`url(#${uid}-tr)`}
            strokeWidth="1.15"
            strokeOpacity="0.45"
          />
        )}
      </svg>
    </div>
  );
};

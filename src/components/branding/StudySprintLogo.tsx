import React from 'react';
import { motion } from 'framer-motion';
import type { SegmentId } from './LogoSegment';

export interface SegmentDefinition {
  id: SegmentId;
  label: string;
  d: string;
  gradientIdSuffix: string;
}

/**
 * Preserved 4-segment definitions for the 4-corner intro assembly sequence.
 */
export const LOGO_SEGMENTS: SegmentDefinition[] = [
  {
    id: 'topLeft',
    label: 'Dragon Crest',
    d: 'M 44 12 C 52 17, 56 21, 59 23 C 64 19, 71 16, 78 16 C 72 21, 69 24, 67 27 C 75 27, 83 31, 88 37 C 82 39, 77 38, 72 36 C 76 41, 81 42, 85 41 C 81 46, 74 48, 67 45 C 62 43, 57 38, 53 34 C 46 39, 39 45, 36 53 C 31 44, 33 32, 41 25 C 37 20, 39 14, 44 12 Z',
    gradientIdSuffix: 'tl',
  },
  {
    id: 'topRight',
    label: 'Celestial Orbit',
    d: 'M 74 14 C 95 20, 108 40, 105 63 C 103 77, 94 89, 82 96 C 92 86, 98 73, 99 59 C 100 41, 90 25, 74 18 Z',
    gradientIdSuffix: 'tr',
  },
  {
    id: 'bottomLeft',
    label: 'Serpent Coil',
    d: 'M 36 53 C 30 62, 34 74, 47 78 C 58 81, 70 79, 78 72 C 74 66, 65 61, 55 62 C 47 63, 44 58, 46 52 C 42 52, 38 53, 36 53 Z M 23 36 C 17 51, 20 71, 33 84 C 41 92, 52 95, 62 94 C 49 91, 36 83, 29 70 C 23 59, 23 47, 27 36 Z',
    gradientIdSuffix: 'bl',
  },
  {
    id: 'bottomRight',
    label: 'Wisdom Book',
    d: 'M 58 95 C 47 89, 34 89, 23 94 L 28 106 C 39 101, 49 102, 58 108 Z M 62 95 C 73 89, 86 89, 97 94 L 92 106 C 81 101, 71 102, 62 108 Z',
    gradientIdSuffix: 'br',
  },
];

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
 * StudySprint Eastern Dragon: Wisdom & Celestial Power emblem.
 * Renders the high-detail cosmic dragon emblem framed in a luminous celestial ring.
 */
export const StudySprintLogo: React.FC<StudySprintLogoProps> = ({
  size = 44,
  activated = false,
  showCorePulse = false,
  showOrbitalHalo = false,
  variant = 'dark',
  className = '',
}) => {
  const isLight = variant === 'light';

  return (
    <motion.div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${className}`}
      style={{ width: size, height: size }}
      initial={false}
      animate={
        showCorePulse
          ? { scale: [0.94, 1.06, 1] }
          : { scale: 1 }
      }
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      role="img"
      aria-label="StudySprint Eastern Dragon logo"
    >
      {showOrbitalHalo && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full opacity-80 blur-md"
          style={{
            background: isLight
              ? 'radial-gradient(circle, rgba(108, 92, 231, 0.28) 0%, rgba(59, 130, 246, 0.14) 52%, transparent 74%)'
              : 'radial-gradient(circle, rgba(136, 120, 245, 0.48) 0%, rgba(119, 168, 255, 0.22) 52%, transparent 74%)',
          }}
        />
      )}

      <div
        className={`relative h-full w-full overflow-hidden rounded-full border ${
          isLight
            ? 'border-[#6C5CE7]/40 bg-[#0D1022] shadow-[0_4px_16px_rgba(108,92,231,0.28)]'
            : 'border-white/25 bg-[#070914] shadow-[0_0_24px_rgba(136,120,245,0.38)]'
        }`}
      >
        <img
          src="/brand/dragon-emblem.jpg"
          alt="StudySprint Eastern Dragon emblem"
          draggable={false}
          className="h-full w-full scale-[1.08] object-cover"
          style={{
            filter: activated ? 'brightness(1.08) contrast(1.05)' : 'brightness(0.95)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/20"
        />
      </div>
    </motion.div>
  );
};

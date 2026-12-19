import React from 'react';
import { motion } from 'framer-motion';

interface StudySprintLogoProps {
  size?: number;
  activated?: boolean;
  showCorePulse?: boolean;
  showOrbitalHalo?: boolean;
  variant?: 'dark' | 'light';
  className?: string;
}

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
          src="./brand/dragon-emblem.jpg"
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

import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { GraduationCap, History, ShieldCheck, Sparkles } from 'lucide-react';
import { StudySprintLogo } from '../branding/StudySprintLogo';
import { EntryPathCard } from './EntryPathCard';
import { useSpatialParallax } from '../../hooks/useSpatialParallax';
import type { StudyPreferences } from '../../hooks/usePreferences';

interface WelcomeScreenProps {
  preferences: StudyPreferences;
  reducedMotion: boolean;
  onSelectNewStudent: () => void;
  onSelectReturningStudent: () => void;
  onExploreSample: () => void;
  onReplayIntro: () => void;
}

/**
 * Separate Welcome & Entry-Selection Screen integrated into the 3D spatial environment.
 * Presents the StudySprint orbital emblem, "Your journey starts here.",
 * two edge-lit 3D-tilting frosted-glass paths, and a 1-click "Explore sample dashboard" option.
 */
export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  preferences,
  reducedMotion,
  onSelectNewStudent,
  onSelectReturningStudent,
  onExploreSample,
  onReplayIntro,
}) => {
  const hasSavedProfile = preferences.onboardingCompleted;
  const { smoothX, smoothY } = useSpatialParallax(!reducedMotion);

  // Gentle foreground camera parallax so controls remain crisp and clickable
  const fgX = useTransform(smoothX, [-1, 1], [-8, 8]);
  const fgY = useTransform(smoothY, [-1, 1], [-6, 6]);

  const returningBadge = hasSavedProfile
    ? preferences.displayName
      ? `${preferences.displayName} · ${preferences.weeklyHoursGoal}h/wk`
      : `${preferences.subjects.length} subjects · ${preferences.weeklyHoursGoal}h/wk`
    : 'No local profile yet';

  return (
    <motion.main
      aria-label="StudySprint entry selection"
      className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center px-4 py-10 sm:px-6"
      initial={
        reducedMotion
          ? { opacity: 1 }
          : { opacity: 0, y: 20, filter: 'blur(10px)' }
      }
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -12, filter: 'blur(6px)' }
      }
      transition={{
        duration: reducedMotion ? 0.15 : 0.72,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <motion.div
        className="w-full max-w-[840px]"
        style={reducedMotion ? undefined : { x: fgX, y: fgY }}
      >
        {/* Brand Emblem & Headline Composition matching reference */}
        <header className="flex flex-col items-center text-center">
          <div className="relative flex flex-col items-center">
            <StudySprintLogo
              size={58}
              activated
              showOrbitalHalo
              variant={preferences.theme === 'light' ? 'light' : 'dark'}
            />
            <p className="mt-3 font-display text-xl font-semibold tracking-tight text-[#F4F5FC] sm:text-2xl">
              Study
              <span className="bg-gradient-to-r from-[#A598FF] to-[#77A8FF] bg-clip-text text-transparent">
                Sprint
              </span>
            </p>
            <p className="mt-1 text-xs font-medium tracking-wide text-[#A6AEC0] sm:text-sm">
              Make every study session count.
            </p>
          </div>

          <h1 className="mt-6 font-display text-3xl font-semibold leading-[1.12] tracking-tight text-[#F4F5FC] sm:text-[44px]">
            Your journey{' '}
            <span className="bg-gradient-to-r from-[#B0A4FF] via-[#8878F5] to-[#77A8FF] bg-clip-text text-transparent">
              starts here.
            </span>
          </h1>

          {/* Restrained 4-point star sparkle divider */}
          <div
            aria-hidden="true"
            className="mt-3.5 flex items-center justify-center gap-3"
          >
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-white/25" />
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 0 L9.6 6.4 L16 8 L9.6 9.6 L8 16 L6.4 9.6 L0 8 L6.4 6.4 Z"
                fill="#F4F5FC"
                fillOpacity="0.85"
              />
            </svg>
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-white/25" />
          </div>
        </header>

        {/* Two Distinct 3D Edge-Lit Glass Panels */}
        <section
          aria-label="Choose how to begin"
          className="mt-8 grid grid-cols-1 gap-5 md:mt-9 md:grid-cols-2 md:gap-7"
        >
          <EntryPathCard
            accent="violet"
            icon={GraduationCap}
            eyebrow="New Student"
            title="New to StudySprint?"
            description="Set up your study space and start building better learning habits."
            buttonLabel="Get Started"
            reducedMotion={reducedMotion}
            onSelect={onSelectNewStudent}
          />

          <EntryPathCard
            accent="blue"
            icon={History}
            eyebrow="Returning Student"
            title="Welcome back."
            description="Continue from where you left off."
            buttonLabel="Continue"
            badge={returningBadge}
            reducedMotion={reducedMotion}
            onSelect={onSelectReturningStudent}
          />
        </section>

        {/* Sample Dashboard Action + Local-Only Privacy Footer */}
        <footer className="mt-8 flex flex-col items-center gap-3.5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onExploreSample}
              className="glass-floating inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[#F4F5FC] transition-colors hover:border-[#8878F5]/50 hover:text-[#B4A9FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8878F5]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#77A8FF]" />
              <span>Explore Demo Data</span>
            </button>

            <button
              type="button"
              onClick={onReplayIntro}
              className="rounded-full px-3 py-1.5 text-xs text-[#A6AEC0]/75 transition-colors hover:text-[#F4F5FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8878F5]"
            >
              Replay opening animation
            </button>
          </div>

          <div className="inline-flex items-center gap-2 text-xs text-[#A6AEC0]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#77A8FF]" />
            <span>No account required. Your data stays in this browser.</span>
          </div>
        </footer>
      </motion.div>
    </motion.main>
  );
};

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { LogoAssembly } from './LogoAssembly';
import { CinematicTransition } from './CinematicTransition';
import type { IntroStage } from '../../hooks/useIntroSequence';

interface IntroSequenceProps {
  stage: IntroStage;
  onSkip: () => void;
}

/**
 * Full-screen 5-scene opening sequence (~3.85s) with discreet Skip Intro control.
 */
export const IntroSequence: React.FC<IntroSequenceProps> = ({ stage, onSkip }) => {
  const showWordmark = stage === 'wordmark' || stage === 'transition';
  const isTransitioning = stage === 'transition';

  return (
    <section
      aria-label="StudySprint opening animation"
      className="fixed inset-0 z-30 flex flex-col items-center justify-center overflow-hidden px-6"
    >
      <CinematicTransition isTransitioning={isTransitioning}>
        <LogoAssembly stage={stage} />

        {/* Scene 04: Wordmark & Tagline reveal */}
        <motion.div
          className="mt-7 flex flex-col items-center text-center"
          initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
          animate={
            showWordmark
              ? { opacity: 1, y: 0, filter: 'blur(0px)' }
              : { opacity: 0, y: 12, filter: 'blur(6px)' }
          }
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F4F5FC] sm:text-4xl">
            Study<span className="text-[#8878F5]">Sprint</span>
          </h1>
          <p className="mt-2.5 text-xs font-medium tracking-wide text-[#A6AEC0] sm:text-sm">
            Make every study session count.
          </p>
        </motion.div>
      </CinematicTransition>

      {/* Discreet Skip Intro option */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'atmosphere' ? 0 : 1 }}
        transition={{ duration: 0.4, delay: 0.35 }}
        className="fixed bottom-6 right-6 z-40 sm:bottom-8 sm:right-8"
      >
        <button
          type="button"
          onClick={onSkip}
          className="glass-floating group inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-[#A6AEC0] transition-colors duration-200 hover:text-[#F4F5FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8878F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080A12]"
        >
          <span>Skip Intro</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </motion.div>
    </section>
  );
};

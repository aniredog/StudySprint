import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Pause, Play, RotateCcw, Timer, X } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { toLocalDateString } from '../../utils/studyStats';
import type { ConfidenceRating } from '../../types/study';
import type { SessionInput } from '../../hooks/useStudySessions';

interface FocusTimerModalProps {
  isOpen: boolean;
  subjects: string[];
  reducedMotion: boolean;
  onClose: () => void;
  onLogCompleted: (input: SessionInput) => void;
}

const PRESET_MINUTES = [25, 45, 60];

/**
 * Optional IAIB Bonus Feature: Sprint Focus Timer.
 * Lets students run a timed study sprint and log the completed duration directly.
 */
export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  isOpen,
  subjects,
  reducedMotion,
  onClose,
  onLogCompleted,
}) => {
  const [targetMinutes, setTargetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [subject, setSubject] = useState(() => subjects[0] ?? 'Mathematics');
  const [confidence, setConfidence] = useState<ConfidenceRating>(4);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const elapsedSeconds = targetMinutes * 60 - secondsLeft;
  const completedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');

  const selectPreset = (mins: number) => {
    setIsRunning(false);
    setTargetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const handleLogSprint = () => {
    onLogCompleted({
      date: toLocalDateString(),
      subject: subject || subjects[0] || 'General Study',
      durationMinutes: secondsLeft === 0 ? targetMinutes : completedMinutes,
      confidence,
      notes: 'Logged via Sprint Focus Timer',
    });
    setIsRunning(false);
    setSecondsLeft(targetMinutes * 60);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="focus-timer-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 py-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="w-full max-w-[440px]"
            initial={
              reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }
            }
            transition={{ duration: reducedMotion ? 0.1 : 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <GlassSurface variant="panel" accent="blue" className="p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Timer className="h-5 w-5 text-[#77A8FF]" />
                  <h2
                    id="focus-timer-title"
                    className="font-display text-lg font-semibold text-[#F4F5FC]"
                  >
                    Sprint Focus Timer
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close focus timer"
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-[#A6AEC0] hover:bg-white/10 hover:text-[#F4F5FC]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 flex flex-col items-center">
                <div className="flex gap-2">
                  {PRESET_MINUTES.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => selectPreset(mins)}
                      className={`rounded-xl px-3 py-1.5 font-mono text-xs transition-colors ${
                        targetMinutes === mins
                          ? 'glass-chip-active text-[#F4F5FC]'
                          : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>

                <div className="my-6 font-mono text-5xl font-semibold tracking-tight text-[#F4F5FC]">
                  {minsDisplay}:{secsDisplay}
                </div>

                <div className="flex items-center gap-3">
                  <GlassButton
                    type="button"
                    variant="blue"
                    onClick={() => setIsRunning((r) => !r)}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-4 w-4" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        <span>{elapsedSeconds > 0 ? 'Resume' : 'Start Sprint'}</span>
                      </>
                    )}
                  </GlassButton>
                  <GlassButton
                    type="button"
                    variant="secondary"
                    onClick={() => selectPreset(targetMinutes)}
                    aria-label="Reset timer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </GlassButton>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="timer-subject"
                      className="text-xs font-medium text-[#A6AEC0]"
                    >
                      Subject
                    </label>
                    <select
                      id="timer-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="glass-input w-full rounded-xl bg-[#0B0E1A] px-3 py-2 text-xs text-[#F4F5FC]"
                    >
                      {subjects.map((subj) => (
                        <option key={subj} value={subj} className="bg-[#0B0E1A]">
                          {subj}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="timer-confidence"
                      className="text-xs font-medium text-[#A6AEC0]"
                    >
                      Confidence (1–5)
                    </label>
                    <select
                      id="timer-confidence"
                      value={confidence}
                      onChange={(e) =>
                        setConfidence(Number(e.target.value) as ConfidenceRating)
                      }
                      className="glass-input w-full rounded-xl bg-[#0B0E1A] px-3 py-2 text-xs text-[#F4F5FC]"
                    >
                      {[1, 2, 3, 4, 5].map((c) => (
                        <option key={c} value={c} className="bg-[#0B0E1A]">
                          {c} / 5
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <GlassButton
                  type="button"
                  variant="primary"
                  onClick={handleLogSprint}
                  disabled={elapsedSeconds === 0 && secondsLeft > 0}
                  className="w-full"
                >
                  <Check className="h-4 w-4" />
                  <span>
                    {secondsLeft === 0
                      ? `Log ${targetMinutes}m Sprint`
                      : elapsedSeconds > 0
                        ? `Log ${completedMinutes}m Elapsed`
                        : 'Start timer to log sprint'}
                  </span>
                </GlassButton>
              </div>
            </GlassSurface>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

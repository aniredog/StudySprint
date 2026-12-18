import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, X } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassInput } from '../glass/GlassInput';
import { SubjectSelector } from '../onboarding/SubjectSelector';
import { WeeklyGoalSetup } from '../onboarding/WeeklyGoalSetup';
import type { StudentPreferences } from '../../types/study';

interface PreferencesModalProps {
  isOpen: boolean;
  preferences: StudentPreferences;
  reducedMotion: boolean;
  onClose: () => void;
  onSave: (next: {
    displayName: string;
    subjects: string[];
    weeklyHoursGoal: number | null;
    skipIntroOnReturn: boolean;
  }) => void;
  onResetAll: () => void;
}

export const PreferencesModal: React.FC<PreferencesModalProps> = (props) => {
  const { isOpen, reducedMotion, onClose } = props;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preferences-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 px-4 py-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <PreferencesModalContent key={props.preferences.updatedAt || 'prefs'} {...props} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const PreferencesModalContent: React.FC<PreferencesModalProps> = ({
  preferences,
  reducedMotion,
  onClose,
  onSave,
  onResetAll,
}) => {
  const [displayName, setDisplayName] = useState(preferences.displayName);
  const [subjects, setSubjects] = useState<string[]>(preferences.subjects);
  const [weeklyGoal, setWeeklyGoal] = useState<number>(
    preferences.weeklyHoursGoal ?? 15
  );
  const [skipIntroOnReturn, setSkipIntroOnReturn] = useState<boolean>(
    preferences.skipIntroOnReturn
  );
  const [subjectError, setSubjectError] = useState<string | null>(null);
  const [goalError, setGoalError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    let hasError = false;

    if (subjects.length === 0) {
      setSubjectError('Choose at least one subject to track.');
      hasError = true;
    } else {
      setSubjectError(null);
    }

    if (!Number.isFinite(weeklyGoal) || weeklyGoal < 1 || weeklyGoal > 80) {
      setGoalError('Enter a weekly goal between 1 and 80 hours.');
      hasError = true;
    } else {
      setGoalError(null);
    }

    if (hasError) return;

    onSave({
      displayName,
      subjects,
      weeklyHoursGoal: weeklyGoal,
      skipIntroOnReturn,
    });
    onClose();
  };

  return (
    <motion.div
      className="w-full max-w-[540px]"
      initial={
        reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }
      }
      transition={{ duration: reducedMotion ? 0.1 : 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <GlassSurface variant="panel" accent="blue" className="p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
          <h2
            id="preferences-modal-title"
            className="font-display text-lg font-semibold text-[#F4F5FC]"
          >
            Study Preferences
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences modal"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[#A6AEC0] transition-colors hover:bg-white/10 hover:text-[#F4F5FC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
          <GlassInput
            id="prefs-display-name"
            label="Display name"
            hint="Optional"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g., Alex"
            maxLength={40}
          />

          <SubjectSelector
            selected={subjects}
            onChange={(next) => {
              setSubjects(next);
              if (next.length > 0) setSubjectError(null);
            }}
            error={subjectError}
          />

          <WeeklyGoalSetup
            value={weeklyGoal}
            onChange={(next) => {
              setWeeklyGoal(next);
              if (next >= 1 && next <= 80) setGoalError(null);
            }}
            error={goalError}
          />

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080A12]/45 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-[#F4F5FC]">
                Skip intro animation on return
              </p>
              <p className="text-xs text-[#A6AEC0]">
                Go straight to the entry screen on future visits.
              </p>
            </div>
            <input
              type="checkbox"
              checked={skipIntroOnReturn}
              onChange={(e) => setSkipIntroOnReturn(e.target.checked)}
              className="h-4 w-4 accent-[#8878F5]"
            />
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset all local data</span>
            </button>

            <div className="flex items-center justify-end gap-2">
              <GlassButton type="button" variant="ghost" onClick={onClose}>
                Cancel
              </GlassButton>
              <GlassButton type="submit" variant="primary">
                Save Preferences
              </GlassButton>
            </div>
          </div>
        </form>
      </GlassSurface>
    </motion.div>
  );
};

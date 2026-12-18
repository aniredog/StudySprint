import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { StudySprintLogo } from '../branding/StudySprintLogo';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassInput } from '../glass/GlassInput';
import { AvatarGraphic, AvatarPicker } from './AvatarPicker';
import { SubjectSelector } from './SubjectSelector';
import { WeeklyGoalDial } from './WeeklyGoalDial';
import type { StudentPreferences } from '../../types/study';

type OnboardingStep = 'preferences' | 'ready';

interface OnboardingFlowProps {
  initialStep?: OnboardingStep;
  noticeMessage?: string | null;
  preferences: StudentPreferences;
  storageWarning: string | null;
  reducedMotion: boolean;
  onSave: (next: {
    displayName: string;
    avatarId: string;
    customAvatarDataUrl?: string;
    subjects: string[];
    weeklyHoursGoal: number | null;
  }) => void;
  onEnterDashboard: () => void;
  onBackToWelcome: () => void;
  onResetPreferences: () => void;
  onReplayIntro: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialStep = 'preferences',
  noticeMessage = null,
  preferences,
  storageWarning,
  reducedMotion,
  onSave,
  onEnterDashboard,
  onBackToWelcome,
  onResetPreferences,
  onReplayIntro,
}) => {
  const [step, setStep] = useState<OnboardingStep>(initialStep);
  const [displayName, setDisplayName] = useState(preferences.displayName);
  const [avatarId, setAvatarId] = useState(preferences.avatarId || 'prism-violet');
  const [customAvatarDataUrl, setCustomAvatarDataUrl] = useState<string | undefined>(
    preferences.customAvatarDataUrl
  );
  const [subjects, setSubjects] = useState<string[]>(
    preferences.subjects.length > 0
      ? preferences.subjects
      : ['Mathematics', 'Computer Science']
  );
  const [weeklyGoal, setWeeklyGoal] = useState<number>(
    preferences.weeklyHoursGoal ?? 15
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
      avatarId,
      customAvatarDataUrl,
      subjects,
      weeklyHoursGoal: weeklyGoal,
    });
    setStep('ready');
  };

  return (
    <motion.main
      aria-label="StudySprint onboarding"
      className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center px-4 py-10 sm:px-6"
      initial={
        reducedMotion
          ? { opacity: 1 }
          : { opacity: 0, y: 16, filter: 'blur(8px)' }
      }
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -12, filter: 'blur(6px)' }
      }
      transition={{
        duration: reducedMotion ? 0.15 : 0.55,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="relative w-full max-w-[600px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 -z-10 rounded-[40px] opacity-55 blur-2xl"
          style={{
            background:
              'radial-gradient(65% 55% at 50% 30%, rgba(136, 120, 245, 0.22), rgba(119, 168, 255, 0.12) 55%, transparent 80%)',
          }}
        />

        <GlassSurface
          variant="panel"
          interactiveHighlight={!reducedMotion}
          className="p-6 sm:p-9"
        >
          {/* Progression header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div className="flex items-center gap-2.5">
              <StudySprintLogo size={28} activated />
              <span className="font-display text-base font-semibold text-[#F4F5FC]">
                Study<span className="text-[#8878F5]">Sprint</span>
              </span>
            </div>

            <nav
              aria-label="Onboarding progress"
              className="flex items-center gap-1.5 text-xs"
            >
              <button
                type="button"
                onClick={onBackToWelcome}
                className="text-[#A6AEC0] transition-colors hover:text-[#F4F5FC]"
              >
                Welcome
              </button>
              <span className="text-[#A6AEC0]/40">/</span>
              <span
                className={
                  step === 'preferences'
                    ? 'font-medium text-[#F4F5FC]'
                    : 'text-[#A6AEC0]'
                }
              >
                Personalize
              </span>
              <span className="text-[#A6AEC0]/40">/</span>
              <span
                className={
                  step === 'ready'
                    ? 'font-medium text-[#8878F5]'
                    : 'text-[#A6AEC0]/60'
                }
              >
                Ready
              </span>
            </nav>
          </div>

          {step === 'preferences' ? (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
              <div>
                <h1 className="font-display text-xl font-semibold tracking-tight text-[#F4F5FC] sm:text-2xl">
                  Personalize your study space
                </h1>
                <p className="mt-1.5 text-sm text-[#A6AEC0]">
                  Choose an avatar, select subjects, and dial in your weekly target.
                </p>
              </div>

              {noticeMessage && (
                <p className="rounded-xl border border-[#77A8FF]/30 bg-[#77A8FF]/10 px-3.5 py-2.5 text-xs text-[#D8E6FF]">
                  {noticeMessage}
                </p>
              )}

              <GlassInput
                id="display-name-input"
                label="Display name"
                hint="Optional"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., Alex"
                maxLength={40}
              />

              <AvatarPicker
                avatarId={avatarId}
                customAvatarDataUrl={customAvatarDataUrl}
                onSelectPreset={setAvatarId}
                onUploadCustom={setCustomAvatarDataUrl}
              />

              <SubjectSelector
                selected={subjects}
                onChange={(next) => {
                  setSubjects(next);
                  if (next.length > 0) setSubjectError(null);
                }}
                error={subjectError}
              />

              <WeeklyGoalDial
                value={weeklyGoal}
                onChange={(next) => {
                  setWeeklyGoal(next);
                  if (next >= 1 && next <= 80) setGoalError(null);
                }}
                error={goalError}
              />

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <GlassButton
                  type="button"
                  variant="ghost"
                  onClick={onBackToWelcome}
                  className="w-full sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </GlassButton>

                <GlassButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </GlassButton>
              </div>
            </form>
          ) : (
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 space-y-6"
            >
              <div className="flex items-center gap-4">
                <AvatarGraphic
                  avatarId={avatarId}
                  customAvatarDataUrl={customAvatarDataUrl}
                  size={60}
                  className="shadow-xl"
                />
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#77A8FF]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Profile saved locally</span>
                  </div>
                  <h1 className="mt-1 font-display text-xl font-semibold tracking-tight text-[#F4F5FC] sm:text-2xl">
                    {displayName.trim()
                      ? `You're ready to start, ${displayName.trim()}.`
                      : "You're ready to start."}
                  </h1>
                </div>
              </div>

              {storageWarning && (
                <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                  {storageWarning}
                </p>
              )}

              <div className="space-y-3 rounded-2xl border border-white/10 bg-[#080A12]/45 p-4">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-[#A6AEC0]">Weekly study target</span>
                  <span className="font-mono font-medium text-[#F4F5FC]">
                    {weeklyGoal} hours / week
                  </span>
                </div>
                <div className="h-px bg-white/10" />
                <div>
                  <p className="mb-2 text-xs text-[#A6AEC0] sm:text-sm">
                    Tracking subjects
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {subjects.map((subject) => (
                      <span
                        key={subject}
                        className="rounded-lg border border-[#8878F5]/35 bg-[#8878F5]/12 px-2.5 py-1 text-xs font-medium text-[#F4F5FC]"
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <GlassButton
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={onEnterDashboard}
                  className="flex-1"
                >
                  <span>Open Study Planner</span>
                  <ArrowRight className="h-4 w-4" />
                </GlassButton>
                <GlassButton
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep('preferences')}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Edit</span>
                </GlassButton>
                <GlassButton
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={onResetPreferences}
                  aria-label="Reset preferences"
                >
                  <RotateCcw className="h-4 w-4" />
                </GlassButton>
              </div>
            </motion.div>
          )}
        </GlassSurface>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={onReplayIntro}
            className="rounded-full px-3 py-1.5 text-xs text-[#A6AEC0]/75 transition-colors hover:text-[#F4F5FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8878F5]"
          >
            Replay opening animation
          </button>
        </div>
      </div>
    </motion.main>
  );
};

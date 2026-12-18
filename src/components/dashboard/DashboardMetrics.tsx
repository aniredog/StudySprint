import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Clock, Flame, Sun, Target } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { formatMinutesToHoursAndMinutes } from '../../utils/studyStats';
import type { WeakestSubjectInfo, WeeklyGoalProgress } from '../../types/study';

interface DashboardMetricsProps {
  todayMinutes: number;
  last7DaysMinutes: number;
  last7DaysSessionCount: number;
  studyStreak: number;
  weeklyGoal: WeeklyGoalProgress;
  weakestSubject: WeakestSubjectInfo | null;
  reducedMotion: boolean;
  onConfigureGoal: () => void;
}

export const DashboardMetrics: React.FC<DashboardMetricsProps> = ({
  todayMinutes,
  last7DaysMinutes,
  last7DaysSessionCount,
  studyStreak,
  weeklyGoal,
  weakestSubject,
  reducedMotion,
  onConfigureGoal,
}) => {
  return (
    <section
      aria-label="Key study metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* 1. Today & Streak */}
      <GlassSurface
        variant="panel"
        accent="neutral"
        interactiveHighlight={!reducedMotion}
        className="p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Today
            </p>
            <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F4F5FC] sm:text-3xl">
              {formatMinutesToHoursAndMinutes(todayMinutes)}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-[#F4F5FC]">
            <Sun className="h-5 w-5 text-[#77A8FF]" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-[#A6AEC0]">
          <Flame className="h-3.5 w-3.5 text-amber-300" />
          <span>
            {studyStreak === 0
              ? 'No active streak yet'
              : `${studyStreak}-day study streak`}
          </span>
        </div>
      </GlassSurface>

      {/* 2. Last 7 Days */}
      <GlassSurface
        variant="panel"
        accent="violet"
        interactiveHighlight={!reducedMotion}
        className="p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Last 7 Days
            </p>
            <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F4F5FC] sm:text-3xl">
              {formatMinutesToHoursAndMinutes(last7DaysMinutes)}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#8878F5]/35 bg-[#8878F5]/14 text-[#B4A9FF]">
            <Clock className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-[#A6AEC0]">
          {last7DaysSessionCount === 0
            ? 'No sessions logged in the past 7 days.'
            : `${last7DaysSessionCount} ${
                last7DaysSessionCount === 1 ? 'session' : 'sessions'
              } in the last 7 days.`}
        </p>
      </GlassSurface>

      {/* 3. Weekly Goal */}
      <GlassSurface
        variant="panel"
        accent="blue"
        interactiveHighlight={!reducedMotion}
        className="p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Weekly Goal
            </p>
            {weeklyGoal.isConfigured && weeklyGoal.targetHours !== null ? (
              <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F4F5FC] sm:text-3xl">
                {formatMinutesToHoursAndMinutes(weeklyGoal.completedMinutes)}
                <span className="ml-1.5 text-sm font-normal text-[#A6AEC0]">
                  / {weeklyGoal.targetHours}h
                </span>
              </p>
            ) : (
              <p className="mt-2 font-display text-xl font-semibold text-[#F4F5FC]">
                Not configured
              </p>
            )}
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#77A8FF]/35 bg-[#77A8FF]/14 text-[#9FC4FF]">
            <Target className="h-5 w-5" />
          </div>
        </div>

        {weeklyGoal.isConfigured ? (
          <div className="mt-3.5 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, #8878F5 0%, #77A8FF 100%)',
                }}
                initial={false}
                animate={{ width: `${weeklyGoal.percentComplete}%` }}
                transition={{
                  duration: reducedMotion ? 0 : 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#A6AEC0]">
              <span>{weeklyGoal.percentComplete}% complete</span>
              <span>
                {weeklyGoal.isCompleted
                  ? 'Target reached'
                  : `${formatMinutesToHoursAndMinutes(weeklyGoal.remainingMinutes)} left`}
              </span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onConfigureGoal}
            className="mt-3 text-xs font-medium text-[#77A8FF] underline-offset-4 hover:underline"
          >
            Set a weekly study-hours goal →
          </button>
        )}
      </GlassSurface>

      {/* 4. Weakest Subject */}
      <GlassSurface
        variant="panel"
        accent="neutral"
        interactiveHighlight={!reducedMotion}
        className="p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Weakest Subject
            </p>
            <p className="mt-2 truncate font-display text-xl font-semibold tracking-tight text-[#F4F5FC] sm:text-2xl">
              {weakestSubject ? weakestSubject.subject : 'No ratings yet'}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-[#F4F5FC]">
            <AlertCircle className="h-5 w-5 text-[#8878F5]" />
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#A6AEC0]">
          {weakestSubject
            ? `Avg. confidence ${weakestSubject.avgConfidence.toFixed(
                1
              )}/5 across ${weakestSubject.sessionCount} ${
                weakestSubject.sessionCount === 1 ? 'session' : 'sessions'
              }.`
            : 'Based on recorded confidence ratings (1–5).'}
        </p>
      </GlassSurface>
    </section>
  );
};

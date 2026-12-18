import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Clock, Target } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { formatMinutesToHoursAndMinutes } from '../../utils/studyStats';
import type { WeakestSubjectInfo, WeeklyGoalProgress } from '../../types/study';

interface DashboardMetricsProps {
  last7DaysMinutes: number;
  last7DaysSessionCount: number;
  weeklyGoal: WeeklyGoalProgress;
  weakestSubject: WeakestSubjectInfo | null;
  reducedMotion: boolean;
}

export const DashboardMetrics: React.FC<DashboardMetricsProps> = ({
  last7DaysMinutes,
  last7DaysSessionCount,
  weeklyGoal,
  weakestSubject,
  reducedMotion,
}) => {
  return (
    <section
      aria-label="Key study metrics"
      className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5"
    >
      {/* A. Last 7 Days */}
      <GlassSurface
        variant="panel"
        accent="violet"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6"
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
              } across the rolling 7-day window.`}
        </p>
      </GlassSurface>

      {/* D. Weekly Goal */}
      <GlassSurface
        variant="panel"
        accent="blue"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Weekly Goal
            </p>
            <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F4F5FC] sm:text-3xl">
              {formatMinutesToHoursAndMinutes(weeklyGoal.completedMinutes)}
              <span className="ml-1.5 text-sm font-normal text-[#A6AEC0]">
                / {weeklyGoal.targetHours}h
              </span>
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#77A8FF]/35 bg-[#77A8FF]/14 text-[#9FC4FF]">
            <Target className="h-5 w-5" />
          </div>
        </div>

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
      </GlassSurface>

      {/* C. Weakest Subject */}
      <GlassSurface
        variant="panel"
        accent="neutral"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6"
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
              } — based on recorded confidence ratings.`
            : 'Based on recorded confidence ratings (1–5). Log a session to identify focus areas.'}
        </p>
      </GlassSurface>
    </section>
  );
};

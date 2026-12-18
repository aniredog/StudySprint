import React, { useState } from 'react';
import { Lightbulb, Sparkles, Target } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { WeeklyGoalDial } from '../onboarding/WeeklyGoalDial';
import { NeglectedSubjects } from './NeglectedSubjects';
import {
  formatMinutesToHoursAndMinutes,
  generateStudyInsights,
  getSubjectBreakdown,
  getWeeklyGoalProgress,
} from '../../utils/studyStats';
import type { StudentPreferences, StudySession } from '../../types/study';

interface GoalsInsightsViewProps {
  preferences: StudentPreferences;
  sessions: StudySession[];
  reducedMotion: boolean;
  onUpdateGoal: (hours: number) => void;
  onUpdateSubjectGoals?: (subjectGoals: Record<string, number>) => void;
  onQuickLogSubject: (subject: string) => void;
}

export const GoalsInsightsView: React.FC<GoalsInsightsViewProps> = ({
  preferences,
  sessions,
  reducedMotion,
  onUpdateGoal,
  onUpdateSubjectGoals,
  onQuickLogSubject,
}) => {
  const [goalInput, setGoalInput] = useState<number>(
    preferences.weeklyHoursGoal ?? 15
  );
  const [goalError, setGoalError] = useState<string | null>(null);
  const [subjectGoalsDraft, setSubjectGoalsDraft] = useState<Record<string, number>>(
    () => preferences.subjectGoals ?? {}
  );

  const weeklyGoal = getWeeklyGoalProgress(
    sessions,
    preferences.weeklyHoursGoal
  );

  const breakdown = getSubjectBreakdown(sessions, preferences.subjects);

  const insights = generateStudyInsights(
    sessions,
    preferences.subjects,
    preferences.weeklyHoursGoal
  );

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(goalInput) || goalInput < 1 || goalInput > 80) {
      setGoalError('Enter a weekly goal between 1 and 80 hours.');
      return;
    }
    setGoalError(null);
    onUpdateGoal(Math.round(goalInput));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Weekly Goal Configurator */}
        <GlassSurface
          variant="panel"
          accent="blue"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
                Goal Target
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
                Weekly Study-Hours Goal
              </h2>
            </div>
            <Target className="h-5 w-5 text-[#77A8FF]" />
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-[#080A12]/45 p-4 text-xs text-[#A6AEC0]">
            {weeklyGoal.isConfigured && weeklyGoal.targetHours !== null ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  Completed in last 7 days:{' '}
                  <strong className="text-[#F4F5FC]">
                    {formatMinutesToHoursAndMinutes(weeklyGoal.completedMinutes)}
                  </strong>
                </span>
                <span>
                  {weeklyGoal.isCompleted
                    ? 'Target reached!'
                    : `${formatMinutesToHoursAndMinutes(
                        weeklyGoal.remainingMinutes
                      )} remaining`}
                </span>
              </div>
            ) : (
              <span>
                No weekly target set yet. Choose your target hours below to track progress.
              </span>
            )}
          </div>

          <form onSubmit={handleSaveGoal} className="mt-5 space-y-4">
            <WeeklyGoalDial
              value={goalInput}
              onChange={(val) => {
                setGoalInput(val);
                if (val >= 1 && val <= 80) setGoalError(null);
              }}
              error={goalError}
            />
            <GlassButton type="submit" variant="primary" size="md">
              Save Weekly Goal
            </GlassButton>
          </form>
        </GlassSurface>

        {/* Data-Driven Study Insights */}
        <GlassSurface
          variant="panel"
          accent="violet"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
                Smart Recommendations
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
                Data-Driven Study Insights
              </h2>
            </div>
            <Lightbulb className="h-5 w-5 text-[#8878F5]" />
          </div>

          <ul className="mt-5 space-y-3">
            {insights.map((insight, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#080A12]/45 p-3.5 text-sm leading-relaxed text-[#F4F5FC]"
              >
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#77A8FF]" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </GlassSurface>
      </div>

      {preferences.subjects.length > 0 && onUpdateSubjectGoals && (
        <GlassSurface
          variant="panel"
          accent="blue"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
                Per-Subject Targets
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
                Subject Weekly Hour Goals
              </h2>
            </div>
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={() => onUpdateSubjectGoals(subjectGoalsDraft)}
            >
              Save Subject Goals
            </GlassButton>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {preferences.subjects.map((subj) => {
              const target = subjectGoalsDraft[subj] ?? 0;
              const actualMin =
                breakdown.find((b) => b.subject === subj)?.totalMinutes ?? 0;
              return (
                <div
                  key={subj}
                  className="rounded-2xl border border-white/10 bg-[#080A12]/45 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-[#F4F5FC]">
                      {subj}
                    </span>
                    <span className="font-mono text-xs text-[#A6AEC0]">
                      {formatMinutesToHoursAndMinutes(actualMin)} logged
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={target}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(40, Number(e.target.value) || 0));
                        setSubjectGoalsDraft((prev) => ({ ...prev, [subj]: val }));
                      }}
                      aria-label={`Weekly target hours for ${subj}`}
                      className="glass-input w-20 rounded-lg px-2.5 py-1.5 font-mono text-xs text-[#F4F5FC]"
                    />
                    <span className="text-xs text-[#A6AEC0]">hrs / week (0 = none)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassSurface>
      )}

      <NeglectedSubjects
        sessions={sessions}
        trackedSubjects={preferences.subjects}
        reducedMotion={reducedMotion}
        onQuickLogSubject={onQuickLogSubject}
      />
    </div>
  );
};

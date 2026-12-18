import React, { useState } from 'react';
import { Lightbulb, Sparkles, Target } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { WeeklyGoalSetup } from '../onboarding/WeeklyGoalSetup';
import { NeglectedSubjects } from './NeglectedSubjects';
import {
  formatMinutesToHoursAndMinutes,
  generateStudyInsights,
  getWeeklyGoalProgress,
} from '../../utils/studyStats';
import type { StudentPreferences, StudySession } from '../../types/study';

interface GoalsInsightsViewProps {
  preferences: StudentPreferences;
  sessions: StudySession[];
  reducedMotion: boolean;
  onUpdateGoal: (hours: number) => void;
  onQuickLogSubject: (subject: string) => void;
}

export const GoalsInsightsView: React.FC<GoalsInsightsViewProps> = ({
  preferences,
  sessions,
  reducedMotion,
  onUpdateGoal,
  onQuickLogSubject,
}) => {
  const [goalInput, setGoalInput] = useState<number>(
    preferences.weeklyHoursGoal ?? 15
  );
  const [goalError, setGoalError] = useState<string | null>(null);

  const weeklyGoal = getWeeklyGoalProgress(
    sessions,
    preferences.weeklyHoursGoal
  );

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
            <WeeklyGoalSetup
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

      <NeglectedSubjects
        sessions={sessions}
        trackedSubjects={preferences.subjects}
        reducedMotion={reducedMotion}
        onQuickLogSubject={onQuickLogSubject}
      />
    </div>
  );
};

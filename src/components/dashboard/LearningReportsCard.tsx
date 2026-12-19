import React from 'react';
import { FileSpreadsheet, Printer } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { loadTopics } from '../../services/storage';
import {
  formatMinutesToHoursAndMinutes,
  getConsistencyScore,
  getLast7DaysMinutes,
  getSubjectBreakdown,
} from '../../utils/studyStats';
import type { StudySession } from '../../types/study';

interface LearningReportsCardProps {
  sessions: StudySession[];
  subjects: string[];
  reducedMotion: boolean;
}

export const LearningReportsCard: React.FC<LearningReportsCardProps> = ({
  sessions,
  subjects,
  reducedMotion,
}) => {
  const last7Min = getLast7DaysMinutes(sessions);
  const consistency = getConsistencyScore(sessions);
  const breakdown = getSubjectBreakdown(sessions, subjects);
  const topics = loadTopics();
  const completedTopics = topics.filter((t) => t.status === 'completed').length;

  return (
    <GlassSurface
      variant="panel"
      accent="blue"
      interactiveHighlight={!reducedMotion}
      className="p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
            Learning Reports
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
            Weekly Performance &amp; PDF Summary
          </h2>
        </div>

        <GlassButton
          variant="secondary"
          size="sm"
          onClick={() => window.print()}
        >
          <Printer className="h-3.5 w-3.5 text-[#77A8FF]" />
          <span>Print / Save PDF</span>
        </GlassButton>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#080A12]/45 p-3.5">
          <p className="text-xs text-[#A6AEC0]">Last 7 Days Total</p>
          <p className="mt-1 font-display text-xl font-semibold text-[#F4F5FC]">
            {formatMinutesToHoursAndMinutes(last7Min)}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#080A12]/45 p-3.5">
          <p className="text-xs text-[#A6AEC0]">14-Day Consistency Score</p>
          <p className="mt-1 font-display text-xl font-semibold text-[#F4F5FC]">
            {consistency}%
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#080A12]/45 p-3.5">
          <p className="text-xs text-[#A6AEC0]">Topic Mastery</p>
          <p className="mt-1 font-display text-xl font-semibold text-[#F4F5FC]">
            {completedTopics}/{topics.length} topics
          </p>
        </div>
      </div>

      {breakdown.length > 0 && (
        <div className="mt-4 flex items-center gap-2 text-xs text-[#A6AEC0]">
          <FileSpreadsheet className="h-3.5 w-3.5 text-[#9E92FA]" />
          <span>
            Top subject:{' '}
            <strong className="text-[#F4F5FC]">
              {breakdown[0].subject} ({formatMinutesToHoursAndMinutes(breakdown[0].totalMinutes)})
            </strong>
          </span>
        </div>
      )}
    </GlassSurface>
  );
};

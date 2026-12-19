import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Paperclip,
  Plus,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { getSubjectIcon } from '../onboarding/SubjectSelector';
import { TopicMasteryTracker } from './TopicMasteryTracker';
import {
  diffDaysBetween,
  formatMinutesToHoursAndMinutes,
  getSubjectBreakdown,
  toLocalDateString,
} from '../../utils/studyStats';
import type { StudySession } from '../../types/study';

interface SubjectIntelligenceProps {
  sessions: StudySession[];
  subjects: string[];
  subjectGoals?: Record<string, number>;
  reducedMotion: boolean;
  onLogSubject: (subject: string) => void;
  onNotify?: (msg: string) => void;
}

export const SubjectIntelligence: React.FC<SubjectIntelligenceProps> = ({
  sessions,
  subjects,
  subjectGoals = {},
  reducedMotion,
  onLogSubject,
  onNotify = () => {},
}) => {
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const todayStr = toLocalDateString();

  const breakdown = useMemo(
    () => getSubjectBreakdown(sessions, subjects),
    [sessions, subjects]
  );

  const subjectDetails = useMemo(() => {
    const map = new Map<
      string,
      {
        lastDate: string | null;
        daysAgo: number | null;
        last7Minutes: number;
        prev7Minutes: number;
        attachmentCount: number;
      }
    >();

    breakdown.forEach((item) => {
      const subjSessions = sessions.filter((s) => s.subject === item.subject);
      let lastDate: string | null = null;
      let last7Minutes = 0;
      let prev7Minutes = 0;
      let attachmentCount = 0;

      subjSessions.forEach((s) => {
        if (!lastDate || s.date > lastDate) lastDate = s.date;
        const diff = diffDaysBetween(s.date, todayStr);
        if (diff >= 0 && diff <= 6) last7Minutes += s.durationMinutes;
        else if (diff >= 7 && diff <= 13) prev7Minutes += s.durationMinutes;
        attachmentCount += s.attachments?.length ?? 0;
      });

      map.set(item.subject, {
        lastDate,
        daysAgo: lastDate ? diffDaysBetween(lastDate, todayStr) : null,
        last7Minutes,
        prev7Minutes,
        attachmentCount,
      });
    });

    return map;
  }, [breakdown, sessions, todayStr]);

  return (
    <div className="space-y-6">
    <GlassSurface
      variant="panel"
      accent="blue"
      interactiveHighlight={!reducedMotion}
      className="p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
            Subject Intelligence
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
            Subject Breakdown &amp; Momentum
          </h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-[#A6AEC0]">
          {breakdown.length} {breakdown.length === 1 ? 'subject' : 'subjects'}
        </span>
      </div>

      {breakdown.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-8 text-center">
          <p className="text-sm font-medium text-[#F4F5FC]">No subjects configured yet</p>
          <p className="mt-1 text-xs text-[#A6AEC0]">
            Log a session or add subjects in Goals &amp; Insights to track subject-level momentum.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 items-start gap-3 md:grid-cols-2">
          {breakdown.map((item) => {
            const Icon = getSubjectIcon(item.subject);
            const detail = subjectDetails.get(item.subject);
            const isExpanded = expandedSubject === item.subject;
            const goalHours = subjectGoals[item.subject] ?? 0;
            const goalPct =
              goalHours > 0 && detail
                ? Math.min(100, Math.round((detail.last7Minutes / (goalHours * 60)) * 100))
                : null;

            const trendDelta = detail ? detail.last7Minutes - detail.prev7Minutes : 0;

            return (
              <div
                key={item.subject}
                className="rounded-2xl border border-white/10 bg-[#080A12]/45 p-4 transition-colors hover:border-white/20"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#8878F5]/30 bg-[#8878F5]/14 text-[#9E92FA]">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-semibold text-[#F4F5FC]">
                        {item.subject}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs text-[#A6AEC0]">
                        {formatMinutesToHoursAndMinutes(item.totalMinutes)} total ·{' '}
                        {item.sessionCount} {item.sessionCount === 1 ? 'session' : 'sessions'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSubject((prev) =>
                        prev === item.subject ? null : item.subject
                      )
                    }
                    aria-expanded={isExpanded}
                    aria-label={`Toggle details for ${item.subject}`}
                    className="rounded-lg border border-white/10 bg-white/[0.04] p-1.5 text-[#A6AEC0] hover:border-white/20 hover:text-[#F4F5FC]"
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-[#77A8FF]/30 bg-[#77A8FF]/10 px-2 py-0.5 font-mono text-[11px] text-[#9FC4FF]">
                    {item.avgConfidence !== null
                      ? `Confidence ${item.avgConfidence.toFixed(1)}/5`
                      : 'No confidence yet'}
                  </span>
                  {detail?.daysAgo !== null && detail?.daysAgo !== undefined ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] ${
                        detail.daysAgo >= 3
                          ? 'border border-amber-400/35 bg-amber-400/10 text-amber-200'
                          : 'border border-emerald-400/25 bg-emerald-400/10 text-emerald-200'
                      }`}
                    >
                      <Clock className="h-3 w-3" />
                      {detail.daysAgo === 0 ? 'Studied today' : `${detail.daysAgo}d ago`}
                    </span>
                  ) : (
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-[#A6AEC0]">
                      Not started
                    </span>
                  )}
                  {detail && detail.attachmentCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-[#A6AEC0]">
                      <Paperclip className="h-3 w-3 text-[#77A8FF]" />
                      {detail.attachmentCount}
                    </span>
                  )}
                </div>

                {goalPct !== null && (
                  <div className="mt-3 space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[#A6AEC0]">
                      <span>Weekly target ({goalHours}h)</span>
                      <span className="font-mono text-[#F4F5FC]">{goalPct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#8878F5] to-[#77A8FF] transition-all duration-500"
                        style={{ width: `${goalPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {isExpanded && detail && (
                  <div className="mt-4 space-y-3 border-t border-white/10 pt-3 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                        <p className="text-[11px] text-[#A6AEC0]">Last 7 days</p>
                        <p className="mt-0.5 font-mono font-semibold text-[#F4F5FC]">
                          {formatMinutesToHoursAndMinutes(detail.last7Minutes)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                        <p className="text-[11px] text-[#A6AEC0]">Week-over-week</p>
                        <p className="mt-0.5 inline-flex items-center gap-1 font-mono font-semibold text-[#F4F5FC]">
                          <TrendingUp className="h-3.5 w-3.5 text-[#77A8FF]" />
                          {trendDelta >= 0 ? '+' : '-'}
                          {formatMinutesToHoursAndMinutes(Math.abs(trendDelta))}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-[#A6AEC0]">
                        <Sparkles className="h-3.5 w-3.5 text-[#9E92FA]" />
                        {detail.lastDate
                          ? `Last studied on ${detail.lastDate}`
                          : 'Ready for your first session'}
                      </span>
                      <GlassButton
                        variant="secondary"
                        size="sm"
                        onClick={() => onLogSubject(item.subject)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Log</span>
                      </GlassButton>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </GlassSurface>

    <TopicMasteryTracker
      subjects={subjects}
      reducedMotion={reducedMotion}
      onNotify={onNotify}
    />
    </div>
  );
};

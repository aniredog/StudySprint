import React, { useMemo } from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { diffDaysBetween, toLocalDateString } from '../../utils/studyStats';
import type { StudySession } from '../../types/study';

interface NeglectedSubjectsProps {
  sessions: StudySession[];
  trackedSubjects: string[];
  reducedMotion: boolean;
  onQuickLogSubject: (subject: string) => void;
}

export const NeglectedSubjects: React.FC<NeglectedSubjectsProps> = ({
  sessions,
  trackedSubjects,
  reducedMotion,
  onQuickLogSubject,
}) => {
  const neglected = useMemo(() => {
    const todayStr = toLocalDateString();
    const latestMap = new Map<string, string>();

    sessions.forEach((s) => {
      const prev = latestMap.get(s.subject);
      if (!prev || s.date > prev) latestMap.set(s.subject, s.date);
    });

    const items: Array<{ subject: string; daysAgo: number | null }> = [];
    trackedSubjects.forEach((subject) => {
      const last = latestMap.get(subject);
      if (!last) {
        items.push({ subject, daysAgo: null });
      } else {
        const diff = diffDaysBetween(last, todayStr);
        if (diff >= 3) {
          items.push({ subject, daysAgo: diff });
        }
      }
    });

    return items.sort((a, b) => {
      if (a.daysAgo !== null && b.daysAgo !== null) return b.daysAgo - a.daysAgo;
      if (a.daysAgo !== null) return -1;
      if (b.daysAgo !== null) return 1;
      return a.subject.localeCompare(b.subject);
    });
  }, [sessions, trackedSubjects]);

  return (
    <GlassSurface
      variant="panel"
      interactiveHighlight={!reducedMotion}
      className="p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
            Attention Needed
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
            Neglected Subjects
          </h2>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-[#77A8FF]">
          <CalendarClock className="h-4 w-4" />
        </div>
      </div>

      {neglected.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          Every tracked subject has been studied within the last 3 days. Great consistency!
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {neglected.map((item) => (
            <li
              key={item.subject}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080A12]/45 px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#F4F5FC]">
                  {item.subject}
                </p>
                <p className="text-xs text-[#A6AEC0]">
                  {item.daysAgo === null
                    ? 'No sessions logged yet'
                    : `${item.daysAgo} days since last session`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onQuickLogSubject(item.subject)}
                aria-label={`Schedule session for ${item.subject}`}
                className="glass-button-secondary inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#F4F5FC]"
              >
                <Plus className="h-3.5 w-3.5 text-[#8878F5]" />
                <span>Log</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </GlassSurface>
  );
};

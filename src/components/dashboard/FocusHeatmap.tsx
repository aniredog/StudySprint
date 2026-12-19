import React, { useMemo } from 'react';
import { Calendar } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import {
  formatMinutesToHoursAndMinutes,
  getFocusHeatmapData,
} from '../../utils/studyStats';
import type { StudySession } from '../../types/study';

interface FocusHeatmapProps {
  sessions: StudySession[];
  reducedMotion: boolean;
}

const LEVEL_CLASSES = [
  'bg-white/[0.04] border-white/5',
  'bg-[#77A8FF]/25 border-[#77A8FF]/30',
  'bg-[#77A8FF]/50 border-[#77A8FF]/50',
  'bg-[#8878F5]/75 border-[#8878F5]/80',
  'bg-[#B4A7FF] border-white/40',
] as const;

export const FocusHeatmap: React.FC<FocusHeatmapProps> = ({
  sessions,
  reducedMotion,
}) => {
  const days = useMemo(() => getFocusHeatmapData(sessions, 16), [sessions]);

  // Group into 16 columns of 7 days
  const weeks = useMemo(() => {
    const cols: typeof days[] = [];
    for (let i = 0; i < days.length; i += 7) {
      cols.push(days.slice(i, i + 7));
    }
    return cols;
  }, [days]);

  const activeDaysCount = useMemo(
    () => days.filter((d) => d.minutes > 0).length,
    [days]
  );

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
            Consistency Matrix (16 Weeks)
          </p>
          <h3 className="mt-1 font-display text-base font-semibold text-[#F4F5FC]">
            Focus History Heatmap
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#A6AEC0]">
          <Calendar className="h-4 w-4 text-[#77A8FF]" />
          <span>
            <strong className="text-[#F4F5FC]">{activeDaysCount}</strong> active days
          </span>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <div className="inline-flex gap-1.5">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1.5">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${formatMinutesToHoursAndMinutes(day.minutes)}`}
                  aria-label={`${day.date}: ${formatMinutesToHoursAndMinutes(day.minutes)}`}
                  className={`h-3.5 w-3.5 rounded-[4px] border transition-transform hover:scale-125 ${LEVEL_CLASSES[day.level]}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-[#A6AEC0]">
        <span>Less</span>
        {LEVEL_CLASSES.map((cls, i) => (
          <span key={i} className={`h-2.5 w-2.5 rounded-[3px] border ${cls}`} />
        ))}
        <span>More</span>
      </div>
    </GlassSurface>
  );
};

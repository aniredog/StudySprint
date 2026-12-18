import React from 'react';
import { Award, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { formatMinutesToHoursAndMinutes } from '../../utils/studyStats';

interface MotivationPanelProps {
  todayMinutes: number;
  last7DaysMinutes: number;
  streakDays: number;
  totalSessions: number;
  goalCompleted: boolean;
  reducedMotion: boolean;
}

export const MotivationPanel: React.FC<MotivationPanelProps> = ({
  todayMinutes,
  last7DaysMinutes,
  streakDays,
  totalSessions,
  goalCompleted,
  reducedMotion,
}) => {
  const message = (() => {
    if (totalSessions === 0) {
      return 'Every strong week starts with one deliberate sprint. Log your first 25-minute session to begin.';
    }
    if (goalCompleted) {
      return 'You reached your weekly target! Use light review sprints to lock in long-term retention.';
    }
    if (todayMinutes >= 60) {
      return `Strong momentum today with ${formatMinutesToHoursAndMinutes(todayMinutes)} logged. Stay steady and protect your rest.`;
    }
    if (streakDays >= 3) {
      return `${streakDays} days in a row — consistency beats cramming every time.`;
    }
    return 'Short, focused blocks compound quickly. Pick one subject and start a 25-minute timer.';
  })();

  const milestones = [
    { label: 'First Sprint', achieved: totalSessions >= 1 },
    { label: '3-Day Streak', achieved: streakDays >= 3 },
    { label: '5h Weekly', achieved: last7DaysMinutes >= 300 },
    { label: 'Goal Met', achieved: goalCompleted },
  ];

  return (
    <GlassSurface
      variant="panel"
      accent="violet"
      interactiveHighlight={!reducedMotion}
      className="p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#9E92FA]" />
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
            Momentum &amp; Milestones
          </p>
        </div>
        {streakDays > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-200">
            <Flame className="h-3 w-3" />
            {streakDays}d streak
          </span>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#F4F5FC]">{message}</p>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {milestones.map((m) => (
          <div
            key={m.label}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
              m.achieved
                ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-100'
                : 'border-white/10 bg-[#080A12]/40 text-[#A6AEC0]'
            }`}
          >
            {m.achieved ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            ) : (
              <Award className="h-3.5 w-3.5 shrink-0 opacity-50" />
            )}
            <span className="truncate font-medium">{m.label}</span>
          </div>
        ))}
      </div>
    </GlassSurface>
  );
};

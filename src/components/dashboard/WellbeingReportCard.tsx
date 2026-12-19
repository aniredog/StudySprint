import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, ShieldCheck, Tags } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import {
  formatMinutesToHoursAndMinutes,
  getPlannedVsActual,
  getTagDistribution,
  getWellbeingSummary,
} from '../../utils/studyStats';
import type {
  DistractionEvent,
  ScheduleBlock,
  StudySession,
} from '../../types/study';

interface WellbeingReportCardProps {
  sessions: StudySession[];
  schedule: ScheduleBlock[];
  distractions: DistractionEvent[];
  reducedMotion: boolean;
}

export const WellbeingReportCard: React.FC<WellbeingReportCardProps> = ({
  sessions,
  schedule,
  distractions,
  reducedMotion,
}) => {
  const wellbeing = useMemo(
    () => getWellbeingSummary(sessions, distractions, 7),
    [sessions, distractions]
  );

  const plannedVsActual = useMemo(
    () => getPlannedVsActual(sessions, schedule, 7),
    [sessions, schedule]
  );

  const tagDistribution = useMemo(
    () => getTagDistribution(sessions).slice(0, 6),
    [sessions]
  );

  const totalPlanned = plannedVsActual.reduce((s, p) => s + p.plannedMinutes, 0);
  const totalActual = plannedVsActual.reduce((s, p) => s + p.actualMinutes, 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <GlassSurface
        variant="panel"
        accent="violet"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6 lg:col-span-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Digital Wellbeing &amp; Adherence (7 Days)
            </p>
            <h3 className="mt-1 font-display text-base font-semibold text-[#F4F5FC]">
              Planned vs. Actual Study
            </h3>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#080A12]/50 px-3 py-1.5 text-xs">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="text-[#A6AEC0]">Focus Quality:</span>
            <strong className="font-mono text-[#F4F5FC]">
              {wellbeing.focusQualityScore}/100
            </strong>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3 text-xs">
            <p className="text-[10px] uppercase tracking-wider text-[#A6AEC0]">
              Productive
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#F4F5FC]">
              {formatMinutesToHoursAndMinutes(wellbeing.productiveMinutes)}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3 text-xs">
            <p className="text-[10px] uppercase tracking-wider text-[#A6AEC0]">
              Distracted
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-amber-300">
              {formatMinutesToHoursAndMinutes(wellbeing.distractedMinutes)}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3 text-xs">
            <p className="text-[10px] uppercase tracking-wider text-[#A6AEC0]">
              Planned (7d)
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#77A8FF]">
              {formatMinutesToHoursAndMinutes(totalPlanned)}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3 text-xs">
            <p className="text-[10px] uppercase tracking-wider text-[#A6AEC0]">
              Actual (7d)
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#B4A7FF]">
              {formatMinutesToHoursAndMinutes(totalActual)}
            </p>
          </div>
        </div>

        <div className="mt-4 h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={plannedVsActual}
              margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.08)"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: '#A6AEC0', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#A6AEC0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(12, 16, 30, 0.94)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="plannedMinutes"
                name="Planned (m)"
                fill="#77A8FF"
                radius={[4, 4, 0, 0]}
                isAnimationActive={!reducedMotion}
              />
              <Bar
                dataKey="actualMinutes"
                name="Actual (m)"
                fill="#8878F5"
                radius={[4, 4, 0, 0]}
                isAnimationActive={!reducedMotion}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassSurface>

      <GlassSurface
        variant="panel"
        accent="blue"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6 lg:col-span-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Session Tag Breakdown
            </p>
            <h3 className="mt-1 font-display text-base font-semibold text-[#F4F5FC]">
              Tag Distribution
            </h3>
          </div>
          <Tags className="h-5 w-5 text-[#77A8FF]" />
        </div>

        {tagDistribution.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-10 text-center text-xs text-[#A6AEC0]">
            <Activity className="h-6 w-6 text-[#77A8FF]" />
            <p className="mt-2">
              Tag focus sprints (e.g. #revision, #practice) to see how your study
              time is distributed.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {tagDistribution.map((item) => {
              const maxMins = tagDistribution[0]?.totalMinutes || 1;
              const pct = Math.max(6, Math.round((item.totalMinutes / maxMins) * 100));
              return (
                <div key={item.tag} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#F4F5FC]">#{item.tag}</span>
                    <span className="font-mono text-[#A6AEC0]">
                      {formatMinutesToHoursAndMinutes(item.totalMinutes)} ·{' '}
                      {item.sessionCount}x
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#8878F5] to-[#77A8FF]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassSurface>
    </div>
  );
};

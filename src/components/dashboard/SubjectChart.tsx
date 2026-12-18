import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Plus, Sparkles } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { formatMinutesToHoursAndMinutes } from '../../utils/studyStats';
import type { SubjectBreakdownItem } from '../../types/study';

interface SubjectChartProps {
  breakdown: SubjectBreakdownItem[];
  hasAnySessions: boolean;
  reducedMotion: boolean;
  onLogSession: () => void;
  onLoadSampleData: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: SubjectBreakdownItem }>;
}

const CustomChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="glass-floating rounded-2xl px-3.5 py-2.5 text-xs shadow-xl">
      <p className="font-semibold text-[#F4F5FA] text-[#F4F5FC]">{item.subject}</p>
      <div className="mt-1 space-y-0.5 text-[#A6AEC0]">
        <p>
          Time:{' '}
          <span className="font-mono font-medium text-[#F4F5FC]">
            {formatMinutesToHoursAndMinutes(item.totalMinutes)}
          </span>
        </p>
        <p>
          Sessions:{' '}
          <span className="font-mono text-[#F4F5FC]">{item.sessionCount}</span>
        </p>
        {item.avgConfidence !== null && (
          <p>
            Avg. confidence:{' '}
            <span className="font-mono text-[#77A8FF]">
              {item.avgConfidence.toFixed(1)} / 5
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export const SubjectChart: React.FC<SubjectChartProps> = ({
  breakdown,
  hasAnySessions,
  reducedMotion,
  onLogSession,
  onLoadSampleData,
}) => {
  const hasPlottedMinutes = breakdown.some((item) => item.totalMinutes > 0);

  return (
    <GlassSurface
      variant="panel"
      interactiveHighlight={!reducedMotion}
      className="p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
            Subject Breakdown
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
            Study Time by Subject
          </h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[#A6AEC0]">
          Hours logged
        </span>
      </div>

      {!hasAnySessions || !hasPlottedMinutes ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-10 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#8878F5]/30 bg-[#8878F5]/12 text-[#B4A9FF]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-medium text-[#F4F5FC]">
            No study sessions recorded yet
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#A6AEC0]">
            Log your first session to visualize subject-wise study time, or load clearly marked sample data to preview the chart.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <GlassButton variant="primary" size="sm" onClick={onLogSession}>
              <Plus className="h-3.5 w-3.5" />
              <span>Log First Session</span>
            </GlassButton>
            <GlassButton variant="secondary" size="sm" onClick={onLoadSampleData}>
              <Sparkles className="h-3.5 w-3.5 text-[#77A8FF]" />
              <span>Explore Demo Data</span>
            </GlassButton>
          </div>
        </div>
      ) : (
        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={breakdown}
              margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255, 255, 255, 0.08)"
                vertical={false}
              />
              <XAxis
                dataKey="subject"
                tick={{ fill: '#A6AEC0', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(255,255,255,0.12)' }}
                tickLine={false}
                interval={0}
                tickFormatter={(val: string) =>
                  val.length > 11 ? `${val.slice(0, 10)}…` : val
                }
              />
              <YAxis
                tick={{ fill: '#A6AEC0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                unit="h"
              />
              <Tooltip
                content={<CustomChartTooltip />}
                cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }}
              />
              <Bar
                dataKey="totalHours"
                radius={[8, 8, 4, 4]}
                maxBarSize={44}
                isAnimationActive={!reducedMotion}
              >
                {breakdown.map((entry, idx) => (
                  <Cell
                    key={entry.subject}
                    fill={idx % 2 === 0 ? '#8878F5' : '#77A8FF'}
                    fillOpacity={entry.totalMinutes > 0 ? 0.88 : 0.2}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </GlassSurface>
  );
};

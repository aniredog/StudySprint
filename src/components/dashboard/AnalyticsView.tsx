import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, BarChart3, Plus, TrendingUp } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { SubjectChart } from './SubjectChart';
import { LearningReportsCard } from './LearningReportsCard';
import { FocusHeatmap } from './FocusHeatmap';
import { WellbeingReportCard } from './WellbeingReportCard';
import { loadDistractionEvents, loadSchedule } from '../../services/storage';
import {
  diffDaysBetween,
  formatMinutesToHoursAndMinutes,
  getDailyTrend,
  getSubjectBreakdown,
  toLocalDateString,
} from '../../utils/studyStats';
import type { DailyTrendPoint, StudySession } from '../../types/study';

interface AnalyticsViewProps {
  sessions: StudySession[];
  trackedSubjects: string[];
  reducedMotion: boolean;
  onLogSession: () => void;
  onEnterDemo: () => void;
}

type RangeOption = '7d' | '14d' | '30d' | 'all';

const TrendTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: DailyTrendPoint }>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="glass-floating rounded-2xl px-3.5 py-2.5 text-xs shadow-xl">
      <p className="font-semibold text-[#F4F5FC]">{point.date}</p>
      <div className="mt-1 space-y-0.5 text-[#A6AEC0]">
        <p>
          Study time:{' '}
          <span className="font-mono text-[#F4F5FC]">
            {formatMinutesToHoursAndMinutes(point.totalMinutes)}
          </span>
        </p>
        <p>
          Sessions:{' '}
          <span className="font-mono text-[#F4F5FC]">{point.sessionCount}</span>
        </p>
        {point.avgConfidence !== null && (
          <p>
            Avg. confidence:{' '}
            <span className="font-mono text-[#77A8FF]">
              {point.avgConfidence.toFixed(1)} / 5
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  sessions,
  trackedSubjects,
  reducedMotion,
  onLogSession,
  onEnterDemo,
}) => {
  const [range, setRange] = useState<RangeOption>('7d');
  const [schedule] = useState(() => loadSchedule());
  const [distractions] = useState(() => loadDistractionEvents());

  const filteredSessions = useMemo(() => {
    if (range === 'all') return sessions;
    const daysLimit = range === '7d' ? 6 : range === '14d' ? 13 : 29;
    const todayStr = toLocalDateString();
    return sessions.filter((s) => {
      const diff = diffDaysBetween(s.date, todayStr);
      return diff >= 0 && diff <= daysLimit;
    });
  }, [sessions, range]);

  const breakdown = useMemo(
    () => getSubjectBreakdown(filteredSessions, trackedSubjects),
    [filteredSessions, trackedSubjects]
  );

  const trendDays = range === '7d' ? 7 : range === '14d' ? 14 : 30;
  const dailyTrend = useMemo(
    () => getDailyTrend(sessions, trendDays),
    [sessions, trendDays]
  );

  const confidencePoints = useMemo(
    () => dailyTrend.filter((d) => d.avgConfidence !== null),
    [dailyTrend]
  );

  const activeDaysCount = useMemo(
    () => dailyTrend.filter((d) => d.sessionCount > 0).length,
    [dailyTrend]
  );

  return (
    <div className="space-y-6">
      <GlassSurface variant="panel" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Study Analytics
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
              Trends, Distribution & Consistency
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Analytics date range">
            {(['7d', '14d', '30d', 'all'] as RangeOption[]).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setRange(opt)}
                className={`rounded-xl px-3 py-1.5 font-mono text-xs transition-colors ${
                  range === opt
                    ? 'glass-chip-active text-[#F4F5FC]'
                    : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
                }`}
              >
                {opt === 'all' ? 'All Time' : opt.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </GlassSurface>

      <SubjectChart
        breakdown={breakdown}
        hasAnySessions={filteredSessions.length > 0}
        reducedMotion={reducedMotion}
        onLogSession={onLogSession}
        onLoadSampleData={onEnterDemo}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GlassSurface
          variant="panel"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
                Daily Consistency ({activeDaysCount}/{trendDays} active days)
              </p>
              <h3 className="mt-1 font-display text-base font-semibold text-[#F4F5FC]">
                Daily Study Trend
              </h3>
            </div>
            <Activity className="h-5 w-5 text-[#8878F5]" />
          </div>

          {sessions.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-10 text-center">
              <BarChart3 className="h-6 w-6 text-[#8878F5]" />
              <p className="mt-2.5 text-sm font-medium text-[#F4F5FC]">
                No daily trend data yet
              </p>
              <p className="mt-1 text-xs text-[#A6AEC0]">
                Log study sessions to visualize your daily study rhythm.
              </p>
              <GlassButton
                variant="primary"
                size="sm"
                onClick={onLogSession}
                className="mt-4"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Log Session</span>
              </GlassButton>
            </div>
          ) : (
            <div className="mt-5 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailyTrend}
                  margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dailyHoursFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8878F5" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#8878F5" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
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
                    unit="h"
                  />
                  <Tooltip content={<TrendTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="totalHours"
                    stroke="#8878F5"
                    strokeWidth={2}
                    fill="url(#dailyHoursFill)"
                    isAnimationActive={!reducedMotion}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassSurface>

        <GlassSurface
          variant="panel"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
                Self-Assessed Mastery (1–5)
              </p>
              <h3 className="mt-1 font-display text-base font-semibold text-[#F4F5FC]">
                Confidence Trend
              </h3>
            </div>
            <TrendingUp className="h-5 w-5 text-[#77A8FF]" />
          </div>

          {confidencePoints.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-10 text-center">
              <TrendingUp className="h-6 w-6 text-[#77A8FF]" />
              <p className="mt-2.5 text-sm font-medium text-[#F4F5FC]">
                No confidence ratings recorded
              </p>
              <p className="mt-1 text-xs text-[#A6AEC0]">
                Rate your confidence (1–5) when logging sessions to track progress over time.
              </p>
            </div>
          ) : (
            <div className="mt-5 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={confidencePoints}
                  margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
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
                    domain={[1, 5]}
                    ticks={[1, 2, 3, 4, 5]}
                    tick={{ fill: '#A6AEC0', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<TrendTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="avgConfidence"
                    stroke="#77A8FF"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#77A8FF', strokeWidth: 0 }}
                    isAnimationActive={!reducedMotion}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassSurface>
      </div>

      <WellbeingReportCard
        sessions={sessions}
        schedule={schedule}
        distractions={distractions}
        reducedMotion={reducedMotion}
      />

      <FocusHeatmap sessions={sessions} reducedMotion={reducedMotion} />

      <LearningReportsCard
        sessions={sessions}
        subjects={trackedSubjects}
        reducedMotion={reducedMotion}
      />
    </div>
  );
};

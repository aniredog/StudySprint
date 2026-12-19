import { DEFAULT_PREFERENCES } from '../services/storage';
import type {
  DailyTrendPoint,
  DistractionEvent,
  HeatmapDay,
  PlannedVsActualPoint,
  ScheduleBlock,
  StudentPreferences,
  StudyAlert,
  StudySession,
  SubjectBreakdownItem,
  TagDistributionItem,
  WeakestSubjectInfo,
  WeeklyGoalProgress,
  WellbeingSummary,
} from '../types/study';

// Format using local calendar components so UTC offset doesn't shift the date
export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function diffDaysBetween(fromDateStr: string, toDateStr: string): number {
  const from = parseLocalDate(fromDateStr);
  const to = parseLocalDate(toDateStr);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

export function formatMinutesToHoursAndMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h 0m`;
  return `${hours}h ${mins}m`;
}

function formatMinutesToDecimalHours(totalMinutes: number): string {
  const hours = Math.max(0, totalMinutes) / 60;
  return Number.isInteger(hours) ? `${hours}` : hours.toFixed(1);
}

export function getTodayMinutes(
  sessions: StudySession[],
  referenceDate: Date = new Date()
): number {
  const todayStr = toLocalDateString(referenceDate);
  return sessions.reduce(
    (sum, s) => (s.date === todayStr ? sum + s.durationMinutes : sum),
    0
  );
}

export function getLast7DaysMinutes(
  sessions: StudySession[],
  referenceDate: Date = new Date()
): number {
  const todayStr = toLocalDateString(referenceDate);
  return sessions.reduce((sum, session) => {
    const daysAgo = diffDaysBetween(session.date, todayStr);
    if (daysAgo >= 0 && daysAgo <= 6) {
      return sum + session.durationMinutes;
    }
    return sum;
  }, 0);
}

export function getStudyStreak(
  sessions: StudySession[],
  referenceDate: Date = new Date()
): number {
  if (sessions.length === 0) return 0;

  const uniqueDates = new Set(sessions.map((s) => s.date));
  const todayStr = toLocalDateString(referenceDate);

  const cursor = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  if (!uniqueDates.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!uniqueDates.has(toLocalDateString(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (uniqueDates.has(toLocalDateString(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// Rolling 7-day window (today and the 6 preceding days)
export function getWeeklyGoalProgress(
  sessions: StudySession[],
  weeklyHoursGoal: number | null,
  referenceDate: Date = new Date()
): WeeklyGoalProgress {
  const completedMinutes = getLast7DaysMinutes(sessions, referenceDate);

  if (weeklyHoursGoal === null || weeklyHoursGoal <= 0) {
    return {
      targetHours: null,
      targetMinutes: 0,
      completedMinutes,
      remainingMinutes: 0,
      percentComplete: 0,
      isCompleted: false,
      isConfigured: false,
    };
  }

  const targetMinutes = weeklyHoursGoal * 60;
  const remainingMinutes = Math.max(0, targetMinutes - completedMinutes);
  const percentComplete = Math.min(
    100,
    Math.round((completedMinutes / targetMinutes) * 100)
  );

  return {
    targetHours: weeklyHoursGoal,
    targetMinutes,
    completedMinutes,
    remainingMinutes,
    percentComplete,
    isCompleted: completedMinutes >= targetMinutes,
    isConfigured: true,
  };
}

export function getSubjectBreakdown(
  sessions: StudySession[],
  trackedSubjects: string[]
): SubjectBreakdownItem[] {
  const map = new Map<
    string,
    { totalMinutes: number; sessionCount: number; confidenceSum: number }
  >();

  trackedSubjects.forEach((subject) => {
    map.set(subject, { totalMinutes: 0, sessionCount: 0, confidenceSum: 0 });
  });

  sessions.forEach((session) => {
    const existing = map.get(session.subject) ?? {
      totalMinutes: 0,
      sessionCount: 0,
      confidenceSum: 0,
    };
    existing.totalMinutes += session.durationMinutes;
    existing.sessionCount += 1;
    existing.confidenceSum += session.confidence;
    map.set(session.subject, existing);
  });

  return Array.from(map.entries())
    .map(([subject, stats]) => ({
      subject,
      totalMinutes: stats.totalMinutes,
      totalHours: Number((stats.totalMinutes / 60).toFixed(2)),
      sessionCount: stats.sessionCount,
      avgConfidence:
        stats.sessionCount > 0
          ? Number((stats.confidenceSum / stats.sessionCount).toFixed(2))
          : null,
    }))
    .sort((a, b) => b.totalMinutes - a.totalMinutes);
}

export function getDailyTrend(
  sessions: StudySession[],
  days = 7,
  referenceDate: Date = new Date()
): DailyTrendPoint[] {
  const points: DailyTrendPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - i
    );
    const dateStr = toLocalDateString(d);
    const daySessions = sessions.filter((s) => s.date === dateStr);
    const totalMinutes = daySessions.reduce(
      (sum, s) => sum + s.durationMinutes,
      0
    );
    const avgConfidence =
      daySessions.length > 0
        ? Number(
            (
              daySessions.reduce((sum, s) => sum + s.confidence, 0) /
              daySessions.length
            ).toFixed(2)
          )
        : null;

    const label = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    points.push({
      date: dateStr,
      label,
      totalMinutes,
      totalHours: Number((totalMinutes / 60).toFixed(2)),
      avgConfidence,
      sessionCount: daySessions.length,
    });
  }

  return points;
}

export function getWeakestSubject(
  sessions: StudySession[],
  trackedSubjects: string[]
): WeakestSubjectInfo | null {
  const breakdown = getSubjectBreakdown(sessions, trackedSubjects).filter(
    (item) => item.avgConfidence !== null && item.sessionCount > 0
  );

  if (breakdown.length === 0) return null;

  const sorted = [...breakdown].sort((a, b) => {
    const diff = (a.avgConfidence ?? 5) - (b.avgConfidence ?? 5);
    if (diff !== 0) return diff;
    return a.totalMinutes - b.totalMinutes;
  });

  const weakest = sorted[0];
  return {
    subject: weakest.subject,
    avgConfidence: weakest.avgConfidence ?? 0,
    sessionCount: weakest.sessionCount,
  };
}

export function generateSmartAlerts(
  sessions: StudySession[],
  trackedSubjects: string[],
  weeklyHoursGoal: number | null,
  referenceDate: Date = new Date()
): StudyAlert[] {
  const alerts: StudyAlert[] = [];

  if (sessions.length === 0) {
    alerts.push({
      id: 'first-session-guidance',
      type: 'guidance',
      severity: 'info',
      title: 'Getting Started',
      message:
        'Log your first study session to unlock subject analytics, confidence insights, and smart revision reminders.',
      timestamp: referenceDate.toISOString(),
    });

    if (weeklyHoursGoal === null) {
      alerts.push({
        id: 'configure-goal-guidance',
        type: 'guidance',
        severity: 'info',
        title: 'Weekly Target',
        message:
          'Your weekly study-hours goal is not configured yet. Set a target in Goals & Insights or Preferences.',
        timestamp: referenceDate.toISOString(),
      });
    }
    return alerts;
  }

  const todayStr = toLocalDateString(referenceDate);

  const latestBySubject = new Map<string, string>();
  sessions.forEach((session) => {
    const prev = latestBySubject.get(session.subject);
    if (!prev || session.date > prev) {
      latestBySubject.set(session.subject, session.date);
    }
  });

  const inactiveCandidates: { subject: string; daysAgo: number | null }[] = [];

  trackedSubjects.forEach((subject) => {
    const lastDate = latestBySubject.get(subject);
    if (!lastDate) {
      inactiveCandidates.push({ subject, daysAgo: null });
    } else {
      const daysAgo = diffDaysBetween(lastDate, todayStr);
      if (daysAgo >= 3) {
        inactiveCandidates.push({ subject, daysAgo });
      }
    }
  });

  inactiveCandidates.sort((a, b) => {
    if (a.daysAgo !== null && b.daysAgo !== null) return b.daysAgo - a.daysAgo;
    if (a.daysAgo !== null) return -1;
    if (b.daysAgo !== null) return 1;
    return 0;
  });

  if (inactiveCandidates.length > 0) {
    const top = inactiveCandidates[0];
    if (top.daysAgo !== null) {
      alerts.push({
        id: `inactive-${top.subject}`,
        type: 'inactive-subject',
        severity: 'warning',
        title: 'Inactive Subject',
        message: `You haven’t studied ${top.subject} for ${top.daysAgo} days. Time to revise it!`,
        timestamp: referenceDate.toISOString(),
      });
    } else {
      alerts.push({
        id: `unstarted-${top.subject}`,
        type: 'inactive-subject',
        severity: 'info',
        title: 'Subject Waiting',
        message: `You haven’t logged a ${top.subject} session yet. Time to start revising it!`,
        timestamp: referenceDate.toISOString(),
      });
    }
  } else if (trackedSubjects.length > 0) {
    alerts.push({
      id: 'all-subjects-active',
      type: 'inactive-subject',
      severity: 'success',
      title: 'Consistent Coverage',
      message: 'All of your tracked subjects have been studied within the last 3 days.',
      timestamp: referenceDate.toISOString(),
    });
  }

  const goal = getWeeklyGoalProgress(sessions, weeklyHoursGoal, referenceDate);
  if (goal.isConfigured && goal.targetHours !== null) {
    if (goal.isCompleted) {
      alerts.push({
        id: 'weekly-goal-complete',
        type: 'weekly-goal',
        severity: 'success',
        title: 'Weekly Goal Reached',
        message: `You’ve completed ${formatMinutesToHoursAndMinutes(goal.completedMinutes)} and reached your ${goal.targetHours}-hour weekly target.`,
        timestamp: referenceDate.toISOString(),
      });
    } else {
      const remainingHoursText = formatMinutesToDecimalHours(goal.remainingMinutes);
      const unit = remainingHoursText === '1' ? 'hour' : 'hours';
      alerts.push({
        id: 'weekly-goal-remaining',
        type: 'weekly-goal',
        severity: 'info',
        title: 'Weekly Goal',
        message: `You’re ${remainingHoursText} ${unit} short of this week’s target.`,
        timestamp: referenceDate.toISOString(),
      });
    }
  }

  return alerts;
}

export function generateStudyInsights(
  sessions: StudySession[],
  trackedSubjects: string[],
  weeklyHoursGoal: number | null,
  referenceDate: Date = new Date()
): string[] {
  if (sessions.length === 0) {
    return [
      'Start with one focused 25–45 minute session today to establish your baseline.',
      'Rate your confidence (1–5) after each session so StudySprint can pinpoint topics that need revision.',
    ];
  }

  const insights: string[] = [];
  const weakest = getWeakestSubject(sessions, trackedSubjects);
  if (weakest && weakest.avgConfidence <= 3.5) {
    insights.push(
      `Prioritize ${weakest.subject} next — it currently has your lowest average confidence (${weakest.avgConfidence.toFixed(1)}/5).`
    );
  }

  const goal = getWeeklyGoalProgress(sessions, weeklyHoursGoal, referenceDate);
  if (goal.isConfigured && !goal.isCompleted && goal.remainingMinutes > 0) {
    const dailySuggested = Math.max(15, Math.round(goal.remainingMinutes / 3));
    insights.push(
      `Logging ~${formatMinutesToHoursAndMinutes(dailySuggested)} per day over the next 3 days will keep you on pace for your ${goal.targetHours}h weekly goal.`
    );
  }

  const streak = getStudyStreak(sessions, referenceDate);
  if (streak >= 2) {
    insights.push(
      `You are on a ${streak}-day study streak. Keep your momentum going with a short review session today.`
    );
  }

  if (insights.length === 0) {
    insights.push(
      'Your study distribution and confidence scores look balanced. Maintain steady daily sessions.'
    );
  }

  return insights;
}

export function getConsistencyScore(
  sessions: StudySession[],
  referenceDate: Date = new Date()
): number {
  if (sessions.length === 0) return 0;
  const todayStr = toLocalDateString(referenceDate);
  const activeDays = new Set<string>();
  sessions.forEach((s) => {
    const diff = diffDaysBetween(s.date, todayStr);
    if (diff >= 0 && diff <= 13) activeDays.add(s.date);
  });
  return Math.min(100, Math.round((activeDays.size / 14) * 100));
}

export function getDashboardIntelligence(
  sessions: StudySession[],
  trackedSubjects: string[],
  weeklyHoursGoal: number | null,
  referenceDate: Date = new Date()
): string[] {
  if (sessions.length === 0) {
    return ['Log your first study session to unlock real-time Dashboard Intelligence.'];
  }
  const obs: string[] = [];
  const todayStr = toLocalDateString(referenceDate);

  const last7 = sessions.filter((s) => {
    const d = diffDaysBetween(s.date, todayStr);
    return d >= 0 && d <= 6;
  });
  const prev7 = sessions.filter((s) => {
    const d = diffDaysBetween(s.date, todayStr);
    return d >= 7 && d <= 13;
  });

  if (last7.length > 0 && prev7.length > 0) {
    const avgLast = last7.reduce((a, b) => a + b.durationMinutes, 0) / last7.length;
    const avgPrev = prev7.reduce((a, b) => a + b.durationMinutes, 0) / prev7.length;
    if (avgLast > avgPrev * 1.05) {
      obs.push(
        `Your average session duration increased to ${Math.round(avgLast)}m compared with ${Math.round(avgPrev)}m last week.`
      );
    } else if (avgLast < avgPrev * 0.95) {
      obs.push(
        `Your average session duration dipped to ${Math.round(avgLast)}m (down from ${Math.round(avgPrev)}m last week).`
      );
    }
  }

  const subjectDays = new Map<string, Set<string>>();
  last7.forEach((s) => {
    const set = subjectDays.get(s.subject) ?? new Set<string>();
    set.add(s.date);
    subjectDays.set(s.subject, set);
  });

  const sortedByDays = Array.from(subjectDays.entries()).sort(
    (a, b) => b[1].size - a[1].size
  );
  if (sortedByDays.length > 0) {
    obs.push(
      `You studied ${sortedByDays[0][0]} most consistently this week (${sortedByDays[0][1].size} active ${sortedByDays[0][1].size === 1 ? 'day' : 'days'}).`
    );
  }

  const untouched = trackedSubjects.find((sub) => !subjectDays.has(sub));
  if (untouched) {
    obs.push(`${untouched} has received no logged study time in the last 7 days.`);
  }

  const goal = getWeeklyGoalProgress(sessions, weeklyHoursGoal, referenceDate);
  if (goal.isConfigured && goal.targetHours !== null) {
    obs.push(
      `You have completed ${goal.percentComplete}% of your ${goal.targetHours}h weekly target.`
    );
  }

  return obs.slice(0, 4);
}

export function getGoalForecast(
  sessions: StudySession[],
  weeklyHoursGoal: number | null,
  referenceDate: Date = new Date()
): { label: string; detail: string; onTrack: boolean } | null {
  const goal = getWeeklyGoalProgress(sessions, weeklyHoursGoal, referenceDate);
  if (!goal.isConfigured || goal.targetHours === null) return null;
  if (goal.isCompleted) {
    return {
      label: 'Target Reached',
      detail: `You already exceeded your ${goal.targetHours}h target for this rolling 7-day window.`,
      onTrack: true,
    };
  }
  const dailyPaceMin = Math.round(goal.completedMinutes / 7);
  const projectedWeeklyHours = Number(((dailyPaceMin * 7) / 60).toFixed(1));
  const neededDailyMin = Math.ceil(goal.remainingMinutes / 3);
  return {
    label: dailyPaceMin * 7 >= goal.targetMinutes ? 'On Track' : 'Needs Pace Boost',
    detail: `At your recent pace (~${formatMinutesToHoursAndMinutes(dailyPaceMin)}/day, ${projectedWeeklyHours}h/wk), logging ~${formatMinutesToHoursAndMinutes(neededDailyMin)}/day over the next 3 days closes the remaining ${formatMinutesToHoursAndMinutes(goal.remainingMinutes)}.`,
    onTrack: dailyPaceMin * 7 >= goal.targetMinutes,
  };
}

export const DEMO_PREFERENCES: StudentPreferences = {
  ...DEFAULT_PREFERENCES,
  displayName: 'Demo Student',
  subjects: ['Mathematics', 'Computer Science', 'Physics'],
  weeklyHoursGoal: 15,
  onboardingCompleted: true,
  skipIntroOnReturn: false,
  updatedAt: '',
};

export function createSampleSessions(
  trackedSubjects: string[] = DEMO_PREFERENCES.subjects,
  referenceDate: Date = new Date()
): StudySession[] {
  const subjects =
    trackedSubjects.length >= 3
      ? trackedSubjects
      : ['Mathematics', 'Computer Science', 'Physics'];

  const shiftDate = (daysAgo: number) => {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - daysAgo
    );
    return toLocalDateString(d);
  };

  const now = new Date().toISOString();

  return [
    {
      id: 'demo-session-1',
      date: shiftDate(0),
      subject: subjects[0],
      durationMinutes: 90,
      confidence: 4,
      notes: 'Practice problem sets and timed review',
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-session-2',
      date: shiftDate(1),
      subject: subjects[1],
      durationMinutes: 120,
      confidence: 5,
      notes: 'Core concepts and implementation exercises',
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-session-3',
      date: shiftDate(4),
      subject: subjects[2],
      durationMinutes: 60,
      confidence: 2,
      notes: 'Reviewed challenging chapter notes',
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function doesBlockOccurOnDate(block: ScheduleBlock, dateStr: string): boolean {
  const rec = block.recurrence ?? 'weekly';
  if (rec === 'once') {
    return block.date === dateStr;
  }
  if (rec === 'daily') return true;
  const d = parseLocalDate(dateStr);
  const dow = d.getDay();
  if (rec === 'weekdays') return dow >= 1 && dow <= 5;
  return block.dayOfWeek === dow;
}

export function getPlannedVsActual(
  sessions: StudySession[],
  schedule: ScheduleBlock[],
  days = 7,
  referenceDate: Date = new Date()
): PlannedVsActualPoint[] {
  const result: PlannedVsActualPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - i
    );
    const dateStr = toLocalDateString(d);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const plannedMinutes = schedule.reduce(
      (sum, b) => (doesBlockOccurOnDate(b, dateStr) ? sum + b.durationMinutes : sum),
      0
    );
    const actualMinutes = sessions.reduce(
      (sum, s) => (s.date === dateStr ? sum + s.durationMinutes : sum),
      0
    );
    result.push({ date: dateStr, label, plannedMinutes, actualMinutes });
  }
  return result;
}

export function getTagDistribution(sessions: StudySession[]): TagDistributionItem[] {
  const map = new Map<string, { totalMinutes: number; sessionCount: number }>();
  for (const s of sessions) {
    const tags = s.tags && s.tags.length > 0 ? s.tags : ['untagged'];
    for (const rawTag of tags) {
      const tag = rawTag.trim().toLowerCase();
      if (!tag) continue;
      const prev = map.get(tag) ?? { totalMinutes: 0, sessionCount: 0 };
      map.set(tag, {
        totalMinutes: prev.totalMinutes + s.durationMinutes,
        sessionCount: prev.sessionCount + 1,
      });
    }
  }
  return Array.from(map.entries())
    .map(([tag, val]) => ({
      tag,
      totalMinutes: val.totalMinutes,
      sessionCount: val.sessionCount,
    }))
    .sort((a, b) => b.totalMinutes - a.totalMinutes);
}

export function getFocusHeatmapData(
  sessions: StudySession[],
  weeks = 16,
  referenceDate: Date = new Date()
): HeatmapDay[] {
  const totalsByDate = new Map<string, number>();
  for (const s of sessions) {
    totalsByDate.set(s.date, (totalsByDate.get(s.date) ?? 0) + s.durationMinutes);
  }
  const totalDays = weeks * 7;
  const days: HeatmapDay[] = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate() - i
    );
    const dateStr = toLocalDateString(d);
    const minutes = totalsByDate.get(dateStr) ?? 0;
    const level: HeatmapDay['level'] =
      minutes === 0
        ? 0
        : minutes < 30
          ? 1
          : minutes < 60
            ? 2
            : minutes < 120
              ? 3
              : 4;
    days.push({ date: dateStr, minutes, level });
  }
  return days;
}

export function getWellbeingSummary(
  sessions: StudySession[],
  distractions: DistractionEvent[],
  days = 7,
  referenceDate: Date = new Date()
): WellbeingSummary {
  const todayStr = toLocalDateString(referenceDate);
  const productiveMinutes = sessions.reduce((sum, s) => {
    const diff = diffDaysBetween(s.date, todayStr);
    return diff >= 0 && diff < days ? sum + s.durationMinutes : sum;
  }, 0);

  let distractedSeconds = 0;
  let shieldSavedCount = 0;
  let emergencyExitCount = 0;

  for (const ev of distractions) {
    const evDate = ev.timestamp.slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(evDate)) {
      const diff = diffDaysBetween(evDate, todayStr);
      if (diff < 0 || diff >= days) continue;
    }
    if (ev.source === 'focus-guard-accidental' || ev.source === 'app-usage') {
      distractedSeconds += ev.durationSeconds ?? 30;
    } else if (ev.source === 'shield-block') {
      shieldSavedCount += 1;
    } else if (ev.source === 'emergency-exit') {
      emergencyExitCount += 1;
      distractedSeconds += 120;
    }
  }

  const distractedMinutes = Math.round(distractedSeconds / 60);
  const totalTime = productiveMinutes + distractedMinutes;
  const focusRatio = totalTime > 0 ? productiveMinutes / totalTime : 1;
  const exitPenalty = Math.min(25, emergencyExitCount * 6);
  const rawScore =
    productiveMinutes === 0 && distractions.length === 0
      ? 100
      : Math.round(focusRatio * 100 - exitPenalty);

  return {
    productiveMinutes,
    distractedMinutes,
    shieldSavedCount,
    emergencyExitCount,
    focusQualityScore: Math.max(0, Math.min(100, rawScore)),
  };
}

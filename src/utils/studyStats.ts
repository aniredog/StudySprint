import type {
  StudyAlert,
  StudySession,
  SubjectBreakdownItem,
  WeakestSubjectInfo,
  WeeklyGoalProgress,
} from '../types/study';

/**
 * Formats a local Date into YYYY-MM-DD without UTC timezone drift.
 */
export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function diffDaysBetween(fromDateStr: string, toDateStr: string): number {
  const from = parseLocalDate(fromDateStr);
  const to = parseLocalDate(toDateStr);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((to.getTime() - from.getTime()) / msPerDay);
}

/**
 * Returns the Monday 00:00 local date string for the week containing `referenceDate`.
 */
export function getWeekStartDateString(referenceDate: Date = new Date()): string {
  const d = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const dayOfWeek = d.getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  d.setDate(d.getDate() + diffToMonday);
  return toLocalDateString(d);
}

export function getWeekEndDateString(referenceDate: Date = new Date()): string {
  const start = parseLocalDate(getWeekStartDateString(referenceDate));
  start.setDate(start.getDate() + 6);
  return toLocalDateString(start);
}

export function formatMinutesToHoursAndMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h 0m`;
  return `${hours}h ${mins}m`;
}

export function formatMinutesToDecimalHours(totalMinutes: number): string {
  const hours = Math.max(0, totalMinutes) / 60;
  return Number.isInteger(hours) ? `${hours}` : hours.toFixed(1);
}

/**
 * Total minutes studied in the rolling last 7 days (today and the 6 preceding days).
 */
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

/**
 * Weekly Goal progress for "this week" (the rolling last 7 days:
 * today and the 6 preceding days, per IAIB 2026 specification).
 */
export function getWeeklyGoalProgress(
  sessions: StudySession[],
  weeklyHoursGoal: number,
  referenceDate: Date = new Date()
): WeeklyGoalProgress {
  const completedMinutes = getLast7DaysMinutes(sessions, referenceDate);

  const targetMinutes = Math.max(1, weeklyHoursGoal) * 60;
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
  };
}

/**
 * Counts consecutive days (ending today or yesterday) with at least one logged session.
 */
export function getStudyStreakDays(
  sessions: StudySession[],
  referenceDate: Date = new Date()
): number {
  if (sessions.length === 0) return 0;

  const dateSet = new Set(sessions.map((s) => s.date));
  const todayStr = toLocalDateString(referenceDate);
  const yesterdayDate = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - 1
  );
  const yesterdayStr = toLocalDateString(yesterdayDate);

  const cursor = dateSet.has(todayStr)
    ? new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
    : dateSet.has(yesterdayStr)
      ? yesterdayDate
      : null;

  if (!cursor) return 0;

  let streak = 0;
  while (dateSet.has(toLocalDateString(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Subject-wise study breakdown across all recorded sessions (plus tracked subjects).
 */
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

/**
 * Identifies the subject with the lowest recorded average confidence rating.
 */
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

/**
 * Generates dynamic alerts from actual saved sessions & weekly goal.
 */
export function generateSmartAlerts(
  sessions: StudySession[],
  trackedSubjects: string[],
  weeklyHoursGoal: number,
  referenceDate: Date = new Date()
): StudyAlert[] {
  const alerts: StudyAlert[] = [];
  const todayStr = toLocalDateString(referenceDate);

  // Alert 1: Inactive Subject (>= 3 days since last session, or never studied)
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

  // Sort: subjects with a recorded date >= 3 days ago first (oldest first), then never-studied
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
      });
    } else {
      alerts.push({
        id: `unstarted-${top.subject}`,
        type: 'inactive-subject',
        severity: 'info',
        title: 'Subject Waiting',
        message: `You haven't logged a ${top.subject} session yet. Consider scheduling your first session.`,
      });
    }
  } else if (trackedSubjects.length > 0) {
    alerts.push({
      id: 'all-subjects-active',
      type: 'inactive-subject',
      severity: 'success',
      title: 'Consistent Coverage',
      message: 'All of your tracked subjects have been studied within the last 3 days.',
    });
  }

  // Alert 2: Weekly Goal remaining hours
  const goal = getWeeklyGoalProgress(sessions, weeklyHoursGoal, referenceDate);
  if (goal.isCompleted) {
    alerts.push({
      id: 'weekly-goal-complete',
      type: 'weekly-goal',
      severity: 'success',
      title: 'Weekly Goal Reached',
      message: `You've completed ${formatMinutesToHoursAndMinutes(goal.completedMinutes)} and reached your ${goal.targetHours}-hour weekly goal.`,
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
    });
  }

  return alerts;
}

/**
 * Generates explicit sample sessions (clearly marked with isSample: true)
 * only when the student opts to explore with demo data.
 */
export function createSampleSessions(
  trackedSubjects: string[],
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
      id: `sample-${Date.now()}-1`,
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
      id: `sample-${Date.now()}-2`,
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
      id: `sample-${Date.now()}-3`,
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

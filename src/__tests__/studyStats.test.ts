import { describe, expect, it, beforeEach } from 'vitest';
import {
  diffDaysBetween,
  formatMinutesToHoursAndMinutes,
  generateSmartAlerts,
  generateStudyInsights,
  getDailyTrend,
  getLast7DaysMinutes,
  getStudyStreak,
  getSubjectBreakdown,
  getTodayMinutes,
  getWeakestSubject,
  getWeeklyGoalProgress,
  toLocalDateString,
} from '../utils/studyStats';
import {
  DEFAULT_PREFERENCES,
  clearPreferencesStorage,
  clearSessionsStorage,
  loadPreferences,
  loadSessions,
  persistPreferences,
  persistSessions,
} from '../services/storage';
import type { StudySession } from '../types/study';

function makeSession(overrides: Partial<StudySession>): StudySession {
  return {
    id: overrides.id ?? 's-1',
    date: overrides.date ?? '2026-12-18',
    subject: overrides.subject ?? 'Mathematics',
    durationMinutes: overrides.durationMinutes ?? 60,
    confidence: overrides.confidence ?? 4,
    notes: overrides.notes,
    isSample: overrides.isSample ?? false,
    createdAt: overrides.createdAt ?? '2026-12-18T10:00:00.000Z',
    updatedAt: overrides.updatedAt ?? '2026-12-18T10:00:00.000Z',
  };
}

describe('studyStats calculations', () => {
  const refDate = new Date(2026, 11, 18); // Friday Dec 18, 2026

  it('formats minutes to hours and minutes', () => {
    expect(formatMinutesToHoursAndMinutes(0)).toBe('0m');
    expect(formatMinutesToHoursAndMinutes(45)).toBe('45m');
    expect(formatMinutesToHoursAndMinutes(60)).toBe('1h 0m');
    expect(formatMinutesToHoursAndMinutes(155)).toBe('2h 35m');
  });

  it('computes local date strings and date differences accurately', () => {
    expect(toLocalDateString(refDate)).toBe('2026-12-18');
    expect(diffDaysBetween('2026-12-15', '2026-12-18')).toBe(3);
  });

  it('calculates today minutes and consecutive study streak', () => {
    const sessions = [
      makeSession({ id: '1', date: '2026-12-18', durationMinutes: 45 }),
      makeSession({ id: '2', date: '2026-12-17', durationMinutes: 60 }),
      makeSession({ id: '3', date: '2026-12-16', durationMinutes: 30 }),
    ];
    expect(getTodayMinutes(sessions, refDate)).toBe(45);
    expect(getStudyStreak(sessions, refDate)).toBe(3);
    expect(getDailyTrend(sessions, 7, refDate)).toHaveLength(7);
  });

  it('returns guidance alerts instead of inactivity warnings when sessions are empty', () => {
    const alerts = generateSmartAlerts([], ['Mathematics'], null, refDate);
    expect(alerts.some((a) => a.type === 'guidance')).toBe(true);
    expect(alerts.some((a) => a.type === 'inactive-subject')).toBe(false);
    expect(generateStudyInsights([], ['Mathematics'], null, refDate).length).toBeGreaterThan(0);
  });

  it('calculates rolling last 7 days minutes including today and 6 days prior', () => {
    const sessions = [
      makeSession({ id: '1', date: '2026-12-18', durationMinutes: 60 }), // today (0 days ago)
      makeSession({ id: '2', date: '2026-12-12', durationMinutes: 90 }), // 6 days ago (included)
      makeSession({ id: '3', date: '2026-12-11', durationMinutes: 120 }), // 7 days ago (excluded)
    ];

    expect(getLast7DaysMinutes(sessions, refDate)).toBe(150);
  });

  it('calculates weekly goal progress for rolling 7-day window (today and 6 days prior)', () => {
    const sessions = [
      makeSession({ id: '1', date: '2026-12-12', durationMinutes: 180 }), // 6 days ago (included)
      makeSession({ id: '2', date: '2026-12-18', durationMinutes: 120 }), // today (included)
      makeSession({ id: '3', date: '2026-12-11', durationMinutes: 300 }), // 7 days ago (excluded)
    ];

    const progress = getWeeklyGoalProgress(sessions, 10, refDate);
    expect(progress.completedMinutes).toBe(300);
    expect(progress.remainingMinutes).toBe(300);
    expect(progress.percentComplete).toBe(50);
    expect(progress.isCompleted).toBe(false);
  });

  it('identifies weakest subject based on recorded confidence ratings', () => {
    const sessions = [
      makeSession({ id: '1', subject: 'Mathematics', confidence: 5 }),
      makeSession({ id: '2', subject: 'Physics', confidence: 2 }),
      makeSession({ id: '3', subject: 'Physics', confidence: 3 }),
    ];

    const weakest = getWeakestSubject(sessions, [
      'Mathematics',
      'Physics',
      'Biology',
    ]);
    expect(weakest).toEqual({
      subject: 'Physics',
      avgConfidence: 2.5,
      sessionCount: 2,
    });
  });

  it('returns null for weakest subject when no sessions exist', () => {
    expect(getWeakestSubject([], ['Mathematics'])).toBeNull();
  });

  it('triggers 3-day inactivity alert and weekly goal remaining alert', () => {
    const sessions = [
      makeSession({
        id: '1',
        date: '2026-12-18',
        subject: 'Mathematics',
        durationMinutes: 90,
      }),
      makeSession({
        id: '2',
        date: '2026-12-14',
        subject: 'Physics',
        durationMinutes: 60,
      }), // 4 days ago
    ];

    const alerts = generateSmartAlerts(
      sessions,
      ['Mathematics', 'Physics'],
      10,
      refDate
    );

    expect(alerts).toHaveLength(2);
    expect(alerts[0].type).toBe('inactive-subject');
    expect(alerts[0].message).toContain('Physics');
    expect(alerts[0].message).toContain('4 days');

    expect(alerts[1].type).toBe('weekly-goal');
    expect(alerts[1].message).toContain('7.5 hours short');
  });

  it('orders subject breakdown by total minutes descending', () => {
    const sessions = [
      makeSession({ id: '1', subject: 'Physics', durationMinutes: 45 }),
      makeSession({ id: '2', subject: 'Mathematics', durationMinutes: 120 }),
    ];
    const breakdown = getSubjectBreakdown(sessions, ['Mathematics', 'Physics', 'History']);
    expect(breakdown.map((b) => b.subject)).toEqual(['Mathematics', 'Physics', 'History']);
  });
});

describe('storage persistence and resilience', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => store.set(k, v),
          removeItem: (k: string) => store.delete(k),
        },
      },
      configurable: true,
    });
    clearPreferencesStorage();
    clearSessionsStorage();
  });

  it('safely handles corrupted localStorage JSON', () => {
    window.localStorage.setItem('studysprint.preferences.v1', '{bad-json');
    window.localStorage.setItem('studysprint.sessions.v1', 'not-an-array');

    expect(loadPreferences().onboardingCompleted).toBe(false);
    expect(loadSessions()).toEqual([]);
  });

  it('persists and loads sessions sorted newest-first', () => {
    const sOld = makeSession({ id: 'old', date: '2026-12-10' });
    const sNew = makeSession({ id: 'new', date: '2026-12-18' });

    persistSessions([sOld, sNew]);
    const loaded = loadSessions();
    expect(loaded.map((s) => s.id)).toEqual(['new', 'old']);

    persistPreferences({
      ...DEFAULT_PREFERENCES,
      displayName: 'Alex',
      subjects: ['Physics'],
      weeklyHoursGoal: 12,
      onboardingCompleted: true,
      skipIntroOnReturn: true,
      updatedAt: '2026-12-18T10:00:00.000Z',
    });
    const prefs = loadPreferences();
    expect(prefs.displayName).toBe('Alex');
    expect(prefs.skipIntroOnReturn).toBe(true);
  });
});

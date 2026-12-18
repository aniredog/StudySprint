import type { ConfidenceRating, StudentPreferences, StudySession } from '../types/study';

const PREFERENCES_KEY = 'studysprint.preferences.v1';
const SESSIONS_KEY = 'studysprint.sessions.v1';
const INTRO_PREF_KEY = 'studysprint.intro.v1';

export const DEFAULT_PREFERENCES: StudentPreferences = {
  displayName: '',
  subjects: [],
  weeklyHoursGoal: 15,
  onboardingCompleted: false,
  skipIntroOnReturn: false,
  updatedAt: '',
};

function isValidDateString(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

function isValidConfidence(value: unknown): value is ConfidenceRating {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

export function loadPreferences(): StudentPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;

  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return DEFAULT_PREFERENCES;

    const parsed = JSON.parse(raw) as Partial<StudentPreferences>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_PREFERENCES;

    const subjects = Array.isArray(parsed.subjects)
      ? parsed.subjects
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((s) => s.trim())
      : [];

    const weeklyHoursGoal =
      typeof parsed.weeklyHoursGoal === 'number' &&
      Number.isFinite(parsed.weeklyHoursGoal) &&
      parsed.weeklyHoursGoal >= 1 &&
      parsed.weeklyHoursGoal <= 80
        ? Math.round(parsed.weeklyHoursGoal)
        : DEFAULT_PREFERENCES.weeklyHoursGoal;

    let skipIntroOnReturn = Boolean(parsed.skipIntroOnReturn);
    const introRaw = window.localStorage.getItem(INTRO_PREF_KEY);
    if (introRaw === 'skip') skipIntroOnReturn = true;
    if (introRaw === 'always') skipIntroOnReturn = false;

    return {
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName.trim() : '',
      subjects: Array.from(new Set(subjects)),
      weeklyHoursGoal,
      onboardingCompleted: Boolean(parsed.onboardingCompleted) && subjects.length > 0,
      skipIntroOnReturn,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function persistPreferences(prefs: StudentPreferences): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
    window.localStorage.setItem(INTRO_PREF_KEY, prefs.skipIntroOnReturn ? 'skip' : 'always');
    return true;
  } catch {
    return false;
  }
}

export function clearPreferencesStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PREFERENCES_KEY);
    window.localStorage.removeItem(INTRO_PREF_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSessions(): StudySession[] {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item): item is StudySession => {
        if (!item || typeof item !== 'object') return false;
        const candidate = item as Partial<StudySession>;
        return (
          typeof candidate.id === 'string' &&
          candidate.id.length > 0 &&
          isValidDateString(candidate.date) &&
          typeof candidate.subject === 'string' &&
          candidate.subject.trim().length > 0 &&
          typeof candidate.durationMinutes === 'number' &&
          Number.isFinite(candidate.durationMinutes) &&
          candidate.durationMinutes > 0 &&
          isValidConfidence(candidate.confidence)
        );
      })
      .map((item) => ({
        ...item,
        subject: item.subject.trim(),
        durationMinutes: Math.round(item.durationMinutes),
        notes: typeof item.notes === 'string' ? item.notes.trim() : undefined,
        isSample: Boolean(item.isSample),
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
        updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
      }))
      .sort(sortSessionsNewestFirst);
  } catch {
    return [];
  }
}

export function persistSessions(sessions: StudySession[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    return true;
  } catch {
    return false;
  }
}

export function clearSessionsStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSIONS_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function sortSessionsNewestFirst(a: StudySession, b: StudySession): number {
  if (a.date !== b.date) {
    return b.date.localeCompare(a.date);
  }
  return b.createdAt.localeCompare(a.createdAt);
}

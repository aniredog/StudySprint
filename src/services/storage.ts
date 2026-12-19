import type {
  ConfidenceRating,
  DashboardLayoutConfig,
  DashboardPreset,
  ExamItem,
  ScheduleBlock,
  SnapLayoutMode,
  StudentPreferences,
  StudyResource,
  StudySession,
  StudyTask,
  StudyTopic,
  TimerPersistedState,
  WidgetConfig,
} from '../types/study';

const PREFERENCES_KEY = 'studysprint.preferences.v1';
const SESSIONS_KEY = 'studysprint.sessions.v1';
const INTRO_PREF_KEY = 'studysprint.intro.v1';
const LAYOUT_KEY = 'studysprint.layout.v2';
const RESOURCES_KEY = 'studysprint.resources.v2';
const TIMER_KEY = 'studysprint.timer.v2';
const TASKS_KEY = 'studysprint.tasks.v2';
const TOPICS_KEY = 'studysprint.topics.v3';
const EXAMS_KEY = 'studysprint.exams.v3';
const SCHEDULE_KEY = 'studysprint.schedule.v3';

export const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'overview', label: 'Study Overview & Alerts', visible: true, span: 2 },
  { id: 'today', label: "Today's Progress", visible: true, span: 1 },
  { id: 'weekly-goal', label: 'Weekly Goal', visible: true, span: 1 },
  { id: 'streak', label: 'Study Streak', visible: true, span: 1 },
  { id: 'focus-timer', label: 'Focus Timer Quick Launch', visible: true, span: 1 },
  { id: 'subject-breakdown', label: 'Subject Breakdown', visible: true, span: 2 },
  { id: 'recent-sessions', label: 'Recent Sessions', visible: true, span: 2 },
  { id: 'motivation', label: 'Motivation & Milestones', visible: true, span: 1 },
  { id: 'insights', label: 'Smart Insights', visible: true, span: 1 },
  { id: 'resources', label: 'Pinned Study Resources', visible: true, span: 2 },
];

export function getSnapLayout(snapMode: SnapLayoutMode): DashboardLayoutConfig {
  const base = DEFAULT_WIDGETS.map((w) => ({ ...w }));
  if (snapMode === 'bento-3') {
    return {
      preset: 'balanced',
      snapMode,
      widgets: base.map((w) => ({
        ...w,
        span: ['overview', 'subject-breakdown', 'recent-sessions', 'resources'].includes(w.id)
          ? 3
          : 1,
      })),
    };
  }
  if (snapMode === 'split') {
    return {
      preset: 'balanced',
      snapMode,
      widgets: base.map((w) => ({
        ...w,
        span: ['overview', 'subject-breakdown', 'recent-sessions'].includes(w.id) ? 2 : 1,
      })),
    };
  }
  if (snapMode === 'stack') {
    return {
      preset: 'balanced',
      snapMode,
      widgets: base.map((w) => ({ ...w, span: 3 })),
    };
  }
  return { preset: 'balanced', snapMode: 'pro-2', widgets: base };
}
export function getPresetLayout(preset: DashboardPreset): DashboardLayoutConfig {
  if (preset === 'focus') {
    return {
      preset,
      widgets: DEFAULT_WIDGETS.map((w) => ({
        ...w,
        visible: ['today', 'weekly-goal', 'focus-timer', 'streak', 'motivation', 'recent-sessions'].includes(w.id),
      })),
    };
  }
  if (preset === 'analytics') {
    return {
      preset,
      widgets: DEFAULT_WIDGETS.map((w) => ({
        ...w,
        visible: ['overview', 'weekly-goal', 'subject-breakdown', 'insights', 'recent-sessions'].includes(w.id),
      })),
    };
  }
  return { preset: 'balanced', widgets: DEFAULT_WIDGETS.map((w) => ({ ...w })) };
}

export const DEFAULT_PREFERENCES: StudentPreferences = {
  displayName: '',
  avatarId: 'prism-violet',
  customAvatarDataUrl: undefined,
  subjects: [],
  weeklyHoursGoal: null,
  subjectGoals: {},
  onboardingCompleted: false,
  skipIntroOnReturn: false,
  theme: 'midnight-space',
  effects: {
    bgIntensity: 0.85,
    cloudMovement: true,
    parallaxIntensity: 1,
    glassTransparency: 1,
    blurIntensity: 24,
    animationIntensity: 'full',
  },
  accessibility: {
    highContrast: false,
    textScale: 'md',
  },
  notificationPrefs: {
    position: 'bottom-right',
    inactivityEnabled: true,
    goalEnabled: true,
    soundEnabled: true,
    snoozedIds: {},
    dismissedIds: [],
  },
  updatedAt: '',
};

function isValidDateString(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function isValidConfidence(value: unknown): value is ConfidenceRating {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5;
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
        : null;

    let skipIntroOnReturn = Boolean(parsed.skipIntroOnReturn);
    const introRaw = window.localStorage.getItem(INTRO_PREF_KEY);
    if (introRaw === 'skip') skipIntroOnReturn = true;
    if (introRaw === 'always') skipIntroOnReturn = false;

    return {
      ...DEFAULT_PREFERENCES,
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName.trim() : '',
      avatarId: typeof parsed.avatarId === 'string' ? parsed.avatarId : DEFAULT_PREFERENCES.avatarId,
      customAvatarDataUrl:
        typeof parsed.customAvatarDataUrl === 'string' ? parsed.customAvatarDataUrl : undefined,
      subjects: Array.from(new Set(subjects)),
      weeklyHoursGoal,
      subjectGoals:
        parsed.subjectGoals && typeof parsed.subjectGoals === 'object'
          ? parsed.subjectGoals
          : {},
      onboardingCompleted: Boolean(parsed.onboardingCompleted) && subjects.length > 0,
      skipIntroOnReturn,
      theme: parsed.theme ?? DEFAULT_PREFERENCES.theme,
      effects: { ...DEFAULT_PREFERENCES.effects, ...(parsed.effects ?? {}) },
      accessibility: {
        ...DEFAULT_PREFERENCES.accessibility,
        ...(parsed.accessibility ?? {}),
      },
      notificationPrefs: {
        ...DEFAULT_PREFERENCES.notificationPrefs,
        ...(parsed.notificationPrefs ?? {}),
      },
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
    window.localStorage.removeItem(LAYOUT_KEY);
    window.localStorage.removeItem(RESOURCES_KEY);
    window.localStorage.removeItem(TIMER_KEY);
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
        attachments: Array.isArray(item.attachments) ? item.attachments : undefined,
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
  if (a.date !== b.date) return b.date.localeCompare(a.date);
  return b.createdAt.localeCompare(a.createdAt);
}

export function loadDashboardLayout(): DashboardLayoutConfig {
  if (typeof window === 'undefined') return getPresetLayout('balanced');
  try {
    const raw = window.localStorage.getItem(LAYOUT_KEY);
    if (!raw) return getPresetLayout('balanced');
    const parsed = JSON.parse(raw) as Partial<DashboardLayoutConfig>;
    if (!parsed || !Array.isArray(parsed.widgets)) return getPresetLayout('balanced');

    const knownIds = new Set(DEFAULT_WIDGETS.map((w) => w.id));
    const merged = parsed.widgets.filter((w) => knownIds.has(w.id));
    DEFAULT_WIDGETS.forEach((def) => {
      if (!merged.some((w) => w.id === def.id)) merged.push({ ...def });
    });

    return {
      preset: parsed.preset ?? 'balanced',
      widgets: merged,
    };
  } catch {
    return getPresetLayout('balanced');
  }
}

export function persistDashboardLayout(layout: DashboardLayoutConfig): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
    return true;
  } catch {
    return false;
  }
}

export function loadResources(): StudyResource[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RESOURCES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistResources(resources: StudyResource[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(RESOURCES_KEY, JSON.stringify(resources));
    return true;
  } catch {
    return false;
  }
}

export function loadTimerState(): TimerPersistedState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(TIMER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TimerPersistedState;
  } catch {
    return null;
  }
}

export function persistTimerState(state: TimerPersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TIMER_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function loadTasks(): StudyTask[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TASKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistTasks(tasks: StudyTask[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

export function loadTopics(): StudyTopic[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(TOPICS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistTopics(topics: StudyTopic[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(TOPICS_KEY, JSON.stringify(topics));
    return true;
  } catch {
    return false;
  }
}

export function loadExams(): ExamItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(EXAMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistExams(exams: ExamItem[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(EXAMS_KEY, JSON.stringify(exams));
    return true;
  } catch {
    return false;
  }
}

export function loadSchedule(): ScheduleBlock[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SCHEDULE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSchedule(blocks: ScheduleBlock[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(SCHEDULE_KEY, JSON.stringify(blocks));
    return true;
  } catch {
    return false;
  }
}

export interface StudySprintBackup {
  version: 3;
  exportedAt: string;
  preferences: StudentPreferences;
  sessions: StudySession[];
  tasks: StudyTask[];
  topics: StudyTopic[];
  exams: ExamItem[];
  schedule: ScheduleBlock[];
  resources: StudyResource[];
  layout: DashboardLayoutConfig;
}

export function exportAllStudyData(): StudySprintBackup {
  return {
    version: 3,
    exportedAt: new Date().toISOString(),
    preferences: loadPreferences(),
    sessions: loadSessions(),
    tasks: loadTasks(),
    topics: loadTopics(),
    exams: loadExams(),
    schedule: loadSchedule(),
    resources: loadResources(),
    layout: loadDashboardLayout(),
  };
}

export function importAllStudyData(rawJson: string): { ok: boolean; error?: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<StudySprintBackup>;
    if (!parsed || typeof parsed !== 'object' || !parsed.preferences || !Array.isArray(parsed.sessions)) {
      return { ok: false, error: 'Invalid StudySprint backup file.' };
    }
    persistPreferences(parsed.preferences);
    persistSessions(parsed.sessions);
    if (Array.isArray(parsed.tasks)) persistTasks(parsed.tasks);
    if (Array.isArray(parsed.topics)) persistTopics(parsed.topics);
    if (Array.isArray(parsed.exams)) persistExams(parsed.exams);
    if (Array.isArray(parsed.schedule)) persistSchedule(parsed.schedule);
    if (Array.isArray(parsed.resources)) persistResources(parsed.resources);
    if (parsed.layout) persistDashboardLayout(parsed.layout);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not parse JSON backup file.' };
  }
}

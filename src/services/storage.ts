import type {
  AudioMixState,
  AudioPreset,
  ConfidenceRating,
  DashboardLayoutConfig,
  DashboardPreset,
  DistractionEvent,
  ExamItem,
  ScheduleBlock,
  ShieldPolicy,
  SnapLayoutMode,
  StudentPreferences,
  StudyResource,
  StudySession,
  StudyTask,
  StudyTopic,
  TimerPersistedState,
  WidgetConfig,
  YouTubeAllowlistItem,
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
const AUDIO_MIX_KEY = 'studysprint.audiomix.v1';
const AUDIO_PRESETS_KEY = 'studysprint.audiopresets.v1';
const DISTRACTIONS_KEY = 'studysprint.distractions.v1';
const DEVICE_ID_KEY = 'studysprint.deviceId.v1';
const SHIELD_POLICY_KEY = 'studysprint.shield.v1';
const YT_ALLOWLIST_KEY = 'studysprint.ytallowlist.v1';

const DEFAULT_WIDGETS: WidgetConfig[] = [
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
    [
      PREFERENCES_KEY,
      INTRO_PREF_KEY,
      LAYOUT_KEY,
      RESOURCES_KEY,
      TIMER_KEY,
      TASKS_KEY,
      TOPICS_KEY,
      EXAMS_KEY,
      SCHEDULE_KEY,
    ].forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // storage may be disabled in private mode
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
    // storage may be disabled in private mode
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

function loadArray<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveJson(key: string, value: unknown): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadResources(): StudyResource[] {
  return loadArray<StudyResource>(RESOURCES_KEY);
}

export function persistResources(resources: StudyResource[]): boolean {
  return saveJson(RESOURCES_KEY, resources);
}

export function loadTimerState(): TimerPersistedState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(TIMER_KEY);
    return raw ? (JSON.parse(raw) as TimerPersistedState) : null;
  } catch {
    return null;
  }
}

export function persistTimerState(state: TimerPersistedState): void {
  saveJson(TIMER_KEY, state);
}

export function loadTasks(): StudyTask[] {
  return loadArray<StudyTask>(TASKS_KEY);
}

export function persistTasks(tasks: StudyTask[]): boolean {
  return saveJson(TASKS_KEY, tasks);
}

export function loadTopics(): StudyTopic[] {
  return loadArray<StudyTopic>(TOPICS_KEY);
}

export function persistTopics(topics: StudyTopic[]): boolean {
  return saveJson(TOPICS_KEY, topics);
}

export function loadExams(): ExamItem[] {
  return loadArray<ExamItem>(EXAMS_KEY);
}

export function persistExams(exams: ExamItem[]): boolean {
  return saveJson(EXAMS_KEY, exams);
}

export function loadSchedule(): ScheduleBlock[] {
  return loadArray<ScheduleBlock>(SCHEDULE_KEY);
}

export function persistSchedule(blocks: ScheduleBlock[]): boolean {
  return saveJson(SCHEDULE_KEY, blocks);
}

export const DEFAULT_AUDIO_MIX: AudioMixState = {
  masterVolume: 0.65,
  channels: {
    lofi: { enabled: false, volume: 0.55 },
    space: { enabled: false, volume: 0.5 },
    rain: { enabled: false, volume: 0.5 },
    library: { enabled: false, volume: 0.45 },
    forest: { enabled: false, volume: 0.45 },
    'white-noise': { enabled: false, volume: 0.35 },
    'brown-noise': { enabled: false, volume: 0.4 },
  },
  binauralPreset: 'off',
  binauralVolume: 0.35,
  autoDuckOnBreak: true,
};

export function loadAudioMix(): AudioMixState {
  if (typeof window === 'undefined') return DEFAULT_AUDIO_MIX;
  try {
    const raw = window.localStorage.getItem(AUDIO_MIX_KEY);
    if (!raw) return DEFAULT_AUDIO_MIX;
    const parsed = JSON.parse(raw) as Partial<AudioMixState>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_AUDIO_MIX;
    return {
      masterVolume:
        typeof parsed.masterVolume === 'number'
          ? Math.min(1, Math.max(0, parsed.masterVolume))
          : DEFAULT_AUDIO_MIX.masterVolume,
      channels: {
        ...DEFAULT_AUDIO_MIX.channels,
        ...(parsed.channels ?? {}),
      },
      binauralPreset: parsed.binauralPreset ?? DEFAULT_AUDIO_MIX.binauralPreset,
      binauralVolume:
        typeof parsed.binauralVolume === 'number'
          ? Math.min(1, Math.max(0, parsed.binauralVolume))
          : DEFAULT_AUDIO_MIX.binauralVolume,
      autoDuckOnBreak: parsed.autoDuckOnBreak ?? DEFAULT_AUDIO_MIX.autoDuckOnBreak,
    };
  } catch {
    return DEFAULT_AUDIO_MIX;
  }
}

export function persistAudioMix(mix: AudioMixState): boolean {
  return saveJson(AUDIO_MIX_KEY, mix);
}

export function loadAudioPresets(): AudioPreset[] {
  return loadArray<AudioPreset>(AUDIO_PRESETS_KEY);
}

export function persistAudioPresets(presets: AudioPreset[]): boolean {
  return saveJson(AUDIO_PRESETS_KEY, presets);
}

export function loadDistractionEvents(): DistractionEvent[] {
  return loadArray<DistractionEvent>(DISTRACTIONS_KEY);
}

export function persistDistractionEvents(events: DistractionEvent[]): boolean {
  return saveJson(DISTRACTIONS_KEY, events);
}

export function appendDistractionEvent(
  event: Omit<DistractionEvent, 'id' | 'timestamp'>
): DistractionEvent {
  const created: DistractionEvent = {
    ...event,
    id: `dist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  const existing = loadDistractionEvents();
  const next = [created, ...existing].slice(0, 500);
  persistDistractionEvents(next);
  return created;
}

export const DEFAULT_SHIELD_POLICY: ShieldPolicy = {
  enabledDuringFocus: true,
  strictMode: false,
  studyOnlyMode: false,
  blockedDomains: ['tiktok.com', 'instagram.com', 'reddit.com', 'x.com'],
  allowlistedDomains: [
    'wikipedia.org',
    'khanacademy.org',
    'arxiv.org',
    'scholar.google.com',
    'github.com',
  ],
  blockedCategories: ['short-video', 'gaming'],
  shortFormBlocks: {
    youtubeShorts: true,
    instagramReels: true,
    snapchatSpotlight: true,
    facebookReels: true,
  },
  appLimits: [
    { id: 'app-ig', appName: 'Instagram', dailyLimitMinutes: 20, blockDuringFocus: true },
    { id: 'app-tt', appName: 'TikTok', dailyLimitMinutes: 15, blockDuringFocus: true },
    { id: 'app-dc', appName: 'Discord', dailyLimitMinutes: 45, blockDuringFocus: false },
  ],
  schedules: [],
};

export function loadShieldPolicy(): ShieldPolicy {
  if (typeof window === 'undefined') return DEFAULT_SHIELD_POLICY;
  try {
    const raw = window.localStorage.getItem(SHIELD_POLICY_KEY);
    if (!raw) return DEFAULT_SHIELD_POLICY;
    const parsed = JSON.parse(raw) as Partial<ShieldPolicy>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SHIELD_POLICY;
    return {
      ...DEFAULT_SHIELD_POLICY,
      ...parsed,
      shortFormBlocks: {
        ...DEFAULT_SHIELD_POLICY.shortFormBlocks,
        ...(parsed.shortFormBlocks ?? {}),
      },
      blockedDomains: Array.isArray(parsed.blockedDomains)
        ? parsed.blockedDomains
        : DEFAULT_SHIELD_POLICY.blockedDomains,
      allowlistedDomains: Array.isArray(parsed.allowlistedDomains)
        ? parsed.allowlistedDomains
        : DEFAULT_SHIELD_POLICY.allowlistedDomains,
      blockedCategories: Array.isArray(parsed.blockedCategories)
        ? parsed.blockedCategories
        : DEFAULT_SHIELD_POLICY.blockedCategories,
      appLimits: Array.isArray(parsed.appLimits)
        ? parsed.appLimits
        : DEFAULT_SHIELD_POLICY.appLimits,
      schedules: Array.isArray(parsed.schedules)
        ? parsed.schedules
        : DEFAULT_SHIELD_POLICY.schedules,
    };
  } catch {
    return DEFAULT_SHIELD_POLICY;
  }
}

export function persistShieldPolicy(policy: ShieldPolicy): boolean {
  return saveJson(SHIELD_POLICY_KEY, {
    ...policy,
    updatedAt: new Date().toISOString(),
    revision: (policy.revision ?? 0) + 1,
    deviceId: getOrCreateDeviceId(),
  });
}

export function loadYouTubeAllowlist(): YouTubeAllowlistItem[] {
  return loadArray<YouTubeAllowlistItem>(YT_ALLOWLIST_KEY);
}

export function persistYouTubeAllowlist(items: YouTubeAllowlistItem[]): boolean {
  return saveJson(YT_ALLOWLIST_KEY, items);
}

interface StudySprintBackup {
  version: 3 | 4;
  exportedAt: string;
  deviceId?: string;
  preferences: StudentPreferences;
  sessions: StudySession[];
  tasks: StudyTask[];
  topics: StudyTopic[];
  exams: ExamItem[];
  schedule: ScheduleBlock[];
  resources: StudyResource[];
  distractions?: DistractionEvent[];
  layout: DashboardLayoutConfig;
}

export function createUniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;
    const created = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    window.localStorage.setItem(DEVICE_ID_KEY, created);
    return created;
  } catch {
    return 'ephemeral-device';
  }
}

export function mergeEntitiesByRevision<
  T extends { id: string; updatedAt?: string; revision?: number },
>(local: T[], incoming: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of local) {
    if (item?.id) map.set(item.id, item);
  }
  for (const inc of incoming) {
    if (!inc?.id) continue;
    const cur = map.get(inc.id);
    if (!cur) {
      map.set(inc.id, inc);
      continue;
    }
    const curTime = cur.updatedAt ? Date.parse(cur.updatedAt) || 0 : 0;
    const incTime = inc.updatedAt ? Date.parse(inc.updatedAt) || 0 : 0;
    if (incTime > curTime) {
      map.set(inc.id, inc);
    } else if (incTime === curTime) {
      const curRev = cur.revision ?? 0;
      const incRev = inc.revision ?? 0;
      if (incRev >= curRev) {
        map.set(inc.id, inc);
      }
    }
  }
  return Array.from(map.values());
}

export function mergeAppendOnlyById<T extends { id: string }>(
  local: T[],
  incoming: T[],
  limit = 500
): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of [...incoming, ...local]) {
    if (!item?.id || seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
    if (result.length >= limit) break;
  }
  return result;
}

export function exportAllStudyData(): StudySprintBackup {
  return {
    version: 4,
    exportedAt: new Date().toISOString(),
    deviceId: getOrCreateDeviceId(),
    preferences: loadPreferences(),
    sessions: loadSessions(),
    tasks: loadTasks(),
    topics: loadTopics(),
    exams: loadExams(),
    schedule: loadSchedule(),
    resources: loadResources(),
    distractions: loadDistractionEvents(),
    layout: loadDashboardLayout(),
  };
}

export function importAllStudyData(
  rawJson: string,
  mode: 'merge' | 'replace' = 'merge'
): { ok: boolean; error?: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<StudySprintBackup>;
    if (!parsed || typeof parsed !== 'object' || !parsed.preferences || !Array.isArray(parsed.sessions)) {
      return { ok: false, error: 'Invalid StudySprint backup file.' };
    }

    if (mode === 'replace') {
      persistPreferences(parsed.preferences);
      persistSessions(parsed.sessions);
      if (Array.isArray(parsed.tasks)) persistTasks(parsed.tasks);
      if (Array.isArray(parsed.topics)) persistTopics(parsed.topics);
      if (Array.isArray(parsed.exams)) persistExams(parsed.exams);
      if (Array.isArray(parsed.schedule)) persistSchedule(parsed.schedule);
      if (Array.isArray(parsed.resources)) persistResources(parsed.resources);
      if (Array.isArray(parsed.distractions)) persistDistractionEvents(parsed.distractions);
      if (parsed.layout) persistDashboardLayout(parsed.layout);
      return { ok: true };
    }

    const localPrefs = loadPreferences();
    const localPrefTime = localPrefs.updatedAt ? Date.parse(localPrefs.updatedAt) || 0 : 0;
    const incPrefTime = parsed.preferences.updatedAt
      ? Date.parse(parsed.preferences.updatedAt) || 0
      : 0;
    if (incPrefTime >= localPrefTime) {
      persistPreferences(parsed.preferences);
    }

    persistSessions(mergeEntitiesByRevision(loadSessions(), parsed.sessions));
    if (Array.isArray(parsed.tasks)) {
      persistTasks(mergeAppendOnlyById(loadTasks(), parsed.tasks));
    }
    if (Array.isArray(parsed.topics)) {
      persistTopics(mergeEntitiesByRevision(loadTopics(), parsed.topics));
    }
    if (Array.isArray(parsed.exams)) {
      persistExams(mergeAppendOnlyById(loadExams(), parsed.exams));
    }
    if (Array.isArray(parsed.schedule)) {
      persistSchedule(mergeEntitiesByRevision(loadSchedule(), parsed.schedule));
    }
    if (Array.isArray(parsed.resources)) {
      persistResources(mergeAppendOnlyById(loadResources(), parsed.resources));
    }
    if (Array.isArray(parsed.distractions)) {
      persistDistractionEvents(
        mergeAppendOnlyById(loadDistractionEvents(), parsed.distractions)
      );
    }
    if (parsed.layout) persistDashboardLayout(parsed.layout);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not parse JSON backup file.' };
  }
}

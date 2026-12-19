export type ConfidenceRating = 1 | 2 | 3 | 4 | 5;

export type ThemePreset =
  | 'midnight-space'
  | 'purple-nebula'
  | 'minimal-dark'
  | 'light'
  | 'system';

export type NotificationPosition =
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left';

export type DashboardPreset = 'balanced' | 'focus' | 'analytics';
export type SnapLayoutMode = 'pro-2' | 'bento-3' | 'split' | 'stack';

export type WidgetId =
  | 'overview'
  | 'today'
  | 'weekly-goal'
  | 'streak'
  | 'focus-timer'
  | 'subject-breakdown'
  | 'recent-sessions'
  | 'motivation'
  | 'insights'
  | 'resources';

export interface WidgetConfig {
  id: WidgetId;
  label: string;
  visible: boolean;
  span: 1 | 2 | 3;
}

export interface DashboardLayoutConfig {
  preset: DashboardPreset;
  snapMode?: SnapLayoutMode;
  widgets: WidgetConfig[];
}

export type SessionType = 'revision' | 'practice' | 'lecture' | 'reading' | 'mock-test';

export type TopicStatus =
  | 'not-started'
  | 'learning'
  | 'practising'
  | 'revision-needed'
  | 'completed';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  createdAt: string;
}

export interface StudyTopic {
  id: string;
  subject: string;
  chapter: string;
  title: string;
  status: TopicStatus;
  confidence: ConfidenceRating;
  lastRevised?: string;
  updatedAt: string;
}

export interface ExamItem {
  id: string;
  title: string;
  subject: string;
  examDate: string;
  targetScore?: string;
  notes?: string;
  createdAt: string;
}

export type ScheduleRecurrence = 'once' | 'daily' | 'weekdays' | 'weekly';

export interface ScheduleBlock {
  id: string;
  dayOfWeek: number;
  startTime: string;
  durationMinutes: number;
  subject: string;
  topic?: string;
  recurrence?: ScheduleRecurrence;
  date?: string;
  autoStartTimer?: boolean;
  enableShield?: boolean;
  reminderMinutesBefore?: number;
  lastTriggeredDate?: string;
  updatedAt?: string;
  revision?: number;
  deviceId?: string;
}

export interface StudyAttachment {
  id: string;
  name: string;
  type: 'image' | 'pdf' | 'note' | 'video' | 'link';
  urlOrData: string;
  sizeBytes?: number;
}

export interface StudySession {
  id: string;
  date: string;
  subject: string;
  durationMinutes: number;
  plannedMinutes?: number;
  sessionType?: SessionType;
  difficulty?: ConfidenceRating;
  confidence: ConfidenceRating;
  tags?: string[];
  notes?: string;
  outcomes?: string;
  attachments?: StudyAttachment[];
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
  revision?: number;
  deviceId?: string;
}

export interface StudyResource {
  id: string;
  title: string;
  subject: string;
  type: 'website' | 'video' | 'notes';
  url: string;
  notes?: string;
  createdAt: string;
}

export interface EffectsSettings {
  bgIntensity: number;
  cloudMovement: boolean;
  parallaxIntensity: number;
  glassTransparency: number;
  blurIntensity: number;
  animationIntensity: 'full' | 'subtle' | 'minimal';
}

interface AccessibilitySettings {
  highContrast: boolean;
  textScale: 'sm' | 'md' | 'lg';
}

export interface NotificationPreferences {
  position: NotificationPosition;
  inactivityEnabled: boolean;
  goalEnabled: boolean;
  soundEnabled: boolean;
  snoozedIds: Record<string, number>;
  dismissedIds: string[];
}

export interface StudentPreferences {
  displayName: string;
  avatarId: string;
  customAvatarDataUrl?: string;
  subjects: string[];
  weeklyHoursGoal: number | null;
  subjectGoals: Record<string, number>;
  onboardingCompleted: boolean;
  skipIntroOnReturn: boolean;
  theme: ThemePreset;
  effects: EffectsSettings;
  accessibility: AccessibilitySettings;
  notificationPrefs: NotificationPreferences;
  updatedAt: string;
  revision?: number;
  deviceId?: string;
}

export type TimerKind = 'pomodoro' | 'countdown' | 'stopwatch';

export type EmergencyExitReason =
  | 'break-needed'
  | 'urgent-task'
  | 'wrong-subject'
  | 'other';

export type SoundLayerId =
  | 'lofi'
  | 'space'
  | 'rain'
  | 'library'
  | 'forest'
  | 'white-noise'
  | 'brown-noise';

export type BinauralPreset = 'off' | 'alpha-10hz' | 'beta-18hz' | 'theta-6hz';

export interface AudioMixState {
  masterVolume: number;
  channels: Record<SoundLayerId, { enabled: boolean; volume: number }>;
  binauralPreset: BinauralPreset;
  binauralVolume: number;
  autoDuckOnBreak?: boolean;
}

export interface AudioPreset {
  id: string;
  name: string;
  mix: AudioMixState;
  createdAt: string;
}

export interface DistractionEvent {
  id: string;
  timestamp: string;
  source:
    | 'focus-guard-accidental'
    | 'focus-guard-intentional'
    | 'emergency-exit'
    | 'shield-block'
    | 'app-usage';
  target: string;
  reason?: string;
  durationSeconds?: number;
  sessionId?: string;
}

export interface TimerPersistedState {
  sessionName: string;
  subject: string;
  timerKind?: TimerKind;
  mode: 'focus' | 'short-break' | 'long-break';
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  appearance: 'orbital' | 'minimal' | 'nebula';
  ambientSound?: 'none' | 'space' | 'rain' | 'library' | 'forest';
  soundEnabled: boolean;
  isRunning: boolean;
  startedAtMs?: number | null;
  endTimeMs: number | null;
  remainingSeconds: number;
  elapsedSeconds?: number;
  stopwatchLaps?: number[];
  totalRounds?: number;
  currentRound?: number;
  autoStartNext?: boolean;
  strictMode?: boolean;
  focusGuardEnabled?: boolean;
  focusGuardGraceSeconds?: number;
  sessionTags?: string[];
  interruptionCount?: number;
  lastHeartbeatMs?: number | null;
}

export interface SubjectBreakdownItem {
  subject: string;
  totalMinutes: number;
  totalHours: number;
  sessionCount: number;
  avgConfidence: number | null;
}

export interface DailyTrendPoint {
  date: string;
  label: string;
  totalMinutes: number;
  totalHours: number;
  avgConfidence: number | null;
  sessionCount: number;
}

export interface WeakestSubjectInfo {
  subject: string;
  avgConfidence: number;
  sessionCount: number;
}

export interface WeeklyGoalProgress {
  targetHours: number | null;
  targetMinutes: number;
  completedMinutes: number;
  remainingMinutes: number;
  percentComplete: number;
  isCompleted: boolean;
  isConfigured: boolean;
}

export interface StudyAlert {
  id: string;
  type: 'inactive-subject' | 'weekly-goal' | 'guidance';
  severity: 'info' | 'warning' | 'success';
  title: string;
  message: string;
  timestamp: string;
}

export interface PlannedVsActualPoint {
  date: string;
  label: string;
  plannedMinutes: number;
  actualMinutes: number;
}

export interface TagDistributionItem {
  tag: string;
  totalMinutes: number;
  sessionCount: number;
}

export interface HeatmapDay {
  date: string;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface WellbeingSummary {
  productiveMinutes: number;
  distractedMinutes: number;
  shieldSavedCount: number;
  emergencyExitCount: number;
  focusQualityScore: number;
}

export type ShieldCategoryId = 'social' | 'short-video' | 'gaming' | 'news';

export interface ShieldAppLimit {
  id: string;
  appName: string;
  dailyLimitMinutes: number;
  blockDuringFocus: boolean;
}

export interface ShieldScheduleWindow {
  id: string;
  label: string;
  days: number[];
  startTime: string;
  endTime: string;
}

export interface ShieldPolicy {
  enabledDuringFocus: boolean;
  strictMode: boolean;
  studyOnlyMode: boolean;
  blockedDomains: string[];
  allowlistedDomains: string[];
  blockedCategories: ShieldCategoryId[];
  shortFormBlocks: {
    youtubeShorts: boolean;
    instagramReels: boolean;
    snapchatSpotlight: boolean;
    facebookReels: boolean;
  };
  appLimits: ShieldAppLimit[];
  schedules: ShieldScheduleWindow[];
  updatedAt?: string;
  revision?: number;
  deviceId?: string;
}

export interface YouTubeAllowlistItem {
  id: string;
  kind: 'channel' | 'video' | 'playlist';
  title: string;
  youtubeId: string;
  subject: string;
  createdAt: string;
}

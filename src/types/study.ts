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
  span: 1 | 2 | 3; // 1 = compact, 2 = medium, 3 = full-width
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

export interface SubTask {
  id: string;
  text: string;
  done: boolean;
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  chapter?: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high';
  recurring?: 'none' | 'daily' | 'weekly';
  subtasks?: SubTask[];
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
  examDate: string; // YYYY-MM-DD
  targetScore?: string;
  notes?: string;
  createdAt: string;
}

export interface ScheduleBlock {
  id: string;
  dayOfWeek: number; // 0 (Sun) - 6 (Sat)
  startTime: string; // HH:MM
  durationMinutes: number;
  subject: string;
  topic?: string;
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
  date: string; // YYYY-MM-DD (local calendar date)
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
}

export interface StudyResource {
  id: string;
  title: string;
  subject: string;
  type: 'website' | 'video' | 'notes';
  url: string;
  notes?: string;
  collection?: string;
  tags?: string[];
  bookmarked?: boolean;
  lastOpenedAt?: string;
  createdAt: string;
}

export interface EffectsSettings {
  bgIntensity: number; // 0.3 to 1.0
  cloudMovement: boolean;
  parallaxIntensity: number; // 0 to 1.5
  glassTransparency: number; // 0.5 to 1.3
  blurIntensity: number; // 12 to 36
  animationIntensity: 'full' | 'subtle' | 'minimal';
}

export interface AccessibilitySettings {
  highContrast: boolean;
  textScale: 'sm' | 'md' | 'lg';
}

export interface NotificationPreferences {
  position: NotificationPosition;
  inactivityEnabled: boolean;
  goalEnabled: boolean;
  soundEnabled: boolean;
  snoozedIds: Record<string, number>; // alertId -> epoch ms until unsnoozed
  dismissedIds: string[];
}

export interface StudentPreferences {
  displayName: string;
  avatarId: string;
  customAvatarDataUrl?: string;
  subjects: string[];
  weeklyHoursGoal: number | null;
  monthlyHoursGoal?: number | null;
  subjectGoals: Record<string, number>;
  onboardingCompleted: boolean;
  skipIntroOnReturn: boolean;
  theme: ThemePreset;
  effects: EffectsSettings;
  accessibility: AccessibilitySettings;
  notificationPrefs: NotificationPreferences;
  updatedAt: string;
}

export interface TimerPersistedState {
  sessionName: string;
  subject: string;
  mode: 'focus' | 'short-break' | 'long-break';
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  appearance: 'orbital' | 'minimal' | 'nebula';
  clockTheme?: 'radial' | 'digital' | 'analog' | 'minimal';
  ambientSound?: 'none' | 'space' | 'rain' | 'library' | 'forest';
  ambientEffects: boolean;
  soundEnabled: boolean;
  isRunning: boolean;
  endTimeMs: number | null;
  remainingSeconds: number;
  totalRounds?: number;
  currentRound?: number;
  autoStartNext?: boolean;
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

export type ConfidenceRating = 1 | 2 | 3 | 4 | 5;

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD (local calendar date)
  subject: string;
  durationMinutes: number;
  confidence: ConfidenceRating;
  notes?: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudentPreferences {
  displayName: string;
  subjects: string[];
  weeklyHoursGoal: number | null; // null = unconfigured for brand-new users
  onboardingCompleted: boolean;
  skipIntroOnReturn: boolean;
  updatedAt: string;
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
}

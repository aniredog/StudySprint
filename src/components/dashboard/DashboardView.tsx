import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Columns2,
  Command,
  Eye,
  EyeOff,
  Flame,
  GripVertical,
  LayoutGrid,
  LogOut,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
  Timer,
} from 'lucide-react';
import { StudySprintLogo } from '../branding/StudySprintLogo';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { ConfirmDialog } from '../glass/ConfirmDialog';
import { AvatarGraphic } from '../onboarding/AvatarPicker';
import { NotificationCenter, ToastEntry } from '../notifications/NotificationCenter';
import { FocusTimerView } from '../timer/FocusTimerView';
import { TasksCalendarView } from '../planner/TasksCalendarView';
import { ExamsAndSchedulerView } from '../planner/ExamsAndSchedulerView';
import { CommandPalette } from '../command/CommandPalette';
import { SubjectIntelligence } from './SubjectIntelligence';
import { ResourcesView } from './ResourcesView';
import { MotivationPanel } from './MotivationPanel';
import { SettingsView } from '../settings/SettingsView';
import { FocusShieldView } from '../shield/FocusShieldView';
import { YouTubeStudyView } from '../shield/YouTubeStudyView';
import { DashboardMetrics } from './DashboardMetrics';
import { SubjectChart } from './SubjectChart';
import { SmartAlerts } from './SmartAlerts';
import { NeglectedSubjects } from './NeglectedSubjects';
import { AnalyticsView } from './AnalyticsView';
import { GoalsInsightsView } from './GoalsInsightsView';
import { DashboardSection, GlassSidebar } from './GlassSidebar';
import { SessionHistory } from '../sessions/SessionHistory';
import { SessionModal } from '../sessions/SessionModal';
import { PreferencesModal } from './PreferencesModal';
import { useScheduleAutomation } from '../../hooks/useScheduleAutomation';
import {
  getPresetLayout,
  getSnapLayout,
  loadDashboardLayout,
  persistDashboardLayout,
} from '../../services/storage';
import { playReminderChime, playUiTap } from '../../utils/soundEngine';
import {
  diffDaysBetween,
  formatMinutesToHoursAndMinutes,
  generateSmartAlerts,
  getConsistencyScore,
  getDashboardIntelligence,
  getLast7DaysMinutes,
  getStudyStreak,
  getSubjectBreakdown,
  getTodayMinutes,
  getWeakestSubject,
  getWeeklyGoalProgress,
  toLocalDateString,
} from '../../utils/studyStats';
import type {
  DashboardLayoutConfig,
  DashboardPreset,
  SnapLayoutMode,
  StudentPreferences,
  StudySession,
  WidgetId,
} from '../../types/study';
import type { SessionInput } from '../../hooks/useStudySessions';

interface DashboardViewProps {
  preferences: StudentPreferences;
  sessions: StudySession[];
  isDemoMode: boolean;
  storageWarning: string | null;
  reducedMotion: boolean;
  onAddSession: (input: SessionInput) => void;
  onUpdateSession: (id: string, input: SessionInput) => void;
  onDeleteSession: (id: string) => void;
  onBulkDeleteSessions?: (ids: string[]) => void;
  onEnterDemo: () => void;
  onExitDemo: () => void;
  onSavePreferences: (next: {
    displayName: string;
    subjects: string[];
    weeklyHoursGoal: number | null;
    skipIntroOnReturn: boolean;
  }) => void;
  onUpdatePreferences: (partial: Partial<StudentPreferences>) => void;
  onResetAll: () => void;
  onBackToEntry: () => void;
  onReplayIntro: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  preferences,
  sessions,
  isDemoMode,
  storageWarning,
  reducedMotion,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
  onBulkDeleteSessions,
  onEnterDemo,
  onExitDemo,
  onSavePreferences,
  onUpdatePreferences,
  onResetAll,
  onBackToEntry,
  onReplayIntro,
}) => {
  const [activeSection, setActiveSection] =
    useState<DashboardSection>('overview');
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [defaultSubject, setDefaultSubject] = useState<string | null>(null);
  const [defaultDate, setDefaultDate] = useState<string | null>(null);
  const [prefsModalOpen, setPrefsModalOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [plannerTab, setPlannerTab] = useState<'tasks' | 'exams'>('tasks');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const [layout, setLayout] = useState<DashboardLayoutConfig>(() =>
    loadDashboardLayout()
  );
  const [isEditingLayout, setIsEditingLayout] = useState(false);
  const [draggedWidgetId, setDraggedWidgetId] = useState<WidgetId | null>(null);

  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const [toastHistory, setToastHistory] = useState<ToastEntry[]>([]);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);
  const [snoozedAlerts, setSnoozedAlerts] = useState<Record<string, number>>({});
  const [nowMs, setNowMs] = useState(() => Date.now());
  const toastTimersRef = useRef<Record<string, number>>({});

  const soundEnabled = preferences.notificationPrefs.soundEnabled;

  const showToast = useCallback(
    (text: string, tone: 'success' | 'info' = 'success') => {
      playReminderChime(soundEnabled);
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const entry: ToastEntry = {
        id,
        text,
        tone,
        timestamp: new Date().toISOString(),
      };
      setToasts((prev) => [entry, ...prev].slice(0, 3));
      setToastHistory((prev) => [entry, ...prev].slice(0, 20));
      toastTimersRef.current[id] = window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        delete toastTimersRef.current[id];
      }, 3600);
    },
    [soundEnabled]
  );

  const { dueBlock, dismissDueBlock } = useScheduleAutomation({
    soundEnabled,
    onNotify: (msg) => showToast(msg, 'info'),
  });

  const handleSelectSection = useCallback(
    (section: DashboardSection) => {
      playUiTap(soundEnabled);
      setActiveSection(section);
    },
    [soundEnabled]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const todayStr = toLocalDateString();
  const todayMinutes = useMemo(() => getTodayMinutes(sessions), [sessions]);
  const last7DaysMinutes = useMemo(() => getLast7DaysMinutes(sessions), [sessions]);
  const last7DaysSessionCount = useMemo(
    () =>
      sessions.filter((s) => {
        const diff = diffDaysBetween(s.date, todayStr);
        return diff >= 0 && diff <= 6;
      }).length,
    [sessions, todayStr]
  );
  const studyStreak = useMemo(() => getStudyStreak(sessions), [sessions]);
  const weeklyGoal = useMemo(
    () => getWeeklyGoalProgress(sessions, preferences.weeklyHoursGoal),
    [sessions, preferences.weeklyHoursGoal]
  );
  const breakdown = useMemo(
    () => getSubjectBreakdown(sessions, preferences.subjects),
    [sessions, preferences.subjects]
  );
  const weakestSubject = useMemo(
    () => getWeakestSubject(sessions, preferences.subjects),
    [sessions, preferences.subjects]
  );
  const rawAlerts = useMemo(
    () =>
      generateSmartAlerts(
        sessions,
        preferences.subjects,
        preferences.weeklyHoursGoal
      ),
    [sessions, preferences.subjects, preferences.weeklyHoursGoal]
  );

  const activeAlerts = useMemo(() => {
    return rawAlerts.filter((a) => {
      if (dismissedAlertIds.includes(a.id)) return false;
      const snoozeUntil = snoozedAlerts[a.id];
      if (snoozeUntil && snoozeUntil > nowMs) return false;
      return true;
    });
  }, [rawAlerts, dismissedAlertIds, snoozedAlerts, nowMs]);

  const openAddModal = (subjectOverride?: string, dateOverride?: string) => {
    playUiTap(soundEnabled);
    setEditingSession(null);
    setDefaultSubject(subjectOverride ?? null);
    setDefaultDate(dateOverride ?? null);
    setSessionModalOpen(true);
  };

  const openEditModal = (session: StudySession) => {
    playUiTap(soundEnabled);
    setEditingSession(session);
    setDefaultSubject(null);
    setDefaultDate(null);
    setSessionModalOpen(true);
  };

  const handleSessionSubmit = (input: SessionInput, editingId?: string) => {
    if (editingId) {
      onUpdateSession(editingId, input);
      showToast(`Updated ${input.subject} session.`);
    } else {
      onAddSession(input);
      showToast(`Logged ${input.durationMinutes}m for ${input.subject}.`);
    }
  };

  const updateLayoutState = (next: DashboardLayoutConfig, persist = true) => {
    setLayout(next);
    if (persist) persistDashboardLayout(next);
  };

  const moveWidget = (id: WidgetId, direction: -1 | 1) => {
    const idx = layout.widgets.findIndex((w) => w.id === id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= layout.widgets.length) return;
    const copy = [...layout.widgets];
    const [item] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, item);
    updateLayoutState({ ...layout, widgets: copy }, false);
  };

  const reorderWidgetByDrop = (targetId: WidgetId, clearDrag = true) => {
    if (!draggedWidgetId || draggedWidgetId === targetId) return;
    const fromIdx = layout.widgets.findIndex((w) => w.id === draggedWidgetId);
    const toIdx = layout.widgets.findIndex((w) => w.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const copy = [...layout.widgets];
    const [item] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, item);
    updateLayoutState({ ...layout, widgets: copy }, false);
    if (clearDrag) setDraggedWidgetId(null);
  };

  const toggleWidgetVisibility = (id: WidgetId) => {
    updateLayoutState(
      {
        ...layout,
        widgets: layout.widgets.map((w) =>
          w.id === id ? { ...w, visible: !w.visible } : w
        ),
      },
      false
    );
  };

  const toggleWidgetSpan = (id: WidgetId) => {
    playUiTap(soundEnabled);
    updateLayoutState(
      {
        ...layout,
        widgets: layout.widgets.map((w) => {
          if (w.id !== id) return w;
          const nextSpan: 1 | 2 | 3 = w.span === 1 ? 2 : w.span === 2 ? 3 : 1;
          return { ...w, span: nextSpan };
        }),
      },
      false
    );
  };

  const handleSelectSnap = (snapMode: SnapLayoutMode) => {
    playUiTap(soundEnabled);
    const next = getSnapLayout(snapMode);
    updateLayoutState(next, true);
    showToast(`Applied ${snapMode.toUpperCase()} Snap Layout.`);
  };

  const handleSelectPreset = (preset: DashboardPreset) => {
    const next = getPresetLayout(preset);
    updateLayoutState(next, true);
    showToast(`Applied ${preset} dashboard layout.`);
  };

  const logoVariant = preferences.theme === 'light' ? 'light' : 'dark';

  const intelligenceNotes = useMemo(
    () =>
      getDashboardIntelligence(
        sessions,
        preferences.subjects,
        preferences.weeklyHoursGoal
      ),
    [sessions, preferences.subjects, preferences.weeklyHoursGoal]
  );
  const consistencyScore = useMemo(() => getConsistencyScore(sessions), [sessions]);

  const handleDuplicateSession = (session: StudySession) => {
    onAddSession({
      date: toLocalDateString(),
      subject: session.subject,
      durationMinutes: session.durationMinutes,
      plannedMinutes: session.plannedMinutes,
      sessionType: session.sessionType,
      difficulty: session.difficulty,
      confidence: session.confidence,
      tags: session.tags,
      notes: session.notes,
      outcomes: session.outcomes,
      attachments: session.attachments,
    });
    showToast(`Duplicated ${session.subject} session to today.`);
  };

  const renderWidgetBody = (id: WidgetId) => {
    switch (id) {
      case 'overview':
        return (
          <div className="space-y-4">
            <SmartAlerts alerts={activeAlerts} />
            <DashboardMetrics
              todayMinutes={todayMinutes}
              last7DaysMinutes={last7DaysMinutes}
              last7DaysSessionCount={last7DaysSessionCount}
              studyStreak={studyStreak}
              weeklyGoal={weeklyGoal}
              weakestSubject={weakestSubject}
              reducedMotion={reducedMotion}
              onConfigureGoal={() => setActiveSection('goals')}
            />
            <GlassSurface variant="subtle" className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#9FC4FF]">
                  <Sparkles className="h-3.5 w-3.5 text-[#8878F5]" />
                  Dashboard Intelligence
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[11px] text-[#F4F5FC]">
                  Consistency: {consistencyScore}%
                </span>
              </div>
              <ul className="mt-2.5 grid grid-cols-1 gap-1.5 text-xs text-[#D2D7E8] sm:grid-cols-2">
                {intelligenceNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8878F5]" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </GlassSurface>
          </div>
        );
      case 'today':
        return (
          <GlassSurface variant="panel" accent="violet" className="h-full p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A6AEC0]">
              Today&apos;s Focus
            </p>
            <p className="mt-2 font-display text-2xl font-semibold text-[#F4F5FC]">
              {formatMinutesToHoursAndMinutes(todayMinutes)}
            </p>
            <p className="mt-1 text-xs text-[#A6AEC0]">
              Logged today across your study blocks.
            </p>
          </GlassSurface>
        );
      case 'weekly-goal':
        return (
          <GlassSurface variant="panel" accent="blue" className="h-full p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A6AEC0]">
                Weekly Target
              </p>
              <Target className="h-4 w-4 text-[#77A8FF]" />
            </div>
            {weeklyGoal.isConfigured && weeklyGoal.targetHours !== null ? (
              <>
                <p className="mt-2 font-display text-2xl font-semibold text-[#F4F5FC]">
                  {weeklyGoal.percentComplete}%
                </p>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8878F5] to-[#77A8FF]"
                    style={{ width: `${weeklyGoal.percentComplete}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-[#A6AEC0]">
                  {weeklyGoal.isCompleted
                    ? `${weeklyGoal.targetHours}h target completed!`
                    : `${formatMinutesToHoursAndMinutes(weeklyGoal.remainingMinutes)} left of ${weeklyGoal.targetHours}h`}
                </p>
              </>
            ) : (
              <div className="mt-2 space-y-2">
                <p className="text-xs text-[#A6AEC0]">No weekly target set yet.</p>
                <GlassButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setActiveSection('goals')}
                >
                  Set Goal
                </GlassButton>
              </div>
            )}
          </GlassSurface>
        );
      case 'streak':
        return (
          <GlassSurface variant="panel" accent="violet" className="h-full p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A6AEC0]">
                Study Streak
              </p>
              <Flame className="h-4 w-4 text-amber-300" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold text-[#F4F5FC]">
              {studyStreak} {studyStreak === 1 ? 'day' : 'days'}
            </p>
            <p className="mt-1 text-xs text-[#A6AEC0]">
              Consecutive days with a recorded session.
            </p>
          </GlassSurface>
        );
      case 'focus-timer':
        return (
          <GlassSurface variant="panel" accent="blue" className="flex h-full flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A6AEC0]">
                  Focus Timer
                </p>
                <Timer className="h-4 w-4 text-[#77A8FF]" />
              </div>
              <p className="mt-2 text-sm font-semibold text-[#F4F5FC]">
                Start a timed Pomodoro or deep sprint
              </p>
              <p className="mt-1 text-xs text-[#A6AEC0]">
                Persists across reloads &amp; logs completed sprints automatically.
              </p>
            </div>
            <div className="mt-3">
              <GlassButton
                variant="blue"
                size="sm"
                onClick={() => setActiveSection('timer')}
              >
                <Timer className="h-3.5 w-3.5" />
                <span>Open Focus Timer</span>
              </GlassButton>
            </div>
          </GlassSurface>
        );
      case 'subject-breakdown':
        return (
          <SubjectChart
            breakdown={breakdown}
            hasAnySessions={sessions.length > 0}
            reducedMotion={reducedMotion}
            onLogSession={() => openAddModal()}
            onLoadSampleData={onEnterDemo}
          />
        );
      case 'motivation':
        return (
          <MotivationPanel
            todayMinutes={todayMinutes}
            last7DaysMinutes={last7DaysMinutes}
            streakDays={studyStreak}
            totalSessions={sessions.length}
            goalCompleted={weeklyGoal.isCompleted}
            reducedMotion={reducedMotion}
          />
        );
      case 'recent-sessions':
        return (
          <SessionHistory
            sessions={sessions}
            subjects={preferences.subjects}
            reducedMotion={reducedMotion}
            onAddSession={() => openAddModal()}
            onEditSession={openEditModal}
            onDuplicateSession={handleDuplicateSession}
            onDeleteSession={(id) => setPendingDeleteId(id)}
            onBulkDeleteSessions={onBulkDeleteSessions}
          />
        );
      case 'insights':
        return sessions.length > 0 ? (
          <NeglectedSubjects
            sessions={sessions}
            trackedSubjects={preferences.subjects}
            reducedMotion={reducedMotion}
            onQuickLogSubject={(subj) => openAddModal(subj)}
          />
        ) : (
          <GlassSurface variant="panel" className="p-5">
            <p className="text-sm font-medium text-[#F4F5FC]">Smart Insights</p>
            <p className="mt-1 text-xs text-[#A6AEC0]">
              Log your first session to unlock neglected-subject detection and confidence insights.
            </p>
          </GlassSurface>
        );
      case 'resources':
        return (
          <ResourcesView
            subjects={preferences.subjects}
            reducedMotion={reducedMotion}
            onNotify={(msg) => showToast(msg, 'info')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      className="relative z-20 min-h-screen w-full px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-8"
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: reducedMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 lg:flex-row lg:items-start">
        <GlassSidebar
          activeSection={activeSection}
          displayName={preferences.displayName}
          avatarId={preferences.avatarId}
          customAvatarDataUrl={preferences.customAvatarDataUrl}
          logoVariant={logoVariant}
          onSelectSection={handleSelectSection}
          onOpenPreferences={() => {
            playUiTap(soundEnabled);
            setPrefsModalOpen(true);
          }}
          onBackToEntry={onBackToEntry}
        />

        <div className="min-w-0 flex-1 space-y-6">
          <header>
            <GlassSurface variant="panel" className="px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="lg:hidden">
                    <StudySprintLogo size={28} activated variant={logoVariant} />
                  </div>
                  <AvatarGraphic
                    avatarId={preferences.avatarId}
                    customAvatarDataUrl={preferences.customAvatarDataUrl}
                    size={36}
                    className="hidden sm:inline-flex"
                  />
                  <div>
                    <h1 className="font-display text-base font-semibold tracking-tight text-[#F4F5FC] sm:text-lg">
                      {isDemoMode
                        ? 'Demo Study Planner'
                        : preferences.displayName
                          ? `${preferences.displayName}’s Study Planner`
                          : 'Personal Study Planner'}
                    </h1>
                    <p className="text-xs text-[#A6AEC0]">
                      Make every study session count.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setCommandOpen(true)}
                    aria-label="Open command palette (Ctrl+K)"
                    className="hidden sm:inline-flex"
                  >
                    <Command className="h-3.5 w-3.5 text-[#9FC4FF]" />
                    <span>Ctrl+K</span>
                  </GlassButton>
                  <GlassButton
                    variant="primary"
                    size="sm"
                    onClick={() => openAddModal()}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Log Session</span>
                  </GlassButton>
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setActiveSection('timer')}
                  >
                    <Timer className="h-3.5 w-3.5 text-[#77A8FF]" />
                    <span>Focus Timer</span>
                  </GlassButton>
                  {activeSection === 'overview' && (
                    <GlassButton
                      variant={isEditingLayout ? 'blue' : 'secondary'}
                      size="sm"
                      onClick={() => {
                        if (isEditingLayout) {
                          persistDashboardLayout(layout);
                          showToast('Dashboard layout saved.');
                        }
                        setIsEditingLayout((prev) => !prev);
                      }}
                    >
                      {isEditingLayout ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Save Layout</span>
                        </>
                      ) : (
                        <>
                          <LayoutGrid className="h-3.5 w-3.5 text-[#9E92FA]" />
                          <span>Edit Layout</span>
                        </>
                      )}
                    </GlassButton>
                  )}
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setPrefsModalOpen(true)}
                    aria-label="Open study preferences"
                    className="lg:hidden"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  </GlassButton>
                  <GlassButton
                    variant="ghost"
                    size="sm"
                    onClick={onBackToEntry}
                    aria-label="Back to entry screen"
                    className="lg:hidden"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </GlassButton>
                </div>
              </div>
            </GlassSurface>
          </header>

          {storageWarning && (
            <p className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              {storageWarning}
            </p>
          )}

          {isDemoMode && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/12 px-4 py-3 text-xs text-amber-100">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                <span>
                  <strong>Demo Mode Active:</strong> Sample sessions stay separate from your saved study history.
                </span>
              </div>
              <button
                type="button"
                onClick={onExitDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/35 bg-amber-400/20 px-3 py-1.5 font-medium text-amber-50 transition-colors hover:bg-amber-400/30"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Exit Demo Mode</span>
              </button>
            </div>
          )}

          {activeSection === 'overview' && (
              <motion.div
                key="section-overview"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
                className="space-y-5"
              >
                {isEditingLayout && (
                  <GlassSurface variant="panel" accent="blue" className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#F4F5FC]">
                          Layout Presets &amp; Widget Grid
                        </p>
                        <p className="text-[11px] text-[#A6AEC0]">
                          Pick a grid layout below, drag cards to reorder, or cycle 1/3 · 1/2 · Full width.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {(
                          [
                            { id: 'pro-2', label: 'Pro 2-Col' },
                            { id: 'bento-3', label: 'Bento 3-Col' },
                            { id: 'split', label: 'Split Focus' },
                            { id: 'stack', label: 'Full Stack' },
                          ] as const
                        ).map((snap) => (
                          <button
                            key={snap.id}
                            type="button"
                            onClick={() => handleSelectSnap(snap.id)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                              (layout.snapMode ?? 'pro-2') === snap.id
                                ? 'glass-chip-active text-[#F4F5FC]'
                                : 'glass-chip text-[#A6AEC0]'
                            }`}
                          >
                            {snap.label}
                          </button>
                        ))}
                        {(['balanced', 'focus', 'analytics'] as DashboardPreset[]).map(
                          (preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => handleSelectPreset(preset)}
                              className={`rounded-lg px-2.5 py-1 text-xs capitalize ${
                                layout.preset === preset && !layout.snapMode
                                  ? 'glass-chip-active text-[#F4F5FC]'
                                  : 'glass-chip text-[#A6AEC0]'
                              }`}
                            >
                              {preset}
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const reset = getPresetLayout('balanced');
                            updateLayoutState(reset, true);
                            showToast('Dashboard layout reset to default.');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs text-[#F4F5FC] hover:bg-white/10"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Reset</span>
                        </button>
                      </div>
                    </div>

                    {layout.widgets.some((w) => !w.visible) && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                        <span className="text-[11px] text-[#A6AEC0]">Hidden widgets:</span>
                        {layout.widgets
                          .filter((w) => !w.visible)
                          .map((w) => (
                            <button
                              key={w.id}
                              type="button"
                              onClick={() => toggleWidgetVisibility(w.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#77A8FF]/30 bg-[#77A8FF]/10 px-2.5 py-1 text-[11px] text-[#9FC4FF] hover:bg-[#77A8FF]/20"
                            >
                              <Eye className="h-3 w-3" />
                              <span>Restore {w.label}</span>
                            </button>
                          ))}
                      </div>
                    )}
                  </GlassSurface>
                )}

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-6">
                  {layout.widgets
                    .filter((w) => w.visible)
                    .map((widget) => (
                      <div
                        key={widget.id}
                        draggable={isEditingLayout}
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', widget.id);
                          setDraggedWidgetId(widget.id);
                        }}
                        onDragEnter={() => {
                          if (isEditingLayout && draggedWidgetId && draggedWidgetId !== widget.id) {
                            reorderWidgetByDrop(widget.id, false);
                          }
                        }}
                        onDragOver={(e) => {
                          if (isEditingLayout) e.preventDefault();
                        }}
                        onDragEnd={() => setDraggedWidgetId(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          reorderWidgetByDrop(widget.id);
                        }}
                        className={`${
                          widget.span === 3 ||
                          (widget.span === 2 &&
                            ['overview', 'subject-breakdown', 'recent-sessions', 'resources'].includes(widget.id))
                            ? 'lg:col-span-6'
                            : widget.span === 1 && (layout.snapMode === 'bento-3')
                              ? 'lg:col-span-2'
                              : 'lg:col-span-3'
                        } ${
                          isEditingLayout
                            ? `cursor-grab rounded-2xl p-1 transition-all active:cursor-grabbing ${
                                draggedWidgetId === widget.id
                                  ? 'opacity-70 ring-2 ring-[#8878F5]'
                                  : 'ring-1 ring-dashed ring-[#77A8FF]/45'
                              }`
                            : ''
                        }`}
                      >
                        {isEditingLayout && (
                          <div className="mb-1.5 flex items-center justify-between gap-2 rounded-xl bg-white/[0.06] px-3 py-1.5 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#F4F5FC]">
                              <GripVertical className="h-3.5 w-3.5 cursor-grab text-[#77A8FF]" />
                              {widget.label}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveWidget(widget.id, -1)}
                                aria-label={`Move ${widget.label} up`}
                                className="rounded p-1 text-[#A6AEC0] hover:bg-white/10 hover:text-[#F4F5FC]"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveWidget(widget.id, 1)}
                                aria-label={`Move ${widget.label} down`}
                                className="rounded p-1 text-[#A6AEC0] hover:bg-white/10 hover:text-[#F4F5FC]"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleWidgetSpan(widget.id)}
                                aria-label={`Resize ${widget.label} width`}
                                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#A6AEC0] hover:bg-white/10 hover:text-[#F4F5FC]"
                              >
                                <Columns2 className="h-3 w-3" />
                                <span>
                                  {widget.span === 3 ? 'Full' : widget.span === 2 ? '1/2' : '1/3'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleWidgetVisibility(widget.id)}
                                aria-label={`Hide ${widget.label}`}
                                className="rounded p-1 text-[#A6AEC0] hover:bg-white/10 hover:text-rose-300"
                              >
                                <EyeOff className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                        {renderWidgetBody(widget.id)}
                      </div>
                    ))}
                </div>
              </motion.div>
            )}

            {activeSection === 'timer' && (
              <motion.div
                key="section-timer"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
              >
                <FocusTimerView
                  subjects={preferences.subjects}
                  sessions={sessions}
                  reducedMotion={reducedMotion}
                  onLogCompleted={(input) => {
                    onAddSession(input);
                    showToast(`Logged ${input.durationMinutes}m sprint for ${input.subject}.`);
                  }}
                  onNotify={(msg) => showToast(msg, 'info')}
                />
              </motion.div>
            )}

            {activeSection === 'planner' && (
              <motion.div
                key="section-planner"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
                className="space-y-4"
              >
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPlannerTab('tasks')}
                    className={`rounded-xl px-4 py-2 text-xs font-medium ${
                      plannerTab === 'tasks'
                        ? 'glass-chip-active text-[#F4F5FC]'
                        : 'glass-chip text-[#A6AEC0]'
                    }`}
                  >
                    Tasks &amp; Calendar
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlannerTab('exams')}
                    className={`rounded-xl px-4 py-2 text-xs font-medium ${
                      plannerTab === 'exams'
                        ? 'glass-chip-active text-[#F4F5FC]'
                        : 'glass-chip text-[#A6AEC0]'
                    }`}
                  >
                    Exams &amp; Smart Scheduler
                  </button>
                </div>

                {plannerTab === 'tasks' ? (
                  <TasksCalendarView
                    sessions={sessions}
                    subjects={preferences.subjects}
                    reducedMotion={reducedMotion}
                    soundEnabled={soundEnabled}
                    onLogSessionForDate={(dateStr, subj) => openAddModal(subj, dateStr)}
                    onNotify={(msg) => showToast(msg, 'info')}
                  />
                ) : (
                  <ExamsAndSchedulerView
                    subjects={preferences.subjects}
                    sessions={sessions}
                    weeklyHoursGoal={preferences.weeklyHoursGoal}
                    reducedMotion={reducedMotion}
                    onNotify={(msg) => showToast(msg, 'info')}
                  />
                )}
              </motion.div>
            )}

            {activeSection === 'subjects' && (
              <motion.div
                key="section-subjects"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
              >
                <SubjectIntelligence
                  sessions={sessions}
                  subjects={preferences.subjects}
                  subjectGoals={preferences.subjectGoals}
                  reducedMotion={reducedMotion}
                  onLogSubject={(subj) => openAddModal(subj)}
                  onNotify={(msg) => showToast(msg, 'info')}
                />
              </motion.div>
            )}

            {activeSection === 'analytics' && (
              <motion.div
                key="section-analytics"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
              >
                <AnalyticsView
                  sessions={sessions}
                  trackedSubjects={preferences.subjects}
                  reducedMotion={reducedMotion}
                  onLogSession={() => openAddModal()}
                  onEnterDemo={onEnterDemo}
                />
              </motion.div>
            )}

            {activeSection === 'sessions' && (
              <motion.div
                key="section-sessions"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
              >
                <SessionHistory
                  sessions={sessions}
                  subjects={preferences.subjects}
                  reducedMotion={reducedMotion}
                  onAddSession={() => openAddModal()}
                  onEditSession={openEditModal}
                  onDuplicateSession={handleDuplicateSession}
                  onDeleteSession={(id) => setPendingDeleteId(id)}
                  onBulkDeleteSessions={onBulkDeleteSessions}
                />
              </motion.div>
            )}

            {activeSection === 'goals' && (
              <motion.div
                key="section-goals"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
              >
                <GoalsInsightsView
                  preferences={preferences}
                  sessions={sessions}
                  reducedMotion={reducedMotion}
                  onUpdateGoal={(hours) => {
                    onSavePreferences({
                      displayName: preferences.displayName,
                      subjects: preferences.subjects,
                      weeklyHoursGoal: hours,
                      skipIntroOnReturn: preferences.skipIntroOnReturn,
                    });
                    showToast(`Weekly goal updated to ${hours}h.`);
                  }}
                  onUpdateSubjectGoals={(subjectGoals) => {
                    onUpdatePreferences({ subjectGoals });
                    showToast('Per-subject weekly targets saved.');
                  }}
                  onQuickLogSubject={(subj) => openAddModal(subj)}
                />
              </motion.div>
            )}

            {activeSection === 'resources' && (
              <motion.div
                key="section-resources"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
              >
                <ResourcesView
                  subjects={preferences.subjects}
                  reducedMotion={reducedMotion}
                  onNotify={(msg) => showToast(msg, 'info')}
                />
              </motion.div>
            )}

            {activeSection === 'shield' && (
              <motion.div
                key="section-shield"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
              >
                <FocusShieldView
                  reducedMotion={reducedMotion}
                  onNotify={(msg) => showToast(msg, 'info')}
                />
              </motion.div>
            )}

            {activeSection === 'youtube-study' && (
              <motion.div
                key="section-youtube-study"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
              >
                <YouTubeStudyView
                  subjects={preferences.subjects}
                  reducedMotion={reducedMotion}
                  onLogStudy={onAddSession}
                  onNotify={(msg) => showToast(msg, 'info')}
                />
              </motion.div>
            )}

            {activeSection === 'settings' && (
              <motion.div
                key="section-settings"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
              >
                <SettingsView
                  preferences={preferences}
                  currentPreset={layout.preset}
                  reducedMotion={reducedMotion}
                  onUpdatePreferences={onUpdatePreferences}
                  onSelectPreset={handleSelectPreset}
                  onNotify={(msg) => showToast(msg, 'info')}
                />
              </motion.div>
            )}

          <footer className="flex flex-wrap items-center justify-between gap-3 pb-4 text-xs text-[#A6AEC0]/75">
            <span>
              {isDemoMode
                ? 'Demo mode is isolated from your local browser storage.'
                : 'All study data is stored locally in this browser.'}
            </span>
            <button
              type="button"
              onClick={onReplayIntro}
              className="rounded-full px-2.5 py-1 transition-colors hover:text-[#F4F5FC]"
            >
              Replay opening animation
            </button>
          </footer>
        </div>
      </div>

      <SessionModal
        isOpen={sessionModalOpen}
        editingSession={editingSession}
        defaultSubject={defaultSubject}
        defaultDate={defaultDate}
        subjects={preferences.subjects}
        reducedMotion={reducedMotion}
        onClose={() => {
          setSessionModalOpen(false);
          setEditingSession(null);
          setDefaultSubject(null);
          setDefaultDate(null);
        }}
        onSubmit={handleSessionSubmit}
      />

      <PreferencesModal
        isOpen={prefsModalOpen}
        preferences={preferences}
        reducedMotion={reducedMotion}
        onClose={() => setPrefsModalOpen(false)}
        onSave={(next) => {
          onSavePreferences(next);
          showToast('Study preferences saved.');
        }}
        onResetAll={() => {
          setPrefsModalOpen(false);
          setConfirmResetOpen(true);
        }}
      />

      <ConfirmDialog
        isOpen={pendingDeleteId !== null}
        title="Delete study session?"
        description="This will remove the session from your history and immediately recalculate your dashboard totals and alerts."
        confirmLabel="Delete Session"
        reducedMotion={reducedMotion}
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) {
            onDeleteSession(pendingDeleteId);
            showToast('Study session deleted.', 'info');
          }
          setPendingDeleteId(null);
        }}
      />

      <ConfirmDialog
        isOpen={confirmResetOpen}
        title="Reset all local StudySprint data?"
        description="This clears your local profile, tracked subjects, weekly goal, and all saved study sessions from this browser."
        confirmLabel="Reset Everything"
        reducedMotion={reducedMotion}
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          setConfirmResetOpen(false);
          onResetAll();
        }}
      />

      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={handleSelectSection}
        onLogSession={() => openAddModal()}
      />

      {dueBlock && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-40 flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-[#77A8FF]/35 bg-[#0C101E]/95 px-4 py-3 text-xs shadow-2xl backdrop-blur-xl"
        >
          <div>
            <p className="font-semibold text-[#F4F5FC]">
              Scheduled: {dueBlock.subject} ({dueBlock.durationMinutes}m)
            </p>
            <p className="text-[#A6AEC0]">
              {dueBlock.startTime}
              {dueBlock.topic ? ` · ${dueBlock.topic}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <GlassButton
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                dismissDueBlock();
                setActiveSection('timer');
              }}
            >
              Start
            </GlassButton>
            <GlassButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={dismissDueBlock}
            >
              Dismiss
            </GlassButton>
          </div>
        </div>
      )}

      <NotificationCenter
        alerts={activeAlerts}
        toasts={toasts}
        history={toastHistory}
        prefs={preferences.notificationPrefs}
        reducedMotion={reducedMotion}
        onDismissToast={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
        onDismissAlert={(id) =>
          setDismissedAlertIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
        }
        onSnoozeAlert={(id) => {
          const now = Date.now();
          setNowMs(now);
          setSnoozedAlerts((prev) => ({ ...prev, [id]: now + 3600_000 }));
          showToast('Alert snoozed for 1 hour.', 'info');
        }}
        onClearAll={() => {
          setToasts([]);
          setToastHistory([]);
          setDismissedAlertIds(rawAlerts.map((a) => a.id));
        }}
      />
    </motion.div>
  );
};

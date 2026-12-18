import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LogOut,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Timer,
} from 'lucide-react';
import { StudySprintLogo } from '../branding/StudySprintLogo';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { ConfirmDialog } from '../glass/ConfirmDialog';
import { ToastMessage, ToastNotification } from '../glass/ToastNotification';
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
import { FocusTimerModal } from './FocusTimerModal';
import {
  diffDaysBetween,
  generateSmartAlerts,
  getLast7DaysMinutes,
  getStudyStreak,
  getSubjectBreakdown,
  getTodayMinutes,
  getWeakestSubject,
  getWeeklyGoalProgress,
  toLocalDateString,
} from '../../utils/studyStats';
import type { StudentPreferences, StudySession } from '../../types/study';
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
  onEnterDemo: () => void;
  onExitDemo: () => void;
  onSavePreferences: (next: {
    displayName: string;
    subjects: string[];
    weeklyHoursGoal: number | null;
    skipIntroOnReturn: boolean;
  }) => void;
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
  onEnterDemo,
  onExitDemo,
  onSavePreferences,
  onResetAll,
  onBackToEntry,
  onReplayIntro,
}) => {
  const [activeSection, setActiveSection] =
    useState<DashboardSection>('overview');
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [defaultSubject, setDefaultSubject] = useState<string | null>(null);
  const [prefsModalOpen, setPrefsModalOpen] = useState(false);
  const [focusTimerOpen, setFocusTimerOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (text: string, tone: 'success' | 'info' = 'success') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: String(Date.now()), text, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3200);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const todayStr = toLocalDateString();

  const todayMinutes = useMemo(() => getTodayMinutes(sessions), [sessions]);

  const last7DaysMinutes = useMemo(
    () => getLast7DaysMinutes(sessions),
    [sessions]
  );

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

  const alerts = useMemo(
    () =>
      generateSmartAlerts(
        sessions,
        preferences.subjects,
        preferences.weeklyHoursGoal
      ),
    [sessions, preferences.subjects, preferences.weeklyHoursGoal]
  );

  const openAddModal = (subjectOverride?: string) => {
    setEditingSession(null);
    setDefaultSubject(subjectOverride ?? null);
    setSessionModalOpen(true);
  };

  const openEditModal = (session: StudySession) => {
    setEditingSession(session);
    setDefaultSubject(null);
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

  return (
    <motion.div
      className="relative z-20 min-h-screen w-full px-4 py-6 sm:px-6 lg:px-8"
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: reducedMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto flex max-w-[1260px] flex-col gap-6 lg:flex-row lg:items-start">
        <GlassSidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onOpenPreferences={() => setPrefsModalOpen(true)}
          onBackToEntry={onBackToEntry}
        />

        <div className="min-w-0 flex-1 space-y-6">
          {/* Top Glass Header */}
          <header>
            <GlassSurface variant="panel" className="px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="lg:hidden">
                    <StudySprintLogo size={28} activated />
                  </div>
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
                    onClick={() => setFocusTimerOpen(true)}
                  >
                    <Timer className="h-3.5 w-3.5 text-[#77A8FF]" />
                    <span>Focus Timer</span>
                  </GlassButton>
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setPrefsModalOpen(true)}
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

          {/* Isolated Demo Mode Banner */}
          {isDemoMode && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/12 px-4 py-3 text-xs text-amber-100">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                <span>
                  <strong>Demo Mode Active:</strong> Exploring isolated sample data. Your real localStorage records are untouched.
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

          <AnimatePresence mode="wait">
            {activeSection === 'overview' && (
              <motion.div
                key="section-overview"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0.1 : 0.24 }}
                className="space-y-6"
              >
                <SmartAlerts alerts={alerts} />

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

                <SubjectChart
                  breakdown={breakdown}
                  hasAnySessions={sessions.length > 0}
                  reducedMotion={reducedMotion}
                  onLogSession={() => openAddModal()}
                  onLoadSampleData={onEnterDemo}
                />

                {sessions.length > 0 && (
                  <NeglectedSubjects
                    sessions={sessions}
                    trackedSubjects={preferences.subjects}
                    reducedMotion={reducedMotion}
                    onQuickLogSubject={(subj) => openAddModal(subj)}
                  />
                )}

                <SessionHistory
                  sessions={sessions}
                  subjects={preferences.subjects}
                  reducedMotion={reducedMotion}
                  onAddSession={() => openAddModal()}
                  onEditSession={openEditModal}
                  onDeleteSession={(id) => setPendingDeleteId(id)}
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
                  onDeleteSession={(id) => setPendingDeleteId(id)}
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
                  onQuickLogSubject={(subj) => openAddModal(subj)}
                />
              </motion.div>
            )}
          </AnimatePresence>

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

      {/* Add / Edit Session Modal */}
      <SessionModal
        isOpen={sessionModalOpen}
        editingSession={editingSession}
        defaultSubject={defaultSubject}
        subjects={preferences.subjects}
        reducedMotion={reducedMotion}
        onClose={() => {
          setSessionModalOpen(false);
          setEditingSession(null);
          setDefaultSubject(null);
        }}
        onSubmit={handleSessionSubmit}
      />

      {/* Preferences Modal */}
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

      {/* Sprint Focus Timer */}
      <FocusTimerModal
        isOpen={focusTimerOpen}
        subjects={preferences.subjects}
        reducedMotion={reducedMotion}
        onClose={() => setFocusTimerOpen(false)}
        onLogCompleted={(input) => {
          onAddSession(input);
          showToast(`Logged ${input.durationMinutes}m sprint for ${input.subject}.`);
        }}
      />

      {/* Delete Session Confirmation */}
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

      {/* Reset All Data Confirmation */}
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

      <ToastNotification
        toast={toast}
        reducedMotion={reducedMotion}
        onDismiss={() => setToast(null)}
      />
    </motion.div>
  );
};

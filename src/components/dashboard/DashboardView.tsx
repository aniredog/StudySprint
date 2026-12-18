import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  LogOut,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Trash2,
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
import { DashboardSection, GlassSidebar } from './GlassSidebar';
import { SessionHistory } from '../sessions/SessionHistory';
import { SessionModal } from '../sessions/SessionModal';
import { PreferencesModal } from './PreferencesModal';
import { FocusTimerModal } from './FocusTimerModal';
import {
  diffDaysBetween,
  generateSmartAlerts,
  getLast7DaysMinutes,
  getSubjectBreakdown,
  getWeakestSubject,
  getWeeklyGoalProgress,
  toLocalDateString,
} from '../../utils/studyStats';
import type { StudentPreferences, StudySession } from '../../types/study';
import type { SessionInput } from '../../hooks/useStudySessions';

interface DashboardViewProps {
  preferences: StudentPreferences;
  sessions: StudySession[];
  hasSampleSessions: boolean;
  storageWarning: string | null;
  reducedMotion: boolean;
  onAddSession: (input: SessionInput) => void;
  onUpdateSession: (id: string, input: SessionInput) => void;
  onDeleteSession: (id: string) => void;
  onLoadSampleData: () => void;
  onClearSampleData: () => void;
  onSavePreferences: (next: {
    displayName: string;
    subjects: string[];
    weeklyHoursGoal: number;
    skipIntroOnReturn: boolean;
  }) => void;
  onResetAll: () => void;
  onBackToEntry: () => void;
  onReplayIntro: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  preferences,
  sessions,
  hasSampleSessions,
  storageWarning,
  reducedMotion,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
  onLoadSampleData,
  onClearSampleData,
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
                      {preferences.displayName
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
                    <span>Preferences</span>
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

          {hasSampleSessions && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
                <span>
                  Sample sessions are currently loaded for preview. Real sessions you add are saved separately.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClearSampleData();
                  showToast('Sample data cleared.', 'info');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/30 bg-amber-400/15 px-3 py-1.5 font-medium text-amber-100 transition-colors hover:bg-amber-400/25"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Sample Data</span>
              </button>
            </div>
          )}

          {activeSection === 'overview' && (
            <>
              <SmartAlerts alerts={alerts} />

              <DashboardMetrics
                last7DaysMinutes={last7DaysMinutes}
                last7DaysSessionCount={last7DaysSessionCount}
                weeklyGoal={weeklyGoal}
                weakestSubject={weakestSubject}
                reducedMotion={reducedMotion}
              />

              <SubjectChart
                breakdown={breakdown}
                hasAnySessions={sessions.length > 0}
                reducedMotion={reducedMotion}
                onLogSession={() => openAddModal()}
                onLoadSampleData={() => {
                  onLoadSampleData();
                  showToast('Sample sessions loaded for preview.', 'info');
                }}
              />

              <NeglectedSubjects
                sessions={sessions}
                trackedSubjects={preferences.subjects}
                reducedMotion={reducedMotion}
                onQuickLogSubject={(subj) => openAddModal(subj)}
              />
            </>
          )}

          <SessionHistory
            sessions={sessions}
            subjects={preferences.subjects}
            reducedMotion={reducedMotion}
            onAddSession={() => openAddModal()}
            onEditSession={openEditModal}
            onDeleteSession={(id) => setPendingDeleteId(id)}
          />

          <footer className="flex flex-wrap items-center justify-between gap-3 pb-4 text-xs text-[#A6AEC0]/75">
            <span>All study data is stored locally in this browser.</span>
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

      {/* Sprint Focus Timer (Optional Bonus) */}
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
        description="This will remove the session from your local history and immediately recalculate your dashboard totals and alerts."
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

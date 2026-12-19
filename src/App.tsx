import React, { Suspense, lazy, useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AmbientBackground } from './components/atmosphere/AmbientBackground';
import { IntroSequence } from './components/animation/IntroSequence';
import { WelcomeScreen } from './components/welcome/WelcomeScreen';
import { useIntroSequence } from './hooks/useIntroSequence';
import { usePreferences } from './hooks/usePreferences';
import { SessionInput, useStudySessions } from './hooks/useStudySessions';
import { useReducedMotion } from './hooks/useReducedMotion';
import { createSampleSessions, DEMO_PREFERENCES } from './utils/studyStats';
import type { StudentPreferences, StudySession } from './types/study';

const OnboardingFlow = lazy(() =>
  import('./components/onboarding/OnboardingFlow').then((m) => ({
    default: m.OnboardingFlow,
  }))
);

const DashboardView = lazy(() =>
  import('./components/dashboard/DashboardView').then((m) => ({
    default: m.DashboardView,
  }))
);

type AppView = 'welcome' | 'onboarding' | 'dashboard';

export const App: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const {
    preferences,
    storageWarning: prefsWarning,
    savePreferences,
    updatePreferences,
    resetPreferences,
  } = usePreferences();

  const {
    sessions,
    storageWarning: sessionsWarning,
    addSession,
    updateSession,
    deleteSession,
    bulkDeleteSessions,
    clearAllSessions,
  } = useStudySessions();

  const { stage, isIntroActive, skipIntro, replayIntro } = useIntroSequence({
    reducedMotion,
    skipInitially: preferences.onboardingCompleted && preferences.skipIntroOnReturn,
  });

  const [view, setView] = useState<AppView>('welcome');
  const [onboardingNotice, setOnboardingNotice] = useState<string | null>(null);
  const [transitionSweep, setTransitionSweep] = useState(0);

  // Completely isolated in-memory Demo Mode state (never touches real localStorage)
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoPreferences, setDemoPreferences] =
    useState<StudentPreferences>(DEMO_PREFERENCES);
  const [demoSessions, setDemoSessions] = useState<StudySession[]>([]);

  const triggerSweep = () => setTransitionSweep((count) => count + 1);

  const handleSelectNewStudent = () => {
    setIsDemoMode(false);
    triggerSweep();
    setOnboardingNotice(null);
    setView('onboarding');
  };

  const handleSelectReturningStudent = () => {
    setIsDemoMode(false);
    triggerSweep();
    if (preferences.onboardingCompleted) {
      setOnboardingNotice(null);
      setView('dashboard');
      return;
    }

    setOnboardingNotice(
      'No saved local profile was found in this browser yet — set up your study space below.'
    );
    setView('onboarding');
  };

  const handleExploreDemo = () => {
    triggerSweep();
    setDemoPreferences(DEMO_PREFERENCES);
    setDemoSessions(createSampleSessions(DEMO_PREFERENCES.subjects));
    setIsDemoMode(true);
    setOnboardingNotice(null);
    setView('dashboard');
  };

  const handleExitDemo = () => {
    triggerSweep();
    setIsDemoMode(false);
    setDemoSessions([]);
    setView(preferences.onboardingCompleted ? 'dashboard' : 'welcome');
  };

  const handleAddSession = useCallback(
    (input: SessionInput) => {
      if (isDemoMode) {
        const now = new Date().toISOString();
        const created: StudySession = {
          id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          date: input.date,
          subject: input.subject.trim(),
          durationMinutes: Math.round(input.durationMinutes),
          confidence: input.confidence,
          notes: input.notes?.trim() || undefined,
          attachments: input.attachments,
          isSample: true,
          createdAt: now,
          updatedAt: now,
        };
        setDemoSessions((prev) => [created, ...prev]);
        return;
      }

      // Automatically register custom subjects into tracked preferences if new
      if (!preferences.subjects.includes(input.subject.trim())) {
        savePreferences({
          displayName: preferences.displayName,
          subjects: [...preferences.subjects, input.subject.trim()],
          weeklyHoursGoal: preferences.weeklyHoursGoal,
        });
      }
      addSession(input);
    },
    [isDemoMode, preferences, savePreferences, addSession]
  );

  const handleUpdateSession = useCallback(
    (id: string, input: SessionInput) => {
      if (isDemoMode) {
        const now = new Date().toISOString();
        setDemoSessions((prev) =>
          prev.map((s) =>
            s.id === id
              ? {
                  ...s,
                  date: input.date,
                  subject: input.subject.trim(),
                  durationMinutes: Math.round(input.durationMinutes),
                  confidence: input.confidence,
                  notes: input.notes?.trim() || undefined,
                  attachments: input.attachments,
                  updatedAt: now,
                }
              : s
          )
        );
        return;
      }

      if (!preferences.subjects.includes(input.subject.trim())) {
        savePreferences({
          displayName: preferences.displayName,
          subjects: [...preferences.subjects, input.subject.trim()],
          weeklyHoursGoal: preferences.weeklyHoursGoal,
        });
      }
      updateSession(id, input);
    },
    [isDemoMode, preferences, savePreferences, updateSession]
  );

  const handleDeleteSession = useCallback(
    (id: string) => {
      if (isDemoMode) {
        setDemoSessions((prev) => prev.filter((s) => s.id !== id));
        return;
      }
      deleteSession(id);
    },
    [isDemoMode, deleteSession]
  );

  const handleBulkDeleteSessions = useCallback(
    (ids: string[]) => {
      if (isDemoMode) {
        const set = new Set(ids);
        setDemoSessions((prev) => prev.filter((s) => !set.has(s.id)));
        return;
      }
      bulkDeleteSessions(ids);
    },
    [isDemoMode, bulkDeleteSessions]
  );

  const handleSavePreferences = useCallback(
    (next: {
      displayName: string;
      subjects: string[];
      weeklyHoursGoal: number | null;
      skipIntroOnReturn?: boolean;
    }) => {
      if (isDemoMode) {
        setDemoPreferences((prev) => ({
          ...prev,
          displayName: next.displayName.trim(),
          subjects: next.subjects,
          weeklyHoursGoal: next.weeklyHoursGoal,
        }));
        return;
      }
      savePreferences(next);
    },
    [isDemoMode, savePreferences]
  );

  const handleUpdatePreferences = useCallback(
    (partial: Partial<StudentPreferences>) => {
      if (isDemoMode) {
        setDemoPreferences((prev) => ({
          ...prev,
          ...partial,
          updatedAt: new Date().toISOString(),
        }));
        return;
      }
      updatePreferences(partial);
    },
    [isDemoMode, updatePreferences]
  );

  const handleBackToWelcome = () => {
    triggerSweep();
    setIsDemoMode(false);
    setOnboardingNotice(null);
    setView('welcome');
  };

  const handleResetAll = () => {
    setIsDemoMode(false);
    resetPreferences();
    clearAllSessions();
    triggerSweep();
    setOnboardingNotice(null);
    setView('welcome');
  };

  const handleReplayIntro = () => {
    setIsDemoMode(false);
    setOnboardingNotice(null);
    setView('welcome');
    replayIntro();
  };

  const backgroundIntensity =
    stage === 'atmosphere'
      ? 'subtle'
      : stage === 'transition'
        ? 'expanded'
        : 'normal';

  const sweepKey =
    stage === 'transition'
      ? 'intro-handoff'
      : transitionSweep > 0
        ? transitionSweep
        : undefined;

  const activePreferences = isDemoMode ? demoPreferences : preferences;
  const activeSessions = isDemoMode ? demoSessions : sessions;
  const effectiveReducedMotion =
    reducedMotion || activePreferences.effects.animationIntensity === 'minimal';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#04050B] text-[#F4F5FC]">
      <AmbientBackground
        intensity={backgroundIntensity}
        sweepKey={sweepKey}
        reducedMotion={effectiveReducedMotion}
        theme={activePreferences.theme}
        effects={activePreferences.effects}
      />

      <Suspense fallback={<div className="relative z-20 min-h-screen" />}>
        <AnimatePresence mode="wait">
          {isIntroActive ? (
            <IntroSequence key="intro" stage={stage} onSkip={skipIntro} />
          ) : view === 'welcome' ? (
            <WelcomeScreen
              key="welcome"
              preferences={preferences}
              reducedMotion={effectiveReducedMotion}
              onSelectNewStudent={handleSelectNewStudent}
              onSelectReturningStudent={handleSelectReturningStudent}
              onExploreSample={handleExploreDemo}
              onReplayIntro={handleReplayIntro}
            />
          ) : view === 'onboarding' ? (
            <OnboardingFlow
              key="onboarding"
              initialStep="preferences"
              noticeMessage={onboardingNotice}
              preferences={preferences}
              storageWarning={prefsWarning}
              reducedMotion={effectiveReducedMotion}
              onSave={(next) => {
                setOnboardingNotice(null);
                savePreferences(next);
              }}
              onEnterDashboard={() => {
                triggerSweep();
                setView('dashboard');
              }}
              onBackToWelcome={handleBackToWelcome}
              onResetPreferences={handleResetAll}
              onReplayIntro={handleReplayIntro}
            />
          ) : (
            <DashboardView
              key={isDemoMode ? 'dashboard-demo' : 'dashboard-real'}
              preferences={activePreferences}
              sessions={activeSessions}
              isDemoMode={isDemoMode}
              storageWarning={isDemoMode ? null : prefsWarning || sessionsWarning}
              reducedMotion={effectiveReducedMotion}
              onAddSession={handleAddSession}
              onUpdateSession={handleUpdateSession}
              onDeleteSession={handleDeleteSession}
              onBulkDeleteSessions={handleBulkDeleteSessions}
              onEnterDemo={handleExploreDemo}
              onExitDemo={handleExitDemo}
              onSavePreferences={handleSavePreferences}
              onUpdatePreferences={handleUpdatePreferences}
              onResetAll={handleResetAll}
              onBackToEntry={handleBackToWelcome}
              onReplayIntro={handleReplayIntro}
            />
          )}
        </AnimatePresence>
      </Suspense>
    </div>
  );
};

export default App;

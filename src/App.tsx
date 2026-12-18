import React, { Suspense, lazy, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AmbientBackground } from './components/atmosphere/AmbientBackground';
import { IntroSequence } from './components/animation/IntroSequence';
import { WelcomeScreen } from './components/welcome/WelcomeScreen';
import { useIntroSequence } from './hooks/useIntroSequence';
import { usePreferences } from './hooks/usePreferences';
import { useStudySessions } from './hooks/useStudySessions';
import { useReducedMotion } from './hooks/useReducedMotion';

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
    resetPreferences,
  } = usePreferences();

  const {
    sessions,
    hasSampleSessions,
    storageWarning: sessionsWarning,
    addSession,
    updateSession,
    deleteSession,
    loadSampleData,
    clearSampleData,
    clearAllSessions,
  } = useStudySessions();

  const { stage, isIntroActive, skipIntro, replayIntro } = useIntroSequence({
    reducedMotion,
    skipInitially: preferences.onboardingCompleted && preferences.skipIntroOnReturn,
  });

  const [view, setView] = useState<AppView>('welcome');
  const [onboardingNotice, setOnboardingNotice] = useState<string | null>(null);
  const [transitionSweep, setTransitionSweep] = useState(0);

  const triggerSweep = () => setTransitionSweep((count) => count + 1);

  const handleSelectNewStudent = () => {
    triggerSweep();
    setOnboardingNotice(null);
    setView('onboarding');
  };

  const handleSelectReturningStudent = () => {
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

  const handleExploreSample = () => {
    triggerSweep();
    if (!preferences.onboardingCompleted) {
      savePreferences({
        displayName: '',
        subjects: ['Mathematics', 'Computer Science', 'Physics'],
        weeklyHoursGoal: 15,
      });
      loadSampleData(['Mathematics', 'Computer Science', 'Physics']);
    } else if (sessions.length === 0) {
      loadSampleData(preferences.subjects);
    }
    setOnboardingNotice(null);
    setView('dashboard');
  };

  const handleBackToWelcome = () => {
    triggerSweep();
    setOnboardingNotice(null);
    setView('welcome');
  };

  const handleResetAll = () => {
    resetPreferences();
    clearAllSessions();
    triggerSweep();
    setOnboardingNotice(null);
    setView('welcome');
  };

  const handleReplayIntro = () => {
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

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#080A12] text-[#F4F5FC]">
      <AmbientBackground
        intensity={backgroundIntensity}
        sweepKey={sweepKey}
        reducedMotion={reducedMotion}
      />

      <Suspense fallback={<div className="relative z-20 min-h-screen" />}>
        <AnimatePresence mode="wait">
          {isIntroActive ? (
            <IntroSequence key="intro" stage={stage} onSkip={skipIntro} />
          ) : view === 'welcome' ? (
            <WelcomeScreen
              key="welcome"
              preferences={preferences}
              reducedMotion={reducedMotion}
              onSelectNewStudent={handleSelectNewStudent}
              onSelectReturningStudent={handleSelectReturningStudent}
              onExploreSample={handleExploreSample}
              onReplayIntro={handleReplayIntro}
            />
          ) : view === 'onboarding' ? (
            <OnboardingFlow
              key="onboarding"
              initialStep="preferences"
              noticeMessage={onboardingNotice}
              preferences={preferences}
              storageWarning={prefsWarning}
              reducedMotion={reducedMotion}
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
              key="dashboard"
              preferences={preferences}
              sessions={sessions}
              hasSampleSessions={hasSampleSessions}
              storageWarning={prefsWarning || sessionsWarning}
              reducedMotion={reducedMotion}
              onAddSession={addSession}
              onUpdateSession={updateSession}
              onDeleteSession={deleteSession}
              onLoadSampleData={() => loadSampleData(preferences.subjects)}
              onClearSampleData={clearSampleData}
              onSavePreferences={savePreferences}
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

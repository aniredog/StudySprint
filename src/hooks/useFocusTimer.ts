import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  appendDistractionEvent,
  loadTimerState,
  persistTimerState,
} from '../services/storage';
import {
  playBreakStartSong,
  playFocusCompleteSong,
  playReminderChime,
} from '../utils/soundEngine';
import { toLocalDateString } from '../utils/studyStats';
import type {
  ConfidenceRating,
  EmergencyExitReason,
  TimerKind,
  TimerPersistedState,
} from '../types/study';
import type { SessionInput } from './useStudySessions';

export interface RecoveryCandidate {
  subject: string;
  sessionName: string;
  timerKind: TimerKind;
  elapsedMinutes: number;
  elapsedSeconds: number;
  wasCompletedWhileAway: boolean;
}

export interface FocusGuardPrompt {
  awaySeconds: number;
}

export interface TimerCompletionNotice {
  id: number;
  mode: TimerPersistedState['mode'];
  subject: string;
  sessionName: string;
  durationMinutes: number;
  tags: string[];
  autoStartedNext: boolean;
}

export interface TimerMachineState {
  timer: TimerPersistedState;
  lastCompletion: TimerCompletionNotice | null;
}

export type TimerAction =
  | { type: 'START'; nowMs: number }
  | { type: 'PAUSE'; nowMs: number }
  | { type: 'RESET' }
  | { type: 'TICK'; nowMs: number }
  | { type: 'SWITCH_MODE'; mode: TimerPersistedState['mode'] }
  | { type: 'SWITCH_KIND'; timerKind: TimerKind }
  | { type: 'ADD_LAP'; nowMs: number }
  | { type: 'FINISH_STOPWATCH'; nowMs: number }
  | {
      type: 'SET_DURATION';
      mode: TimerPersistedState['mode'];
      minutes: number;
    }
  | {
      type: 'APPLY_PRESET';
      focusMinutes: number;
      shortBreakMinutes: number;
      longBreakMinutes: number;
      totalRounds: number;
    }
  | { type: 'UPDATE_META'; patch: Partial<TimerPersistedState> }
  | { type: 'EMERGENCY_EXIT' }
  | { type: 'INCREMENT_INTERRUPTION' }
  | { type: 'CLEAR_COMPLETION' };

export const DEFAULT_TIMER_STATE: TimerPersistedState = {
  sessionName: 'Deep Focus Sprint',
  subject: 'Mathematics',
  timerKind: 'pomodoro',
  mode: 'focus',
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  appearance: 'orbital',
  ambientSound: 'none',
  soundEnabled: true,
  isRunning: false,
  startedAtMs: null,
  endTimeMs: null,
  remainingSeconds: 25 * 60,
  elapsedSeconds: 0,
  stopwatchLaps: [],
  totalRounds: 4,
  currentRound: 1,
  autoStartNext: true,
  strictMode: false,
  focusGuardEnabled: true,
  focusGuardGraceSeconds: 8,
  sessionTags: [],
  interruptionCount: 0,
  lastHeartbeatMs: null,
};

export function getDurationSecondsForMode(
  state: Pick<
    TimerPersistedState,
    'mode' | 'focusMinutes' | 'shortBreakMinutes' | 'longBreakMinutes'
  >
): number {
  if (state.mode === 'focus') return state.focusMinutes * 60;
  if (state.mode === 'short-break') return state.shortBreakMinutes * 60;
  return state.longBreakMinutes * 60;
}

export function normalizeTimerState(
  saved: Partial<TimerPersistedState> | null,
  defaultSubject: string
): TimerPersistedState {
  if (!saved) {
    return {
      ...DEFAULT_TIMER_STATE,
      subject: defaultSubject || DEFAULT_TIMER_STATE.subject,
    };
  }
  return {
    ...DEFAULT_TIMER_STATE,
    ...saved,
    subject: saved.subject || defaultSubject || DEFAULT_TIMER_STATE.subject,
    timerKind: saved.timerKind ?? 'pomodoro',
    elapsedSeconds: saved.elapsedSeconds ?? 0,
    stopwatchLaps: Array.isArray(saved.stopwatchLaps) ? saved.stopwatchLaps : [],
    sessionTags: Array.isArray(saved.sessionTags) ? saved.sessionTags : [],
    interruptionCount: saved.interruptionCount ?? 0,
    focusGuardEnabled: saved.focusGuardEnabled ?? true,
    focusGuardGraceSeconds: saved.focusGuardGraceSeconds ?? 8,
    strictMode: saved.strictMode ?? false,
  };
}

export function detectRecoveryCandidate(
  saved: TimerPersistedState | null,
  nowMs: number
): RecoveryCandidate | null {
  if (!saved || !saved.isRunning) return null;

  const kind = saved.timerKind ?? 'pomodoro';
  if (kind === 'stopwatch') {
    const baseElapsed = saved.elapsedSeconds ?? 0;
    const extra = saved.startedAtMs
      ? Math.max(0, Math.floor((nowMs - saved.startedAtMs) / 1000))
      : 0;
    const totalElapsed = baseElapsed + extra;
    if (totalElapsed < 60) return null;
    return {
      subject: saved.subject,
      sessionName: saved.sessionName,
      timerKind: 'stopwatch',
      elapsedSeconds: totalElapsed,
      elapsedMinutes: Math.max(1, Math.round(totalElapsed / 60)),
      wasCompletedWhileAway: false,
    };
  }

  if (!saved.endTimeMs || saved.mode !== 'focus') return null;
  const totalSecs = getDurationSecondsForMode(saved);
  const left = Math.max(0, Math.ceil((saved.endTimeMs - nowMs) / 1000));
  const elapsedSeconds = Math.max(0, totalSecs - left);
  if (elapsedSeconds < 60 && left > 0) return null;

  return {
    subject: saved.subject,
    sessionName: saved.sessionName,
    timerKind: kind,
    elapsedSeconds,
    elapsedMinutes: Math.max(1, Math.round(elapsedSeconds / 60)),
    wasCompletedWhileAway: left === 0,
  };
}

export function timerReducer(
  machine: TimerMachineState,
  action: TimerAction
): TimerMachineState {
  const prev = machine.timer;
  const kind = prev.timerKind ?? 'pomodoro';

  switch (action.type) {
    case 'CLEAR_COMPLETION':
      return { ...machine, lastCompletion: null };

    case 'START': {
      if (prev.isRunning) return machine;
      if (kind === 'stopwatch') {
        return {
          ...machine,
          timer: {
            ...prev,
            isRunning: true,
            startedAtMs: action.nowMs,
            endTimeMs: null,
            lastHeartbeatMs: action.nowMs,
          },
        };
      }
      const modeTotal = getDurationSecondsForMode(prev);
      const secs = prev.remainingSeconds > 0 ? prev.remainingSeconds : modeTotal;
      return {
        ...machine,
        timer: {
          ...prev,
          isRunning: true,
          remainingSeconds: secs,
          startedAtMs: prev.startedAtMs ?? action.nowMs,
          endTimeMs: action.nowMs + secs * 1000,
          lastHeartbeatMs: action.nowMs,
        },
      };
    }

    case 'PAUSE': {
      if (!prev.isRunning) return machine;
      if (kind === 'stopwatch') {
        const delta = prev.startedAtMs
          ? Math.max(0, Math.floor((action.nowMs - prev.startedAtMs) / 1000))
          : 0;
        return {
          ...machine,
          timer: {
            ...prev,
            isRunning: false,
            startedAtMs: null,
            elapsedSeconds: (prev.elapsedSeconds ?? 0) + delta,
            lastHeartbeatMs: action.nowMs,
          },
        };
      }
      const left = prev.endTimeMs
        ? Math.max(0, Math.ceil((prev.endTimeMs - action.nowMs) / 1000))
        : prev.remainingSeconds;
      return {
        ...machine,
        timer: {
          ...prev,
          isRunning: false,
          endTimeMs: null,
          remainingSeconds: left,
          lastHeartbeatMs: action.nowMs,
        },
      };
    }

    case 'RESET': {
      const modeTotal = getDurationSecondsForMode(prev);
      return {
        ...machine,
        timer: {
          ...prev,
          isRunning: false,
          startedAtMs: null,
          endTimeMs: null,
          remainingSeconds: modeTotal,
          elapsedSeconds: 0,
          stopwatchLaps: [],
          interruptionCount: 0,
          lastHeartbeatMs: null,
        },
      };
    }

    case 'EMERGENCY_EXIT': {
      const modeTotal = getDurationSecondsForMode(prev);
      return {
        ...machine,
        timer: {
          ...prev,
          isRunning: false,
          startedAtMs: null,
          endTimeMs: null,
          remainingSeconds: modeTotal,
          elapsedSeconds: 0,
          stopwatchLaps: [],
          strictMode: false,
          lastHeartbeatMs: null,
        },
      };
    }

    case 'INCREMENT_INTERRUPTION':
      return {
        ...machine,
        timer: {
          ...prev,
          interruptionCount: (prev.interruptionCount ?? 0) + 1,
        },
      };

    case 'ADD_LAP': {
      if (kind !== 'stopwatch') return machine;
      const runningDelta =
        prev.isRunning && prev.startedAtMs
          ? Math.max(0, Math.floor((action.nowMs - prev.startedAtMs) / 1000))
          : 0;
      const totalElapsed = (prev.elapsedSeconds ?? 0) + runningDelta;
      if (totalElapsed <= 0) return machine;
      return {
        ...machine,
        timer: {
          ...prev,
          stopwatchLaps: [...(prev.stopwatchLaps ?? []), totalElapsed],
        },
      };
    }

    case 'FINISH_STOPWATCH': {
      if (kind !== 'stopwatch') return machine;
      const runningDelta =
        prev.isRunning && prev.startedAtMs
          ? Math.max(0, Math.floor((action.nowMs - prev.startedAtMs) / 1000))
          : 0;
      const totalElapsed = (prev.elapsedSeconds ?? 0) + runningDelta;
      const durationMinutes = Math.max(1, Math.round(totalElapsed / 60));
      const completion: TimerCompletionNotice | null =
        totalElapsed >= 60
          ? {
              id: action.nowMs,
              mode: 'focus',
              subject: prev.subject,
              sessionName: prev.sessionName || 'Stopwatch Study',
              durationMinutes,
              tags: prev.sessionTags ?? [],
              autoStartedNext: false,
            }
          : null;
      return {
        timer: {
          ...prev,
          isRunning: false,
          startedAtMs: null,
          endTimeMs: null,
          elapsedSeconds: 0,
          stopwatchLaps: [],
          interruptionCount: 0,
          lastHeartbeatMs: null,
        },
        lastCompletion: completion,
      };
    }

    case 'TICK': {
      if (!prev.isRunning) return machine;

      if (kind === 'stopwatch') {
        if (!prev.startedAtMs) return machine;
        return {
          ...machine,
          timer: {
            ...prev,
            lastHeartbeatMs: action.nowMs,
          },
        };
      }

      if (!prev.endTimeMs) return machine;
      const left = Math.max(0, Math.ceil((prev.endTimeMs - action.nowMs) / 1000));
      if (left > 0) {
        if (left === prev.remainingSeconds) return machine;
        return {
          ...machine,
          timer: {
            ...prev,
            remainingSeconds: left,
            lastHeartbeatMs: action.nowMs,
          },
        };
      }

      // Countdown reached zero
      const totalRounds = prev.totalRounds ?? 4;
      const currentRound = prev.currentRound ?? 1;
      const autoStart = kind === 'pomodoro' && (prev.autoStartNext ?? true);
      const completedDuration =
        prev.mode === 'focus'
          ? prev.focusMinutes
          : prev.mode === 'short-break'
            ? prev.shortBreakMinutes
            : prev.longBreakMinutes;

      const completion: TimerCompletionNotice = {
        id: action.nowMs,
        mode: prev.mode,
        subject: prev.subject,
        sessionName: prev.sessionName || 'Focus Sprint',
        durationMinutes: completedDuration,
        tags: prev.sessionTags ?? [],
        autoStartedNext: autoStart,
      };

      if (prev.mode === 'focus' && autoStart) {
        const isFinalRound = currentRound >= totalRounds;
        const nextMode = isFinalRound ? 'long-break' : 'short-break';
        const nextMins = isFinalRound ? prev.longBreakMinutes : prev.shortBreakMinutes;
        return {
          timer: {
            ...prev,
            mode: nextMode,
            isRunning: true,
            startedAtMs: action.nowMs,
            endTimeMs: action.nowMs + nextMins * 60 * 1000,
            remainingSeconds: nextMins * 60,
            interruptionCount: 0,
            lastHeartbeatMs: action.nowMs,
          },
          lastCompletion: completion,
        };
      }

      if (prev.mode !== 'focus' && autoStart) {
        const nextRound = currentRound >= totalRounds ? 1 : currentRound + 1;
        const nextMins = prev.focusMinutes;
        const shouldAutoRun = prev.mode === 'short-break';
        return {
          timer: {
            ...prev,
            mode: 'focus',
            currentRound: nextRound,
            isRunning: shouldAutoRun,
            startedAtMs: shouldAutoRun ? action.nowMs : null,
            endTimeMs: shouldAutoRun ? action.nowMs + nextMins * 60 * 1000 : null,
            remainingSeconds: nextMins * 60,
            interruptionCount: 0,
            lastHeartbeatMs: shouldAutoRun ? action.nowMs : null,
          },
          lastCompletion: completion,
        };
      }

      return {
        timer: {
          ...prev,
          isRunning: false,
          startedAtMs: null,
          endTimeMs: null,
          remainingSeconds: 0,
          interruptionCount: 0,
          lastHeartbeatMs: null,
        },
        lastCompletion: completion,
      };
    }

    case 'SWITCH_MODE': {
      const nextState: TimerPersistedState = {
        ...prev,
        mode: action.mode,
        isRunning: false,
        startedAtMs: null,
        endTimeMs: null,
        remainingSeconds: getDurationSecondsForMode({
          ...prev,
          mode: action.mode,
        }),
      };
      return { ...machine, timer: nextState };
    }

    case 'SWITCH_KIND': {
      const nextMode = action.timerKind === 'stopwatch' ? 'focus' : prev.mode;
      const nextTotal = getDurationSecondsForMode({ ...prev, mode: nextMode });
      return {
        ...machine,
        timer: {
          ...prev,
          timerKind: action.timerKind,
          mode: nextMode,
          isRunning: false,
          startedAtMs: null,
          endTimeMs: null,
          remainingSeconds: nextTotal,
          elapsedSeconds: 0,
          stopwatchLaps: [],
        },
      };
    }

    case 'SET_DURATION': {
      const focusMinutes =
        action.mode === 'focus' ? action.minutes : prev.focusMinutes;
      const shortBreakMinutes =
        action.mode === 'short-break' ? action.minutes : prev.shortBreakMinutes;
      const longBreakMinutes =
        action.mode === 'long-break' ? action.minutes : prev.longBreakMinutes;
      const shouldUpdateRemaining = prev.mode === action.mode && !prev.isRunning;
      return {
        ...machine,
        timer: {
          ...prev,
          focusMinutes,
          shortBreakMinutes,
          longBreakMinutes,
          remainingSeconds: shouldUpdateRemaining
            ? action.minutes * 60
            : prev.remainingSeconds,
        },
      };
    }

    case 'APPLY_PRESET':
      return {
        ...machine,
        timer: {
          ...prev,
          timerKind: 'pomodoro',
          mode: 'focus',
          focusMinutes: action.focusMinutes,
          shortBreakMinutes: action.shortBreakMinutes,
          longBreakMinutes: action.longBreakMinutes,
          totalRounds: action.totalRounds,
          currentRound: 1,
          isRunning: false,
          startedAtMs: null,
          endTimeMs: null,
          remainingSeconds: action.focusMinutes * 60,
        },
      };

    case 'UPDATE_META':
      return {
        ...machine,
        timer: {
          ...prev,
          ...action.patch,
        },
      };

    default:
      return machine;
  }
}

interface UseFocusTimerOptions {
  subjects: string[];
  confidence: ConfidenceRating;
  onLogCompleted: (input: SessionInput) => void;
  onNotify: (msg: string) => void;
}

export function useFocusTimer({
  subjects,
  confidence,
  onLogCompleted,
  onNotify,
}: UseFocusTimerOptions) {
  const defaultSubject = subjects[0] ?? 'Mathematics';

  // Detect crash/restart recovery candidate once on mount before normalizing
  const [recoveryCandidate, setRecoveryCandidate] =
    useState<RecoveryCandidate | null>(() => {
      const saved = loadTimerState();
      if (!saved) return null;
      const normalized = normalizeTimerState(saved, defaultSubject);
      return detectRecoveryCandidate(normalized, Date.now());
    });

  const [machine, dispatch] = useReducer(
    timerReducer,
    undefined,
    (): TimerMachineState => {
      const saved = loadTimerState();
      const normalized = normalizeTimerState(saved, defaultSubject);
      const candidate = detectRecoveryCandidate(normalized, Date.now());
      // If a recovery candidate is waiting for user decision, pause in place until resolved
      if (candidate) {
        return {
          timer: {
            ...normalized,
            isRunning: false,
            startedAtMs: null,
            endTimeMs: null,
            remainingSeconds:
              candidate.timerKind === 'stopwatch'
                ? normalized.remainingSeconds
                : Math.max(
                    0,
                    getDurationSecondsForMode(normalized) - candidate.elapsedSeconds
                  ),
            elapsedSeconds:
              candidate.timerKind === 'stopwatch'
                ? candidate.elapsedSeconds
                : normalized.elapsedSeconds,
          },
          lastCompletion: null,
        };
      }
      return { timer: normalized, lastCompletion: null };
    }
  );

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [guardPrompt, setGuardPrompt] = useState<FocusGuardPrompt | null>(null);
  const leftTabAtRef = useRef<number | null>(null);
  const intentionalSwitchRef = useRef(false);

  // Persist authoritative timer state
  useEffect(() => {
    persistTimerState(machine.timer);
  }, [machine.timer]);

  // Authoritative tick loop (re-syncs on visibilitychange too)
  useEffect(() => {
    if (!machine.timer.isRunning) return;
    const step = () => {
      const now = Date.now();
      setNowMs(now);
      dispatch({ type: 'TICK', nowMs: now });
    };
    step();
    const id = window.setInterval(step, 500);
    return () => window.clearInterval(id);
  }, [machine.timer.isRunning]);

  // Handle completion side effects once per emitted completion notice
  const handledCompletionIdRef = useRef<number | null>(null);
  useEffect(() => {
    const notice = machine.lastCompletion;
    if (!notice || handledCompletionIdRef.current === notice.id) return;
    handledCompletionIdRef.current = notice.id;

    if (notice.mode === 'focus') {
      if (machine.timer.soundEnabled) playFocusCompleteSong(true);
      onLogCompleted({
        date: toLocalDateString(),
        subject: notice.subject || subjects[0] || 'General Study',
        durationMinutes: notice.durationMinutes,
        confidence,
        tags: notice.tags.length > 0 ? notice.tags : undefined,
        notes: `${notice.sessionName} (completed)`,
      });
      onNotify(
        `Completed ${notice.durationMinutes}m focus sprint for ${notice.subject}!`
      );
      if (notice.autoStartedNext && machine.timer.soundEnabled) {
        window.setTimeout(() => playBreakStartSong(true), 950);
      }
    } else {
      if (machine.timer.soundEnabled) playReminderChime(true);
      onNotify('Break complete — ready for your next focus sprint.');
    }

    dispatch({ type: 'CLEAR_COMPLETION' });
  }, [
    machine.lastCompletion,
    machine.timer.soundEnabled,
    confidence,
    onLogCompleted,
    onNotify,
    subjects,
  ]);

  // Focus Guard: distinguish intentional vs. accidental tab switching
  const {
    isRunning: timerRunning,
    mode: timerMode,
    focusGuardEnabled,
    focusGuardGraceSeconds,
    soundEnabled: timerSoundEnabled,
  } = machine.timer;

  useEffect(() => {
    if (!timerRunning || timerMode !== 'focus' || !focusGuardEnabled) {
      leftTabAtRef.current = null;
      return;
    }

    const graceMs = (focusGuardGraceSeconds ?? 8) * 1000;

    const handleLeave = () => {
      if (!leftTabAtRef.current) {
        leftTabAtRef.current = Date.now();
      }
    };

    const handleReturn = () => {
      const leftAt = leftTabAtRef.current;
      leftTabAtRef.current = null;
      if (!leftAt) return;

      const awayMs = Date.now() - leftAt;
      if (intentionalSwitchRef.current) {
        intentionalSwitchRef.current = false;
        appendDistractionEvent({
          source: 'focus-guard-intentional',
          target: 'tab-switch',
          durationSeconds: Math.round(awayMs / 1000),
        });
        return;
      }

      if (awayMs >= graceMs) {
        if (timerSoundEnabled) playReminderChime(true);
        setGuardPrompt({ awaySeconds: Math.round(awayMs / 1000) });
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        handleLeave();
      } else {
        handleReturn();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', handleLeave);
    window.addEventListener('focus', handleReturn);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', handleLeave);
      window.removeEventListener('focus', handleReturn);
    };
  }, [
    timerRunning,
    timerMode,
    focusGuardEnabled,
    focusGuardGraceSeconds,
    timerSoundEnabled,
  ]);

  const markIntentionalSwitch = useCallback(() => {
    intentionalSwitchRef.current = true;
  }, []);

  const classifyGuardPrompt = useCallback(
    (classification: 'accidental' | 'intentional') => {
      if (!guardPrompt) return;
      if (classification === 'accidental') {
        dispatch({ type: 'INCREMENT_INTERRUPTION' });
        appendDistractionEvent({
          source: 'focus-guard-accidental',
          target: 'tab-switch',
          durationSeconds: guardPrompt.awaySeconds,
        });
        onNotify(
          `Focus Guard logged a ${guardPrompt.awaySeconds}s distraction.`
        );
      } else {
        appendDistractionEvent({
          source: 'focus-guard-intentional',
          target: 'study-lookup',
          durationSeconds: guardPrompt.awaySeconds,
        });
      }
      setGuardPrompt(null);
    },
    [guardPrompt, onNotify]
  );

  const resolveRecovery = useCallback(
    (choice: 'resume' | 'log' | 'discard') => {
      if (!recoveryCandidate) return;
      if (choice === 'resume') {
        dispatch({ type: 'START', nowMs: Date.now() });
        onNotify(`Resumed "${recoveryCandidate.sessionName}".`);
      } else if (choice === 'log') {
        onLogCompleted({
          date: toLocalDateString(),
          subject: recoveryCandidate.subject || defaultSubject,
          durationMinutes: recoveryCandidate.elapsedMinutes,
          confidence,
          notes: `${recoveryCandidate.sessionName} (recovered)`,
        });
        dispatch({ type: 'RESET' });
        onNotify(
          `Recovered and logged ${recoveryCandidate.elapsedMinutes}m for ${recoveryCandidate.subject}.`
        );
      } else {
        dispatch({ type: 'RESET' });
        onNotify('Discarded interrupted session.');
      }
      setRecoveryCandidate(null);
    },
    [recoveryCandidate, defaultSubject, confidence, onLogCompleted, onNotify]
  );

  const emergencyExit = useCallback(
    (reason: EmergencyExitReason, customNote?: string) => {
      appendDistractionEvent({
        source: 'emergency-exit',
        target: machine.timer.subject,
        reason: customNote ? `${reason}: ${customNote}` : reason,
      });
      dispatch({ type: 'EMERGENCY_EXIT' });
      onNotify('Strict Mode exited. Reason recorded in Wellbeing telemetry.');
    },
    [machine.timer.subject, onNotify]
  );

  const stopwatchElapsedSeconds =
    (machine.timer.timerKind ?? 'pomodoro') === 'stopwatch'
      ? (machine.timer.elapsedSeconds ?? 0) +
        (machine.timer.isRunning && machine.timer.startedAtMs
          ? Math.max(0, Math.floor((nowMs - machine.timer.startedAtMs) / 1000))
          : 0)
      : 0;

  return {
    state: machine.timer,
    stopwatchElapsedSeconds,
    recoveryCandidate,
    guardPrompt,
    dispatch,
    resolveRecovery,
    classifyGuardPrompt,
    markIntentionalSwitch,
    emergencyExit,
  };
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { loadTimerState, persistTimerState } from '../../services/storage';
import { toLocalDateString } from '../../utils/studyStats';
import type { ConfidenceRating, TimerPersistedState } from '../../types/study';
import type { SessionInput } from '../../hooks/useStudySessions';

interface FocusTimerViewProps {
  subjects: string[];
  reducedMotion: boolean;
  onLogCompleted: (input: SessionInput) => void;
  onNotify: (msg: string) => void;
}

const DEFAULT_TIMER: TimerPersistedState = {
  sessionName: 'Deep Focus Sprint',
  subject: 'Mathematics',
  mode: 'focus',
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  appearance: 'orbital',
  ambientEffects: true,
  soundEnabled: true,
  isRunning: false,
  endTimeMs: null,
  remainingSeconds: 25 * 60,
};

function playCompletionChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  } catch {
    // Ignore audio context restrictions
  }
}

export const FocusTimerView: React.FC<FocusTimerViewProps> = ({
  subjects,
  reducedMotion,
  onLogCompleted,
  onNotify,
}) => {
  const [state, setState] = useState<TimerPersistedState>(() => {
    const saved = loadTimerState();
    if (!saved) {
      return {
        ...DEFAULT_TIMER,
        subject: subjects[0] ?? 'Mathematics',
      };
    }
    if (saved.isRunning && saved.endTimeMs) {
      const left = Math.max(0, Math.ceil((saved.endTimeMs - Date.now()) / 1000));
      return {
        ...saved,
        remainingSeconds: left,
        isRunning: left > 0,
      };
    }
    return saved;
  });

  const [confidence, setConfidence] = useState<ConfidenceRating>(4);
  const [immersive, setImmersive] = useState(false);
  const completedRef = useRef(false);

  const totalSecondsForMode =
    state.mode === 'focus'
      ? state.focusMinutes * 60
      : state.mode === 'short-break'
        ? state.shortBreakMinutes * 60
        : state.longBreakMinutes * 60;

  useEffect(() => {
    persistTimerState(state);
  }, [state]);

  const handleComplete = useCallback(
    (snapshot: TimerPersistedState) => {
      if (completedRef.current) return;
      completedRef.current = true;
      if (snapshot.soundEnabled) playCompletionChime();

      if (snapshot.mode === 'focus') {
        onLogCompleted({
          date: toLocalDateString(),
          subject: snapshot.subject || subjects[0] || 'General Study',
          durationMinutes: snapshot.focusMinutes,
          confidence,
          notes: `${snapshot.sessionName.trim() || 'Focus Sprint'} (completed)`,
        });
        onNotify(
          `Completed ${snapshot.focusMinutes}m focus sprint for ${snapshot.subject}!`
        );
      } else {
        onNotify('Break complete — ready for your next focus sprint.');
      }
    },
    [confidence, onLogCompleted, onNotify, subjects]
  );

  // Accurate wall-clock countdown (survives inactive browser tabs)
  useEffect(() => {
    if (!state.isRunning || !state.endTimeMs) {
      completedRef.current = false;
      return;
    }

    const tick = () => {
      const left = Math.max(0, Math.ceil((state.endTimeMs! - Date.now()) / 1000));
      if (left <= 0) {
        setState((prev) => {
          handleComplete(prev);
          return {
            ...prev,
            isRunning: false,
            endTimeMs: null,
            remainingSeconds: 0,
          };
        });
      } else {
        setState((prev) => ({ ...prev, remainingSeconds: left }));
      }
    };

    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [state.isRunning, state.endTimeMs, handleComplete]);

  useEffect(() => {
    if (!immersive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setImmersive(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [immersive]);

  const startOrResume = () => {
    completedRef.current = false;
    const secs =
      state.remainingSeconds > 0 ? state.remainingSeconds : totalSecondsForMode;
    setState((prev) => ({
      ...prev,
      remainingSeconds: secs,
      isRunning: true,
      endTimeMs: Date.now() + secs * 1000,
    }));
  };

  const pauseTimer = () => {
    setState((prev) => ({
      ...prev,
      isRunning: false,
      endTimeMs: null,
    }));
  };

  const stopAndReset = () => {
    // Abandoned sessions are never logged as completed study time
    setState((prev) => ({
      ...prev,
      isRunning: false,
      endTimeMs: null,
      remainingSeconds: totalSecondsForMode,
    }));
  };

  const switchMode = (mode: TimerPersistedState['mode']) => {
    const mins =
      mode === 'focus'
        ? state.focusMinutes
        : mode === 'short-break'
          ? state.shortBreakMinutes
          : state.longBreakMinutes;
    setState((prev) => ({
      ...prev,
      mode,
      isRunning: false,
      endTimeMs: null,
      remainingSeconds: mins * 60,
    }));
  };

  const minsText = String(Math.floor(state.remainingSeconds / 60)).padStart(2, '0');
  const secsText = String(state.remainingSeconds % 60).padStart(2, '0');
  const progress =
    totalSecondsForMode > 0
      ? 1 - state.remainingSeconds / totalSecondsForMode
      : 0;

  const radius = immersive ? 128 : 104;
  const box = immersive ? 300 : 250;
  const cx = box / 2;
  const circ = 2 * Math.PI * radius;
  const strokeDashoffset = circ * (1 - Math.min(1, Math.max(0, progress)));

  const statusLabel = state.isRunning
    ? state.mode === 'focus'
      ? 'Focusing'
      : 'On Break'
    : state.remainingSeconds === 0
      ? 'Completed'
      : state.remainingSeconds < totalSecondsForMode
        ? 'Paused'
        : 'Ready';

  const timerBody = (
    <div className="flex flex-col items-center">
      {/* Mode selector */}
      <div className="flex flex-wrap justify-center gap-2">
        {(
          [
            { id: 'focus', label: `Focus (${state.focusMinutes}m)` },
            { id: 'short-break', label: `Short Break (${state.shortBreakMinutes}m)` },
            { id: 'long-break', label: `Long Break (${state.longBreakMinutes}m)` },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => switchMode(m.id)}
            className={`rounded-xl px-3 py-1.5 font-mono text-xs transition-colors ${
              state.mode === m.id
                ? 'glass-chip-active text-[#F4F5FC]'
                : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Radial Clock */}
      <div className="relative my-6 flex items-center justify-center">
        {state.ambientEffects && !reducedMotion && state.isRunning && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-full opacity-55 blur-2xl"
            style={{
              background:
                state.mode === 'focus'
                  ? 'radial-gradient(circle, rgba(136,120,245,0.4), transparent 70%)'
                  : 'radial-gradient(circle, rgba(119,168,255,0.4), transparent 70%)',
            }}
          />
        )}

        <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`}>
          <defs>
            <linearGradient id="timer-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8878F5" />
              <stop offset="100%" stopColor="#77A8FF" />
            </linearGradient>
          </defs>

          {state.appearance === 'orbital' && (
            <ellipse
              cx={cx}
              cy={cx}
              rx={radius + 14}
              ry={radius - 28}
              transform={`rotate(-18 ${cx} ${cx})`}
              fill="none"
              stroke="rgba(119, 168, 255, 0.22)"
              strokeWidth="1"
            />
          )}

          <circle
            cx={cx}
            cy={cx}
            r={radius}
            fill={
              state.appearance === 'nebula'
                ? 'rgba(136, 120, 245, 0.08)'
                : 'rgba(8, 10, 18, 0.45)'
            }
            stroke="rgba(255, 255, 255, 0.1)"
            strokeWidth="10"
          />

          <circle
            cx={cx}
            cy={cx}
            r={radius}
            fill="none"
            stroke="url(#timer-grad)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={strokeDashoffset}
            transform={`rotate(-90 ${cx} ${cx})`}
            style={{ transition: 'stroke-dashoffset 0.35s linear' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#77A8FF]">
            {statusLabel}
          </span>
          <span className="mt-2 font-mono text-4xl font-semibold tracking-tight text-[#F4F5FC] sm:text-5xl">
            {minsText}:{secsText}
          </span>
          <span className="mt-1.5 max-w-[160px] truncate text-xs font-medium text-[#A6AEC0]">
            {state.sessionName || 'Focus Sprint'} · {state.subject}
          </span>
        </div>
      </div>

      {/* Primary Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {state.isRunning ? (
          <GlassButton type="button" variant="blue" size="lg" onClick={pauseTimer}>
            <Pause className="h-4 w-4" />
            <span>Pause</span>
          </GlassButton>
        ) : (
          <GlassButton type="button" variant="primary" size="lg" onClick={startOrResume}>
            <Play className="h-4 w-4" />
            <span>
              {state.remainingSeconds > 0 && state.remainingSeconds < totalSecondsForMode
                ? 'Resume'
                : 'Start Sprint'}
            </span>
          </GlassButton>
        )}

        <GlassButton
          type="button"
          variant="secondary"
          size="lg"
          onClick={stopAndReset}
          aria-label="Stop and reset timer"
        >
          {state.isRunning ? <Square className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
          <span>Stop</span>
        </GlassButton>

        <GlassButton
          type="button"
          variant="secondary"
          size="lg"
          onClick={() => setImmersive((v) => !v)}
          aria-label={immersive ? 'Exit immersive focus mode' : 'Enter immersive focus mode'}
        >
          {immersive ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          <span>{immersive ? 'Exit Focus' : 'Immersive'}</span>
        </GlassButton>
      </div>
    </div>
  );

  if (immersive) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Immersive Focus Mode"
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#04050B]/95 px-6 backdrop-blur-2xl"
      >
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-[#A6AEC0]">
          Immersive Focus Mode · Press Esc or Exit Focus anytime
        </p>
        {timerBody}
        <p className="mt-8 max-w-md text-center text-sm text-[#A6AEC0]">
          Stay with {state.subject} for this sprint. Completed focus sessions automatically save to your StudySprint history.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <GlassSurface variant="panel" accent="violet" className="p-6 lg:col-span-7">
        {timerBody}
      </GlassSurface>

      {/* Timer Customization Panel */}
      <GlassSurface variant="panel" accent="blue" className="space-y-4 p-6 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-display text-base font-semibold text-[#F4F5FC]">
            Timer Customization
          </h2>
          <button
            type="button"
            onClick={() =>
              setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            aria-label={state.soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="glass-button-secondary rounded-xl p-2 text-[#A6AEC0] hover:text-[#F4F5FC]"
          >
            {state.soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#77A8FF]" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="timer-session-name" className="text-xs font-medium text-[#F4F5FC]">
            Session name
          </label>
          <input
            id="timer-session-name"
            type="text"
            value={state.sessionName}
            onChange={(e) =>
              setState((prev) => ({ ...prev, sessionName: e.target.value }))
            }
            maxLength={48}
            className="glass-input w-full rounded-xl px-3.5 py-2 text-sm text-[#F4F5FC]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="timer-subj" className="text-xs font-medium text-[#F4F5FC]">
              Subject
            </label>
            <select
              id="timer-subj"
              value={state.subject}
              onChange={(e) =>
                setState((prev) => ({ ...prev, subject: e.target.value }))
              }
              className="glass-input w-full rounded-xl bg-[#0B0E1A] px-3 py-2 text-xs text-[#F4F5FC]"
            >
              {(subjects.length ? subjects : ['Mathematics']).map((s) => (
                <option key={s} value={s} className="bg-[#0B0E1A]">
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="timer-conf" className="text-xs font-medium text-[#F4F5FC]">
              Post-sprint confidence
            </label>
            <select
              id="timer-conf"
              value={confidence}
              onChange={(e) =>
                setConfidence(Number(e.target.value) as ConfidenceRating)
              }
              className="glass-input w-full rounded-xl bg-[#0B0E1A] px-3 py-2 text-xs text-[#F4F5FC]"
            >
              {[1, 2, 3, 4, 5].map((c) => (
                <option key={c} value={c} className="bg-[#0B0E1A]">
                  {c} / 5
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="space-y-1">
            <label htmlFor="dur-focus" className="text-[11px] text-[#A6AEC0]">
              Focus (m)
            </label>
            <input
              id="dur-focus"
              type="number"
              min={5}
              max={120}
              value={state.focusMinutes}
              onChange={(e) => {
                const v = Math.min(120, Math.max(5, Number(e.target.value) || 25));
                setState((prev) => ({
                  ...prev,
                  focusMinutes: v,
                  remainingSeconds:
                    prev.mode === 'focus' && !prev.isRunning ? v * 60 : prev.remainingSeconds,
                }));
              }}
              className="glass-input w-full rounded-xl px-2.5 py-2 font-mono text-xs text-[#F4F5FC]"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="dur-short" className="text-[11px] text-[#A6AEC0]">
              Short (m)
            </label>
            <input
              id="dur-short"
              type="number"
              min={1}
              max={30}
              value={state.shortBreakMinutes}
              onChange={(e) => {
                const v = Math.min(30, Math.max(1, Number(e.target.value) || 5));
                setState((prev) => ({
                  ...prev,
                  shortBreakMinutes: v,
                  remainingSeconds:
                    prev.mode === 'short-break' && !prev.isRunning
                      ? v * 60
                      : prev.remainingSeconds,
                }));
              }}
              className="glass-input w-full rounded-xl px-2.5 py-2 font-mono text-xs text-[#F4F5FC]"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="dur-long" className="text-[11px] text-[#A6AEC0]">
              Long (m)
            </label>
            <input
              id="dur-long"
              type="number"
              min={5}
              max={60}
              value={state.longBreakMinutes}
              onChange={(e) => {
                const v = Math.min(60, Math.max(5, Number(e.target.value) || 15));
                setState((prev) => ({
                  ...prev,
                  longBreakMinutes: v,
                  remainingSeconds:
                    prev.mode === 'long-break' && !prev.isRunning
                      ? v * 60
                      : prev.remainingSeconds,
                }));
              }}
              className="glass-input w-full rounded-xl px-2.5 py-2 font-mono text-xs text-[#F4F5FC]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-[#F4F5FC]">Timer appearance</span>
          <div className="grid grid-cols-3 gap-2">
            {(['orbital', 'minimal', 'nebula'] as const).map((app) => (
              <button
                key={app}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, appearance: app }))}
                className={`rounded-xl py-2 text-xs font-medium capitalize ${
                  state.appearance === app
                    ? 'glass-chip-active text-[#F4F5FC]'
                    : 'glass-chip text-[#A6AEC0]'
                }`}
              >
                {app}
              </button>
            ))}
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#080A12]/40 px-3.5 py-2.5 text-xs">
          <span className="text-[#F4F5FC]">Ambient glow while running</span>
          <input
            type="checkbox"
            checked={state.ambientEffects}
            onChange={(e) =>
              setState((prev) => ({ ...prev, ambientEffects: e.target.checked }))
            }
            className="h-4 w-4 accent-[#8878F5]"
          />
        </label>
      </GlassSurface>
    </div>
  );
};

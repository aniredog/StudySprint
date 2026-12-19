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
import { GlassSelect } from '../glass/GlassSelect';
import { GlassNumberInput } from '../glass/GlassNumberInput';
import { GlassSwitch } from '../glass/GlassSwitch';
import { loadTimerState, persistTimerState } from '../../services/storage';
import {
  playBreakStartSong,
  playFocusCompleteSong,
  playReminderChime,
  startAmbientSoundscape,
  stopAmbientSoundscape,
} from '../../utils/soundEngine';
import { formatMinutesToHoursAndMinutes, toLocalDateString } from '../../utils/studyStats';
import type { ConfidenceRating, StudySession, TimerPersistedState } from '../../types/study';
import type { SessionInput } from '../../hooks/useStudySessions';

interface FocusTimerViewProps {
  subjects: string[];
  sessions?: StudySession[];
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
  clockTheme: 'radial',
  ambientSound: 'none',
  ambientEffects: true,
  soundEnabled: true,
  isRunning: false,
  endTimeMs: null,
  remainingSeconds: 25 * 60,
  totalRounds: 4,
  currentRound: 1,
  autoStartNext: true,
};

export const FocusTimerView: React.FC<FocusTimerViewProps> = ({
  subjects,
  sessions = [],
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

  const dialSvgRef = useRef<SVGSVGElement | null>(null);
  const dialDraggingRef = useRef(false);
  const dialLastAngleRef = useRef<number>(0);
  const dialAccumDegRef = useRef<number>(0);

  const totalSecondsForMode =
    state.mode === 'focus'
      ? state.focusMinutes * 60
      : state.mode === 'short-break'
        ? state.shortBreakMinutes * 60
        : state.longBreakMinutes * 60;

  const activeMinutes =
    state.mode === 'focus'
      ? state.focusMinutes
      : state.mode === 'short-break'
        ? state.shortBreakMinutes
        : state.longBreakMinutes;
  const minMins = state.mode === 'short-break' ? 1 : 5;
  const maxMins = state.mode === 'focus' ? 120 : state.mode === 'short-break' ? 30 : 60;

  const getDialAngle = (clientX: number, clientY: number) => {
    const svg = dialSvgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    let deg =
      (Math.atan2(clientY - (rect.top + rect.height / 2), clientX - (rect.left + rect.width / 2)) *
        180) /
        Math.PI +
      90;
    if (deg < 0) deg += 360;
    return deg;
  };

  const handleDialPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (state.isRunning) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dialDraggingRef.current = true;
    const deg = getDialAngle(e.clientX, e.clientY);
    dialLastAngleRef.current = deg;
    dialAccumDegRef.current = 0;

    // Immediate 1:1 snap on click within current 60m revolution
    const revBase = Math.floor(Math.max(0, activeMinutes - 1) / 60) * 60;
    const rawMin = Math.round((deg / 360) * 60);
    const minInRev = rawMin === 0 ? 60 : rawMin;
    const nextMins = Math.min(maxMins, Math.max(minMins, revBase + minInRev));
    setState((prev) => ({
      ...prev,
      focusMinutes: prev.mode === 'focus' ? nextMins : prev.focusMinutes,
      shortBreakMinutes: prev.mode === 'short-break' ? nextMins : prev.shortBreakMinutes,
      longBreakMinutes: prev.mode === 'long-break' ? nextMins : prev.longBreakMinutes,
      remainingSeconds: nextMins * 60,
    }));
  };

  const handleDialPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dialDraggingRef.current || state.isRunning) return;
    const deg = getDialAngle(e.clientX, e.clientY);
    let delta = deg - dialLastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    dialLastAngleRef.current = deg;
    dialAccumDegRef.current += delta;

    const degPerMin = 6; // Exact 1:1 rotation (60 minutes per 360° circle)
    const step = Math.trunc(dialAccumDegRef.current / degPerMin);
    if (step !== 0) {
      dialAccumDegRef.current -= step * degPerMin;
      setState((prev) => {
        const cur =
          prev.mode === 'focus'
            ? prev.focusMinutes
            : prev.mode === 'short-break'
              ? prev.shortBreakMinutes
              : prev.longBreakMinutes;
        const nextMins = Math.min(maxMins, Math.max(minMins, cur + step));
        return {
          ...prev,
          focusMinutes: prev.mode === 'focus' ? nextMins : prev.focusMinutes,
          shortBreakMinutes: prev.mode === 'short-break' ? nextMins : prev.shortBreakMinutes,
          longBreakMinutes: prev.mode === 'long-break' ? nextMins : prev.longBreakMinutes,
          remainingSeconds: nextMins * 60,
        };
      });
    }
  };

  const handleDialPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    dialDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const knobFraction = (activeMinutes % 60) / 60;
  const knobAngleRad = (-90 + knobFraction * 360) * (Math.PI / 180);

  useEffect(() => {
    persistTimerState(state);
  }, [state]);

  // Ambient soundscape lifecycle while timer is running
  useEffect(() => {
    const env = state.ambientSound ?? 'none';
    if (state.isRunning && state.soundEnabled && env !== 'none') {
      startAmbientSoundscape(env);
    } else {
      stopAmbientSoundscape();
    }
    return () => stopAmbientSoundscape();
  }, [state.isRunning, state.soundEnabled, state.ambientSound]);

  const handleComplete = useCallback(
    (snapshot: TimerPersistedState) => {
      if (completedRef.current) return;
      completedRef.current = true;

      if (snapshot.mode === 'focus') {
        if (snapshot.soundEnabled) playFocusCompleteSong(true);
        onLogCompleted({
          date: toLocalDateString(),
          subject: snapshot.subject || subjects[0] || 'General Study',
          durationMinutes: snapshot.focusMinutes,
          confidence,
          notes: `${snapshot.sessionName.trim() || 'Focus Sprint'} (completed)`,
        });
        onNotify(
          `Completed ${snapshot.focusMinutes}m focus sprint for ${snapshot.subject}! Break time!`
        );
      } else {
        if (snapshot.soundEnabled) playReminderChime(true);
        onNotify('Break complete — ready for your next focus sprint.');
      }
    },
    [confidence, onLogCompleted, onNotify, subjects]
  );

  // Accurate wall-clock countdown with Windows-Clock style auto-break & round chaining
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
          const totalRounds = prev.totalRounds ?? 4;
          const currentRound = prev.currentRound ?? 1;
          const autoStart = prev.autoStartNext ?? true;

          if (prev.mode === 'focus' && autoStart) {
            const isFinalRound = currentRound >= totalRounds;
            const nextMode = isFinalRound ? 'long-break' : 'short-break';
            const nextMins = isFinalRound ? prev.longBreakMinutes : prev.shortBreakMinutes;
            if (prev.soundEnabled) {
              window.setTimeout(() => playBreakStartSong(true), 950);
            }
            return {
              ...prev,
              mode: nextMode,
              isRunning: true,
              endTimeMs: Date.now() + nextMins * 60 * 1000,
              remainingSeconds: nextMins * 60,
            };
          }

          if (prev.mode !== 'focus' && autoStart) {
            const nextRound = currentRound >= totalRounds ? 1 : currentRound + 1;
            const nextMins = prev.focusMinutes;
            return {
              ...prev,
              mode: 'focus',
              currentRound: nextRound,
              isRunning: prev.mode === 'short-break',
              endTimeMs:
                prev.mode === 'short-break' ? Date.now() + nextMins * 60 * 1000 : null,
              remainingSeconds: nextMins * 60,
            };
          }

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

  const pauseTimer = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isRunning: false,
      endTimeMs: null,
    }));
  }, []);

  const stopAndReset = useCallback(() => {
    // Abandoned sessions are never logged as completed study time
    setState((prev) => ({
      ...prev,
      isRunning: false,
      endTimeMs: null,
      remainingSeconds: totalSecondsForMode,
    }));
  }, [totalSecondsForMode]);

  // Keyboard shortcuts: Space (start/pause), R (reset), F (immersive)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.isRunning) {
          pauseTimer();
        } else {
          const secs = state.remainingSeconds > 0 ? state.remainingSeconds : totalSecondsForMode;
          setState((prev) => ({
            ...prev,
            isRunning: true,
            remainingSeconds: secs,
            endTimeMs: Date.now() + secs * 1000,
          }));
        }
      } else if (e.key.toLowerCase() === 'r') {
        stopAndReset();
      } else if (e.key.toLowerCase() === 'f') {
        setImmersive((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.isRunning, state.remainingSeconds, totalSecondsForMode, pauseTimer, stopAndReset]);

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

  const radius = immersive ? 136 : 112;
  const box = immersive ? 320 : 272;
  const cx = box / 2;
  const circ = 2 * Math.PI * radius;
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const strokeDashoffset = circ * (1 - clampedProgress);
  const tipAngleRad = (-90 + clampedProgress * 360) * (Math.PI / 180);
  const tipX = cx + radius * Math.cos(tipAngleRad);
  const tipY = cx + radius * Math.sin(tipAngleRad);
  const tickCount = 60;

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

      {/* Precision Celestial Chronometer */}
      <div className="relative my-6 flex items-center justify-center">
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-5 rounded-full blur-2xl transition-opacity duration-700 ${
              state.isRunning ? 'opacity-65' : 'opacity-30'
            }`}
            style={{
              background:
                state.mode === 'focus'
                  ? 'radial-gradient(circle, rgba(136,120,245,0.42) 0%, rgba(119,168,255,0.14) 48%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(119,168,255,0.42) 0%, rgba(136,120,245,0.14) 48%, transparent 72%)',
            }}
          />
        )}

        <svg
          ref={dialSvgRef}
          width={box}
          height={box}
          viewBox={`0 0 ${box} ${box}`}
          onPointerDown={handleDialPointerDown}
          onPointerMove={handleDialPointerMove}
          onPointerUp={handleDialPointerUp}
          onPointerCancel={handleDialPointerUp}
          className={`overflow-visible touch-none select-none ${
            state.isRunning ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
          }`}
          aria-label="Focus timer rotary dial"
        >
          <defs>
            <linearGradient id="timer-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#B4A7FF" />
              <stop offset="50%" stopColor="#8878F5" />
              <stop offset="100%" stopColor="#77A8FF" />
            </linearGradient>
            <radialGradient id="timer-core-glass" cx="50%" cy="30%" r="70%">
              <stop
                offset="0%"
                stopColor={
                  state.appearance === 'nebula'
                    ? 'rgba(136, 120, 245, 0.20)'
                    : 'rgba(255, 255, 255, 0.08)'
                }
              />
              <stop offset="60%" stopColor="rgba(12, 16, 32, 0.72)" />
              <stop offset="100%" stopColor="rgba(6, 8, 16, 0.90)" />
            </radialGradient>
            <filter id="timer-arc-glow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer precision tick ring */}
          {state.appearance !== 'minimal' &&
            Array.from({ length: tickCount }).map((_, idx) => {
              const frac = idx / tickCount;
              const angle = (-90 + frac * 360) * (Math.PI / 180);
              const isMajor = idx % 5 === 0;
              const r1 = radius + (isMajor ? 14 : 11);
              const r2 = radius + 7;
              const lit = frac <= clampedProgress && clampedProgress > 0;
              return (
                <line
                  key={idx}
                  x1={cx + r1 * Math.cos(angle)}
                  y1={cx + r1 * Math.sin(angle)}
                  x2={cx + r2 * Math.cos(angle)}
                  y2={cx + r2 * Math.sin(angle)}
                  stroke={
                    lit
                      ? '#9FC4FF'
                      : isMajor
                        ? 'rgba(255, 255, 255, 0.22)'
                        : 'rgba(255, 255, 255, 0.08)'
                  }
                  strokeWidth={isMajor ? 1.5 : 1}
                  strokeLinecap="round"
                />
              );
            })}

          {/* Inner frosted glass face */}
          <circle
            cx={cx}
            cy={cx}
            r={radius - 8}
            fill="url(#timer-core-glass)"
            stroke="rgba(255, 255, 255, 0.10)"
            strokeWidth="1"
          />

          {/* Track ring */}
          <circle
            cx={cx}
            cy={cx}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.07)"
            strokeWidth="7"
          />

          {/* Active progress arc */}
          <circle
            cx={cx}
            cy={cx}
            r={radius}
            fill="none"
            stroke="url(#timer-grad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={strokeDashoffset}
            transform={`rotate(-90 ${cx} ${cx})`}
            filter="url(#timer-arc-glow)"
            style={{ transition: 'stroke-dashoffset 0.35s linear' }}
          />

          {/* Luminous comet-head indicator / rotary drag knob */}
          {state.isRunning ? (
            clampedProgress > 0.01 && (
              <circle
                cx={tipX}
                cy={tipY}
                r={4.5}
                fill="#F4F5FC"
                filter="url(#timer-arc-glow)"
              />
            )
          ) : (
            <circle
              cx={cx + radius * Math.cos(knobAngleRad)}
              cy={cx + radius * Math.sin(knobAngleRad)}
              r={8}
              fill="#F4F5FC"
              stroke="#8878F5"
              strokeWidth="3"
              filter="url(#timer-arc-glow)"
            />
          )}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A8C8FF]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                state.isRunning
                  ? 'animate-pulse bg-emerald-400'
                  : 'bg-[#8878F5]'
              }`}
            />
            {statusLabel}
          </span>

          <span className="mt-2.5 font-display text-5xl font-semibold tracking-tight text-[#F4F5FC] tabular-nums sm:text-[54px]">
            {minsText}:{secsText}
          </span>

          <span className="mt-2 max-w-[180px] truncate text-xs font-medium text-[#D2D7E8]">
            {state.sessionName || 'Focus Sprint'}
          </span>
          <span className="mt-0.5 max-w-[165px] truncate text-[11px] text-[#8E96AD]">
            {state.subject} · Round {state.currentRound ?? 1}/{state.totalRounds ?? 4}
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
            <GlassSelect
              id="timer-subj"
              ariaLabel="Subject"
              size="sm"
              value={state.subject}
              onChange={(val) => setState((prev) => ({ ...prev, subject: val }))}
              options={(subjects.length ? subjects : ['Mathematics']).map((s) => ({
                value: s,
                label: s,
              }))}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="timer-conf" className="text-xs font-medium text-[#F4F5FC]">
              Post-sprint confidence
            </label>
            <GlassSelect
              id="timer-conf"
              ariaLabel="Post-sprint confidence"
              size="sm"
              value={String(confidence)}
              onChange={(val) => setConfidence(Number(val) as ConfidenceRating)}
              options={[1, 2, 3, 4, 5].map((c) => ({
                value: String(c),
                label: `${c} / 5`,
              }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="space-y-1">
            <label htmlFor="dur-focus" className="text-[11px] text-[#A6AEC0]">
              Focus (m)
            </label>
            <GlassNumberInput
              id="dur-focus"
              min={5}
              max={120}
              value={state.focusMinutes}
              ariaLabel="Focus duration in minutes"
              onChange={(v) =>
                setState((prev) => ({
                  ...prev,
                  focusMinutes: v,
                  remainingSeconds:
                    prev.mode === 'focus' && !prev.isRunning ? v * 60 : prev.remainingSeconds,
                }))
              }
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="dur-short" className="text-[11px] text-[#A6AEC0]">
              Short (m)
            </label>
            <GlassNumberInput
              id="dur-short"
              min={1}
              max={30}
              value={state.shortBreakMinutes}
              ariaLabel="Short break duration in minutes"
              onChange={(v) =>
                setState((prev) => ({
                  ...prev,
                  shortBreakMinutes: v,
                  remainingSeconds:
                    prev.mode === 'short-break' && !prev.isRunning
                      ? v * 60
                      : prev.remainingSeconds,
                }))
              }
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="dur-long" className="text-[11px] text-[#A6AEC0]">
              Long (m)
            </label>
            <GlassNumberInput
              id="dur-long"
              min={5}
              max={60}
              value={state.longBreakMinutes}
              ariaLabel="Long break duration in minutes"
              onChange={(v) =>
                setState((prev) => ({
                  ...prev,
                  longBreakMinutes: v,
                  remainingSeconds:
                    prev.mode === 'long-break' && !prev.isRunning
                      ? v * 60
                      : prev.remainingSeconds,
                }))
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="dur-rounds" className="text-[11px] text-[#A6AEC0]">
              Focus rounds (cycle)
            </label>
            <GlassNumberInput
              id="dur-rounds"
              min={1}
              max={8}
              value={state.totalRounds ?? 4}
              ariaLabel="Number of focus rounds"
              onChange={(v) =>
                setState((prev) => ({
                  ...prev,
                  totalRounds: v,
                  currentRound: Math.min(v, prev.currentRound ?? 1),
                }))
              }
            />
          </div>
          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080A12]/40 px-3 py-2 text-xs">
            <span className="text-[#F4F5FC]">Auto-start breaks</span>
            <GlassSwitch
              checked={state.autoStartNext ?? true}
              ariaLabel="Auto-start breaks and next sprint"
              onChange={(checked) =>
                setState((prev) => ({ ...prev, autoStartNext: checked }))
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-[#F4F5FC]">Quick Presets (Focus)</span>
          <div className="grid grid-cols-5 gap-1.5">
            {[15, 25, 45, 60, 90].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    mode: 'focus',
                    focusMinutes: mins,
                    isRunning: false,
                    endTimeMs: null,
                    remainingSeconds: mins * 60,
                  }))
                }
                className={`rounded-xl py-1.5 font-mono text-xs font-medium ${
                  state.focusMinutes === mins && state.mode === 'focus'
                    ? 'glass-chip-active text-[#F4F5FC]'
                    : 'glass-chip text-[#A6AEC0]'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-[#F4F5FC]">Ambient soundscape</span>
          <div className="grid grid-cols-5 gap-1.5">
            {(['none', 'space', 'rain', 'library', 'forest'] as const).map((env) => (
              <button
                key={env}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, ambientSound: env }))}
                className={`rounded-xl py-1.5 text-[11px] font-medium capitalize ${
                  (state.ambientSound ?? 'none') === env
                    ? 'glass-chip-active text-[#F4F5FC]'
                    : 'glass-chip text-[#A6AEC0]'
                }`}
              >
                {env === 'none' ? 'Mute' : env}
              </button>
            ))}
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

        {/* Focus Insights from completed timer sessions */}
        {(() => {
          const completedFocus = sessions.filter((s) =>
            (s.notes ?? '').includes('(completed)')
          );
          const totalFocusMin = completedFocus.reduce((a, b) => a + b.durationMinutes, 0);
          return (
            <div className="rounded-2xl border border-white/10 bg-[#080A12]/45 p-3.5 text-xs">
              <div className="flex items-center justify-between text-[#A6AEC0]">
                <span className="font-mono text-[10px] uppercase tracking-wider">Focus Insights</span>
                <span className="font-mono text-[10px]">Space · R · F shortcuts</span>
              </div>
              <p className="mt-1.5 text-[#F4F5FC]">
                <strong>{completedFocus.length}</strong> completed focus{' '}
                {completedFocus.length === 1 ? 'sprint' : 'sprints'} ·{' '}
                <strong>{formatMinutesToHoursAndMinutes(totalFocusMin)}</strong> total
              </p>
            </div>
          );
        })()}
      </GlassSurface>
    </div>
  );
};

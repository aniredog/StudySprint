import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Flag,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import { GlassNumberInput } from '../glass/GlassNumberInput';
import { GlassSwitch } from '../glass/GlassSwitch';
import { AudioMixerPanel } from './AudioMixerPopover';
import { StrictExitDialog } from './StrictExitDialog';
import { useFocusTimer } from '../../hooks/useFocusTimer';
import {
  loadAudioMix,
  loadAudioPresets,
  persistAudioMix,
  persistAudioPresets,
} from '../../services/storage';
import {
  applyAudioMix,
  getAudioContextStatus,
  stopAmbientSoundscape,
  subscribeAudioState,
  unlockAudioContext,
} from '../../utils/soundEngine';
import { formatMinutesToHoursAndMinutes } from '../../utils/studyStats';
import type {
  AudioMixState,
  AudioPreset,
  ConfidenceRating,
  StudySession,
  TimerKind,
  TimerPersistedState,
} from '../../types/study';
import type { SessionInput } from '../../hooks/useStudySessions';

interface FocusTimerViewProps {
  subjects: string[];
  sessions?: StudySession[];
  reducedMotion: boolean;
  onLogCompleted: (input: SessionInput) => void;
  onNotify: (msg: string) => void;
}

const QUICK_TAGS = ['revision', 'practice', 'lecture', 'reading', 'mock-test'];

function formatSecondsDisplay(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const FocusTimerView: React.FC<FocusTimerViewProps> = ({
  subjects,
  sessions = [],
  reducedMotion,
  onLogCompleted,
  onNotify,
}) => {
  const [confidence, setConfidence] = useState<ConfidenceRating>(4);
  const [immersive, setImmersive] = useState(false);
  const [strictExitOpen, setStrictExitOpen] = useState(false);

  const [audioMix, setAudioMix] = useState<AudioMixState>(() => loadAudioMix());
  const [audioPresets, setAudioPresets] = useState<AudioPreset[]>(() =>
    loadAudioPresets()
  );
  const [audioStatus, setAudioStatus] = useState<
    AudioContextState | 'unavailable'
  >(() => getAudioContextStatus());

  const {
    state,
    stopwatchElapsedSeconds,
    recoveryCandidate,
    guardPrompt,
    dispatch,
    resolveRecovery,
    classifyGuardPrompt,
    emergencyExit,
  } = useFocusTimer({
    subjects,
    confidence,
    onLogCompleted,
    onNotify,
  });

  const timerKind: TimerKind = state.timerKind ?? 'pomodoro';
  const isStrictLocked = Boolean(state.strictMode && state.isRunning);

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
  const maxMins =
    state.mode === 'focus' ? 120 : state.mode === 'short-break' ? 30 : 60;

  useEffect(() => {
    persistAudioMix(audioMix);
  }, [audioMix]);

  useEffect(() => {
    const unsub = subscribeAudioState(setAudioStatus);
    return unsub;
  }, []);

  useEffect(() => {
    const hasEnabledLayer =
      Object.values(audioMix.channels).some((c) => c.enabled) ||
      audioMix.binauralPreset !== 'off';
    const shouldPlay = state.isRunning && state.soundEnabled && hasEnabledLayer;
    void applyAudioMix(audioMix, {
      isActive: shouldPlay,
      isBreakMode: state.mode !== 'focus',
    });
  }, [state.isRunning, state.soundEnabled, state.mode, audioMix]);

  useEffect(() => {
    return () => {
      stopAmbientSoundscape();
    };
  }, []);

  const getDialAngle = (clientX: number, clientY: number) => {
    const svg = dialSvgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    let deg =
      (Math.atan2(
        clientY - (rect.top + rect.height / 2),
        clientX - (rect.left + rect.width / 2)
      ) *
        180) /
        Math.PI +
      90;
    if (deg < 0) deg += 360;
    return deg;
  };

  const handleDialPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (state.isRunning || timerKind === 'stopwatch') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dialDraggingRef.current = true;
    const deg = getDialAngle(e.clientX, e.clientY);
    dialLastAngleRef.current = deg;
    dialAccumDegRef.current = 0;

    const revBase = Math.floor(Math.max(0, activeMinutes - 1) / 60) * 60;
    const rawMin = Math.round((deg / 360) * 60);
    const minInRev = rawMin === 0 ? 60 : rawMin;
    const nextMins = Math.min(maxMins, Math.max(minMins, revBase + minInRev));
    dispatch({ type: 'SET_DURATION', mode: state.mode, minutes: nextMins });
  };

  const handleDialPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dialDraggingRef.current || state.isRunning || timerKind === 'stopwatch')
      return;
    const deg = getDialAngle(e.clientX, e.clientY);
    let delta = deg - dialLastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    dialLastAngleRef.current = deg;
    dialAccumDegRef.current += delta;

    const degPerMin = 6;
    const step = Math.trunc(dialAccumDegRef.current / degPerMin);
    if (step !== 0) {
      dialAccumDegRef.current -= step * degPerMin;
      const nextMins = Math.min(maxMins, Math.max(minMins, activeMinutes + step));
      dispatch({ type: 'SET_DURATION', mode: state.mode, minutes: nextMins });
    }
  };

  const handleDialPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    dialDraggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const startOrResume = () => {
    void unlockAudioContext();
    dispatch({ type: 'START', nowMs: Date.now() });
  };

  const pauseTimer = () => {
    if (isStrictLocked) {
      setStrictExitOpen(true);
      return;
    }
    dispatch({ type: 'PAUSE', nowMs: Date.now() });
  };

  const stopOrEmergency = () => {
    if (isStrictLocked) {
      setStrictExitOpen(true);
      return;
    }
    dispatch({ type: 'RESET' });
  };

  useEffect(() => {
    if (!immersive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setImmersive(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [immersive]);

  // Shortcuts: Space (start/pause), R (reset when not strict-locked), F (immersive)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
        return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.isRunning) {
          if (isStrictLocked) setStrictExitOpen(true);
          else dispatch({ type: 'PAUSE', nowMs: Date.now() });
        } else {
          void unlockAudioContext();
          dispatch({ type: 'START', nowMs: Date.now() });
        }
      } else if (e.key.toLowerCase() === 'r' && !isStrictLocked) {
        dispatch({ type: 'RESET' });
      } else if (e.key.toLowerCase() === 'f') {
        setImmersive((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.isRunning, isStrictLocked, dispatch]);

  const handleSavePreset = (name: string) => {
    const created: AudioPreset = {
      id: `preset-${Date.now()}`,
      name,
      mix: audioMix,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...audioPresets].slice(0, 12);
    setAudioPresets(next);
    persistAudioPresets(next);
    onNotify(`Saved soundscape preset "${name}".`);
  };

  const handleDeletePreset = (id: string) => {
    const next = audioPresets.filter((p) => p.id !== id);
    setAudioPresets(next);
    persistAudioPresets(next);
  };

  const handleImportPreset = (rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as { name?: string; mix?: AudioMixState };
      if (!parsed?.mix || typeof parsed.mix.masterVolume !== 'number' || !parsed.mix.channels) {
        return { ok: false, error: 'Invalid soundscape preset format.' };
      }
      setAudioMix(parsed.mix);
      if (parsed.name) {
        const created: AudioPreset = {
          id: `preset-${Date.now()}`,
          name: String(parsed.name).slice(0, 32),
          mix: parsed.mix,
          createdAt: new Date().toISOString(),
        };
        const next = [created, ...audioPresets].slice(0, 12);
        setAudioPresets(next);
        persistAudioPresets(next);
      }
      onNotify('Imported soundscape mix.');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse mix JSON.' };
    }
  };

  const toggleTag = (tag: string) => {
    const current = state.sessionTags ?? [];
    const next = current.includes(tag)
      ? current.filter((t) => t !== tag)
      : [...current, tag];
    dispatch({ type: 'UPDATE_META', patch: { sessionTags: next } });
  };

  const displayTime =
    timerKind === 'stopwatch'
      ? formatSecondsDisplay(stopwatchElapsedSeconds)
      : formatSecondsDisplay(state.remainingSeconds);

  const progress =
    timerKind === 'stopwatch'
      ? (stopwatchElapsedSeconds % 60) / 60
      : totalSecondsForMode > 0
        ? 1 - state.remainingSeconds / totalSecondsForMode
        : 0;

  const knobFraction = (activeMinutes % 60) / 60;
  const knobAngleRad = (-90 + knobFraction * 360) * (Math.PI / 180);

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

  const statusLabel =
    timerKind === 'stopwatch'
      ? state.isRunning
        ? 'Stopwatch'
        : stopwatchElapsedSeconds > 0
          ? 'Paused'
          : 'Stopwatch Ready'
      : state.isRunning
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
      {/* Timer Kind Switcher */}
      <div className="mb-2 flex flex-wrap justify-center gap-1.5">
        {(
          [
            { id: 'pomodoro', label: 'Pomodoro' },
            { id: 'countdown', label: 'Countdown' },
            { id: 'stopwatch', label: 'Stopwatch' },
          ] as const
        ).map((k) => (
          <button
            key={k.id}
            type="button"
            disabled={isStrictLocked}
            onClick={() => dispatch({ type: 'SWITCH_KIND', timerKind: k.id })}
            className={`rounded-xl px-3 py-1 text-[11px] font-medium transition-colors ${
              timerKind === k.id
                ? 'glass-chip-active text-[#F4F5FC]'
                : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
            } ${isStrictLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {k.label}
          </button>
        ))}
      </div>

      {/* Mode Switcher (Pomodoro / Countdown) */}
      {timerKind !== 'stopwatch' && (
        <div className="flex flex-wrap justify-center gap-2">
          {(
            [
              { id: 'focus', label: `Focus (${state.focusMinutes}m)` },
              { id: 'short-break', label: `Short Break (${state.shortBreakMinutes}m)` },
              { id: 'long-break', label: `Long Break (${state.longBreakMinutes}m)` },
            ] as Array<{ id: TimerPersistedState['mode']; label: string }>
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={isStrictLocked}
              onClick={() => dispatch({ type: 'SWITCH_MODE', mode: m.id })}
              className={`rounded-xl px-3 py-1.5 font-mono text-xs transition-colors ${
                state.mode === m.id
                  ? 'glass-chip-active text-[#F4F5FC]'
                  : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
              } ${isStrictLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}

      {/* Rotary Dial */}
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
            state.isRunning || timerKind === 'stopwatch'
              ? 'cursor-default'
              : 'cursor-grab active:cursor-grabbing'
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

          <circle
            cx={cx}
            cy={cx}
            r={radius - 8}
            fill="url(#timer-core-glass)"
            stroke="rgba(255, 255, 255, 0.10)"
            strokeWidth="1"
          />

          <circle
            cx={cx}
            cy={cx}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.07)"
            strokeWidth="7"
          />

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

          {state.isRunning || timerKind === 'stopwatch' ? (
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
            {isStrictLocked && <Lock className="h-2.5 w-2.5 text-amber-300" />}
          </span>

          <span className="mt-2.5 font-display text-4xl font-semibold tracking-tight text-[#F4F5FC] tabular-nums sm:text-[50px]">
            {displayTime}
          </span>

          <span className="mt-2 max-w-[180px] truncate text-xs font-medium text-[#D2D7E8]">
            {state.sessionName || 'Focus Sprint'}
          </span>
          <span className="mt-0.5 max-w-[180px] truncate text-[11px] text-[#8E96AD]">
            {state.subject}
            {timerKind === 'pomodoro'
              ? ` · Round ${state.currentRound ?? 1}/${state.totalRounds ?? 4}`
              : ''}
            {(state.interruptionCount ?? 0) > 0
              ? ` · ${state.interruptionCount} guard`
              : ''}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {state.isRunning ? (
          isStrictLocked ? (
            <GlassButton
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => setStrictExitOpen(true)}
            >
              <ShieldAlert className="h-4 w-4 text-amber-300" />
              <span>Emergency Exit</span>
            </GlassButton>
          ) : (
            <GlassButton type="button" variant="blue" size="lg" onClick={pauseTimer}>
              <Pause className="h-4 w-4" />
              <span>Pause</span>
            </GlassButton>
          )
        ) : (
          <GlassButton type="button" variant="primary" size="lg" onClick={startOrResume}>
            <Play className="h-4 w-4" />
            <span>
              {timerKind === 'stopwatch'
                ? stopwatchElapsedSeconds > 0
                  ? 'Resume'
                  : 'Start Stopwatch'
                : state.remainingSeconds > 0 &&
                    state.remainingSeconds < totalSecondsForMode
                  ? 'Resume'
                  : 'Start Sprint'}
            </span>
          </GlassButton>
        )}

        {timerKind === 'stopwatch' && (state.isRunning || stopwatchElapsedSeconds > 0) && (
          <>
            <GlassButton
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => dispatch({ type: 'ADD_LAP', nowMs: Date.now() })}
            >
              <Flag className="h-4 w-4" />
              <span>Lap</span>
            </GlassButton>
            {stopwatchElapsedSeconds >= 60 && !isStrictLocked && (
              <GlassButton
                type="button"
                variant="primary"
                size="lg"
                onClick={() =>
                  dispatch({ type: 'FINISH_STOPWATCH', nowMs: Date.now() })
                }
              >
                <Check className="h-4 w-4" />
                <span>Save Session</span>
              </GlassButton>
            )}
          </>
        )}

        {!isStrictLocked && (
          <GlassButton
            type="button"
            variant="secondary"
            size="lg"
            onClick={stopOrEmergency}
            aria-label="Stop and reset timer"
          >
            {state.isRunning ? (
              <Square className="h-4 w-4" />
            ) : (
              <RotateCcw className="h-4 w-4" />
            )}
            <span>Reset</span>
          </GlassButton>
        )}

        <GlassButton
          type="button"
          variant="secondary"
          size="lg"
          onClick={() => setImmersive((v) => !v)}
          aria-label={immersive ? 'Exit immersive focus mode' : 'Enter immersive focus mode'}
        >
          {immersive ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
          <span>{immersive ? 'Exit Focus' : 'Immersive'}</span>
        </GlassButton>
      </div>

      {/* Stopwatch Laps */}
      {timerKind === 'stopwatch' && (state.stopwatchLaps?.length ?? 0) > 0 && (
        <div className="mt-4 flex max-w-md flex-wrap justify-center gap-1.5">
          {(state.stopwatchLaps ?? []).map((lapSec, idx) => (
            <span
              key={`${idx}-${lapSec}`}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-[#D2D7E8]"
            >
              Lap {idx + 1}: {formatSecondsDisplay(lapSec)}
            </span>
          ))}
        </div>
      )}
    </div>
  );

  if (immersive) {
    return (
      <>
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
            Stay with {state.subject} for this sprint. Completed focus sessions
            automatically save to your StudySprint history.
          </p>
        </div>
        <StrictExitDialog
          open={strictExitOpen}
          subject={state.subject}
          onCancel={() => setStrictExitOpen(false)}
          onConfirmExit={(reason, note) => {
            setStrictExitOpen(false);
            emergencyExit(reason, note);
          }}
        />
      </>
    );
  }

  return (
    <div className="space-y-4">
      {/* Focus Session Recovery Banner */}
      {recoveryCandidate && (
        <GlassSurface
          variant="panel"
          accent="blue"
          className="flex flex-wrap items-center justify-between gap-3 border-amber-400/30 p-4 text-xs"
        >
          <div>
            <p className="font-semibold text-[#F4F5FC]">
              Recover interrupted focus session: {recoveryCandidate.sessionName} (
              {recoveryCandidate.subject})
            </p>
            <p className="mt-0.5 text-[#A6AEC0]">
              Captured ~{recoveryCandidate.elapsedMinutes}m of study time before the
              tab closed or restarted.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <GlassButton
              type="button"
              variant="primary"
              size="sm"
              onClick={() => resolveRecovery('resume')}
            >
              Resume
            </GlassButton>
            <GlassButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => resolveRecovery('log')}
            >
              Log {recoveryCandidate.elapsedMinutes}m
            </GlassButton>
            <GlassButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => resolveRecovery('discard')}
            >
              Discard
            </GlassButton>
          </div>
        </GlassSurface>
      )}

      {/* Focus Guard Classification Banner */}
      {guardPrompt && (
        <GlassSurface
          variant="panel"
          accent="violet"
          className="flex flex-wrap items-center justify-between gap-3 border-indigo-400/30 p-4 text-xs"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-[#77A8FF]" />
            <div>
              <p className="font-semibold text-[#F4F5FC]">
                Focus Guard noticed you were away for {guardPrompt.awaySeconds}s
              </p>
              <p className="text-[#A6AEC0]">
                Was that an intentional study lookup or an accidental distraction?
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <GlassButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => classifyGuardPrompt('intentional')}
            >
              Intentional Lookup
            </GlassButton>
            <GlassButton
              type="button"
              variant="primary"
              size="sm"
              onClick={() => classifyGuardPrompt('accidental')}
            >
              Log Distraction
            </GlassButton>
          </div>
        </GlassSurface>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassSurface variant="panel" accent="violet" className="p-6 lg:col-span-7">
          {timerBody}
        </GlassSurface>

        <GlassSurface
          variant="panel"
          accent="blue"
          className="space-y-4 p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-display text-base font-semibold text-[#F4F5FC]">
              Timer & Audio Controls
            </h2>
            <button
              type="button"
              onClick={() => {
                void unlockAudioContext();
                dispatch({
                  type: 'UPDATE_META',
                  patch: { soundEnabled: !state.soundEnabled },
                });
              }}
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
            <label
              htmlFor="timer-session-name"
              className="text-xs font-medium text-[#F4F5FC]"
            >
              Session name
            </label>
            <input
              id="timer-session-name"
              type="text"
              value={state.sessionName}
              onChange={(e) =>
                dispatch({
                  type: 'UPDATE_META',
                  patch: { sessionName: e.target.value },
                })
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
                onChange={(val) =>
                  dispatch({ type: 'UPDATE_META', patch: { subject: val } })
                }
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

          {/* Session Tags */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#F4F5FC]">Session tags</span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TAGS.map((tag) => {
                const active = (state.sessionTags ?? []).includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                      active
                        ? 'glass-chip-active text-[#F4F5FC]'
                        : 'glass-chip text-[#A6AEC0]'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>

          {timerKind !== 'stopwatch' && (
            <>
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
                      dispatch({ type: 'SET_DURATION', mode: 'focus', minutes: v })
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
                      dispatch({
                        type: 'SET_DURATION',
                        mode: 'short-break',
                        minutes: v,
                      })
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
                      dispatch({
                        type: 'SET_DURATION',
                        mode: 'long-break',
                        minutes: v,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-[#F4F5FC]">
                  Quick Presets
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'Classic 25/5', f: 25, s: 5, l: 15, r: 4 },
                    { label: 'Deep 50/10', f: 50, s: 10, l: 20, r: 3 },
                    { label: 'Exam 90/20', f: 90, s: 20, l: 30, r: 2 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      disabled={isStrictLocked}
                      onClick={() =>
                        dispatch({
                          type: 'APPLY_PRESET',
                          focusMinutes: p.f,
                          shortBreakMinutes: p.s,
                          longBreakMinutes: p.l,
                          totalRounds: p.r,
                        })
                      }
                      className={`rounded-xl py-1.5 text-[11px] font-medium ${
                        state.focusMinutes === p.f && state.shortBreakMinutes === p.s
                          ? 'glass-chip-active text-[#F4F5FC]'
                          : 'glass-chip text-[#A6AEC0]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Protection Toggles */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080A12]/40 px-3 py-2 text-xs">
              <span className="text-[#F4F5FC]">Strict Mode</span>
              <GlassSwitch
                checked={state.strictMode ?? false}
                ariaLabel="Enable Strict Mode"
                onChange={(checked) =>
                  dispatch({
                    type: 'UPDATE_META',
                    patch: { strictMode: checked },
                  })
                }
              />
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080A12]/40 px-3 py-2 text-xs">
              <span className="text-[#F4F5FC]">Focus Guard</span>
              <GlassSwitch
                checked={state.focusGuardEnabled ?? true}
                ariaLabel="Enable Focus Guard"
                onChange={(checked) =>
                  dispatch({
                    type: 'UPDATE_META',
                    patch: { focusGuardEnabled: checked },
                  })
                }
              />
            </div>
          </div>

          <AudioMixerPanel
            mix={audioMix}
            presets={audioPresets}
            audioStatus={audioStatus}
            onChangeMix={(next) => {
              void unlockAudioContext();
              setAudioMix(next);
            }}
            onUnlockAudio={() => void unlockAudioContext()}
            onSavePreset={handleSavePreset}
            onDeletePreset={handleDeletePreset}
            onImportPreset={handleImportPreset}
            onNotify={onNotify}
          />

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#F4F5FC]">
              Timer appearance
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['orbital', 'minimal', 'nebula'] as const).map((app) => (
                <button
                  key={app}
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'UPDATE_META', patch: { appearance: app } })
                  }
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

          {(() => {
            const completedFocus = sessions.filter((s) =>
              (s.notes ?? '').includes('(completed)')
            );
            const totalFocusMin = completedFocus.reduce(
              (a, b) => a + b.durationMinutes,
              0
            );
            return (
              <div className="rounded-2xl border border-white/10 bg-[#080A12]/45 p-3.5 text-xs">
                <div className="flex items-center justify-between text-[#A6AEC0]">
                  <span className="font-mono text-[10px] uppercase tracking-wider">
                    Focus Insights
                  </span>
                  <span className="font-mono text-[10px]">
                    Space · R · F shortcuts
                  </span>
                </div>
                <p className="mt-1.5 text-[#F4F5FC]">
                  <strong>{completedFocus.length}</strong> completed focus{' '}
                  {completedFocus.length === 1 ? 'sprint' : 'sprints'} ·{' '}
                  <strong>{formatMinutesToHoursAndMinutes(totalFocusMin)}</strong>{' '}
                  total
                </p>
              </div>
            );
          })()}
        </GlassSurface>
      </div>

      <StrictExitDialog
        open={strictExitOpen}
        subject={state.subject}
        onCancel={() => setStrictExitOpen(false)}
        onConfirmExit={(reason, note) => {
          setStrictExitOpen(false);
          emergencyExit(reason, note);
        }}
      />
    </div>
  );
};

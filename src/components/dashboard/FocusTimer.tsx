import React, { useEffect, useState } from 'react';
import { Flame, Pause, Play, Plus, RotateCcw, Timer } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';

interface FocusTimerProps {
  streakDays: number;
  reducedMotion: boolean;
  onLogElapsedMinutes: (minutes: number) => void;
}

const PRESET_MINUTES = [25, 45, 60];

export const FocusTimer: React.FC<FocusTimerProps> = ({
  streakDays,
  reducedMotion,
  onLogElapsedMinutes,
}) => {
  const [targetMinutes, setTargetMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const elapsedSeconds = Math.max(0, targetMinutes * 60 - secondsLeft);
  const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const selectPreset = (m: number) => {
    setIsRunning(false);
    setTargetMinutes(m);
    setSecondsLeft(m * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(targetMinutes * 60);
  };

  return (
    <GlassSurface
      variant="panel"
      interactiveHighlight={!reducedMotion}
      className="p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#8878F5]/35 bg-[#8878F5]/14 text-[#B4A9FF]">
            <Timer className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Focus Timer
            </p>
            <div className="mt-0.5 flex items-baseline gap-3">
              <span
                className="font-mono text-2xl font-semibold tracking-tight text-[#F4F5FC] sm:text-3xl"
                aria-live="off"
              >
                {mins}:{secs}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-200">
                <Flame className="h-3 w-3 text-amber-300" />
                {streakDays}d streak
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1.5 mr-1" role="group" aria-label="Timer duration presets">
            {PRESET_MINUTES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => selectPreset(m)}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                  targetMinutes === m
                    ? 'glass-chip-active text-[#F4F5FC]'
                    : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <GlassButton
            type="button"
            variant={isRunning ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => setIsRunning((r) => !r)}
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Start</span>
              </>
            )}
          </GlassButton>

          <GlassButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetTimer}
            aria-label="Reset focus timer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </GlassButton>

          {elapsedSeconds >= 60 && (
            <GlassButton
              type="button"
              variant="blue"
              size="sm"
              onClick={() => onLogElapsedMinutes(elapsedMinutes)}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log {elapsedMinutes}m</span>
            </GlassButton>
          )}
        </div>
      </div>
    </GlassSurface>
  );
};

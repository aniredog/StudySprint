import React, { useCallback, useEffect, useRef } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';

interface WeeklyGoalDialProps {
  value: number;
  onChange: (hours: number) => void;
  error?: string | null;
}

const MAX_HOURS = 80;
const MIN_HOURS = 1;
const HOURS_PER_REV = 12;

/**
 * Interactive multi-revolution circular Weekly Goal Dial (1–80 hours).
 * - 12 primary clock hour positions around the dial
 * - Dragging clockwise crosses 12 -> 13 -> 24 -> ... up to 80 hours seamlessly
 * - Displays completed revolutions clearly via outer revolution pips & label
 */
export const WeeklyGoalDial: React.FC<WeeklyGoalDialProps> = ({
  value,
  onChange,
  error,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const lastAngleRef = useRef<number>(0);
  const accumDegRef = useRef<number>(0);
  const valueRef = useRef<number>(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const safeValue = Math.min(MAX_HOURS, Math.max(0, Math.round(value || 0)));
  const completedRevolutions = Math.floor(Math.max(0, safeValue - 1) / HOURS_PER_REV);
  const positionInRev = safeValue === 0 ? 0 : ((safeValue - 1) % HOURS_PER_REV) + 1;
  const angleDeg = (positionInRev / HOURS_PER_REV) * 360;
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;

  const radius = 84;
  const cx = 110;
  const cy = 110;
  const knobX = cx + radius * Math.cos(angleRad);
  const knobY = cy + radius * Math.sin(angleRad);
  const circumference = 2 * Math.PI * radius;
  const arcLength = (positionInRev / HOURS_PER_REV) * circumference;

  const clampHours = (h: number) => Math.min(MAX_HOURS, Math.max(MIN_HOURS, Math.round(h)));

  const getAngleFromPointer = (clientX: number, clientY: number): number => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    return deg;
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    const deg = getAngleFromPointer(e.clientX, e.clientY);
    lastAngleRef.current = deg;
    accumDegRef.current = 0;

    // Snap within current revolution cleanly on click
    const rawHour = Math.round((deg / 360) * HOURS_PER_REV);
    const hourInRev = rawHour === 0 ? 12 : rawHour;
    const next = clampHours(completedRevolutions * HOURS_PER_REV + hourInRev);
    valueRef.current = next;
    onChange(next);
  };

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!draggingRef.current) return;
      const deg = getAngleFromPointer(e.clientX, e.clientY);
      let delta = deg - lastAngleRef.current;

      // Handle 360 <-> 0 wrap-around smoothly
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;

      lastAngleRef.current = deg;
      accumDegRef.current += delta;

      const degPerHour = 360 / HOURS_PER_REV; // 30 degrees per hour (1:1 with cursor)
      const steps = Math.trunc(accumDegRef.current / degPerHour);
      if (steps !== 0) {
        accumDegRef.current -= steps * degPerHour;
        const next = clampHours((valueRef.current || 1) + steps);
        if (next !== valueRef.current) {
          valueRef.current = next;
          onChange(next);
        }
      }
    },
    [onChange]
  );

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(clampHours((safeValue || 0) + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(clampHours((safeValue || 2) - 1));
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    if (raw === '') {
      onChange(0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      onChange(parsed);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <label
            htmlFor="weekly-goal-input"
            className="text-sm font-medium text-[#F4F5FC]"
          >
            Weekly study-hours dial
          </label>
          <p className="text-xs text-[#A6AEC0]">
            Each full clockwise revolution adds 12 hours (1–80h target).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(15)}
          aria-label="Reset weekly goal to 15 hours"
          className="glass-button-secondary inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs text-[#A6AEC0] hover:text-[#F4F5FC]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-between">
        {/* Circular 12-Hour Multi-Revolution Dial */}
        <div className="relative flex items-center justify-center">
          <svg
            ref={svgRef}
            width="220"
            height="220"
            viewBox="0 0 220 220"
            tabIndex={0}
            role="slider"
            aria-label="Weekly study hours goal dial"
            aria-valuemin={MIN_HOURS}
            aria-valuemax={MAX_HOURS}
            aria-valuenow={safeValue}
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="cursor-grab touch-none select-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8878F5] active:cursor-grabbing"
          >
            <defs>
              <linearGradient id="dial-arc-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8878F5" />
                <stop offset="100%" stopColor="#77A8FF" />
              </linearGradient>
            </defs>

            {/* Outer track */}
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="rgba(8, 10, 18, 0.45)"
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="12"
            />

            {/* Completed revolution subtle inner ring */}
            {completedRevolutions > 0 && (
              <circle
                cx={cx}
                cy={cy}
                r={radius - 13}
                fill="none"
                stroke="rgba(119, 168, 255, 0.28)"
                strokeWidth="2.5"
                strokeDasharray="4 4"
              />
            )}

            {/* Active progress arc */}
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke="url(#dial-arc-grad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${arcLength} ${circumference}`}
              transform={`rotate(-90 ${cx} ${cy})`}
            />

            {/* 12 primary hour markers */}
            {Array.from({ length: 12 }, (_, idx) => {
              const hr = idx + 1;
              const rad = (((hr / 12) * 360 - 90) * Math.PI) / 180;
              const tx = cx + (radius - 26) * Math.cos(rad);
              const ty = cy + (radius - 26) * Math.sin(rad);
              const labelVal = completedRevolutions * 12 + hr;
              return (
                <text
                  key={hr}
                  x={tx}
                  y={ty + 3.5}
                  textAnchor="middle"
                  className="fill-[#A6AEC0] font-mono text-[10px]"
                  opacity={labelVal <= MAX_HOURS ? 0.85 : 0.25}
                >
                  {labelVal <= MAX_HOURS ? labelVal : '·'}
                </text>
              );
            })}

            {/* Center readout */}
            <text
              x={cx}
              y={cy - 4}
              textAnchor="middle"
              className="fill-[#F4F5FC] font-display text-3xl font-semibold"
            >
              {safeValue}h
            </text>
            <text
              x={cx}
              y={cy + 16}
              textAnchor="middle"
              className="fill-[#77A8FF] font-mono text-[10px] uppercase tracking-wider"
            >
              Rev {completedRevolutions + 1} · / wk
            </text>

            {/* Draggable handle */}
            <circle
              cx={knobX}
              cy={knobY}
              r="11"
              fill="#F4F5FC"
              stroke="#8878F5"
              strokeWidth="3.5"
            />
          </svg>
        </div>

        {/* Precision Controls + Revolution Indicators */}
        <div className="flex flex-1 flex-col items-center gap-3 sm:items-start">
          <div className="glass-input inline-flex items-center rounded-xl p-1">
            <button
              type="button"
              onClick={() => onChange(clampHours((safeValue || 1) - 1))}
              aria-label="Decrease weekly hours"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#A6AEC0] transition-colors hover:bg-white/10 hover:text-[#F4F5FC]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              id="weekly-goal-input"
              type="number"
              min={MIN_HOURS}
              max={MAX_HOURS}
              value={value === 0 ? '' : value}
              onChange={handleInputChange}
              className="w-16 bg-transparent text-center font-mono text-base font-semibold text-[#F4F5FC] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              onClick={() => onChange(clampHours((safeValue || 0) + 1))}
              aria-label="Increase weekly hours"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#A6AEC0] transition-colors hover:bg-white/10 hover:text-[#F4F5FC]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-1 text-center sm:text-left">
            <p className="text-xs font-medium text-[#F4F5FC]">
              {completedRevolutions === 0
                ? 'Revolution 1 (1–12 hrs)'
                : `Completed ${completedRevolutions} full ${
                    completedRevolutions === 1 ? 'revolution' : 'revolutions'
                  } (+${completedRevolutions * 12}h)`}
            </p>
            <p className="text-xs text-[#A6AEC0]">
              Target: {safeValue} hours across the rolling 7-day week.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[10, 15, 24, 36].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChange(preset)}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                  safeValue === preset
                    ? 'glass-chip-active text-[#F4F5FC]'
                    : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
                }`}
              >
                {preset}h
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <p className="text-xs text-rose-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

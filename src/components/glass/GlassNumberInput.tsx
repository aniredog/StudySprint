import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface GlassNumberInputProps {
  id?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Custom frosted-glass numeric stepper eliminating ugly native browser
 * up/down spinner controls while preserving direct typing and keyboard accessibility.
 */
export const GlassNumberInput: React.FC<GlassNumberInputProps> = ({
  id,
  value,
  min,
  max,
  step = 1,
  onChange,
  ariaLabel,
  className = '',
}) => {
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n)));

  return (
    <div
      className={`glass-input flex items-center justify-between rounded-xl px-1.5 py-1 ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(clamp(value - step))}
        disabled={value <= min}
        aria-label={`Decrease ${ariaLabel ?? 'value'}`}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#A6AEC0] transition-colors hover:bg-white/10 hover:text-[#F4F5FC] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <Minus className="h-3 w-3" />
      </button>

      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          if (!Number.isNaN(parsed)) {
            onChange(clamp(parsed));
          }
        }}
        className="w-full min-w-0 bg-transparent text-center font-mono text-xs font-medium text-[#F4F5FC] tabular-nums focus:outline-none"
      />

      <button
        type="button"
        onClick={() => onChange(clamp(value + step))}
        disabled={value >= max}
        aria-label={`Increase ${ariaLabel ?? 'value'}`}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#A6AEC0] transition-colors hover:bg-white/10 hover:text-[#F4F5FC] disabled:cursor-not-allowed disabled:opacity-35"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
};

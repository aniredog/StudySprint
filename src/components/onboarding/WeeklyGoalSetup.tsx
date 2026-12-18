import React from 'react';
import { Minus, Plus } from 'lucide-react';

const QUICK_GOALS = [10, 15, 20, 25];

interface WeeklyGoalSetupProps {
  value: number;
  onChange: (hours: number) => void;
  error?: string | null;
}

export const WeeklyGoalSetup: React.FC<WeeklyGoalSetupProps> = ({
  value,
  onChange,
  error,
}) => {
  const clamp = (hours: number) => Math.min(80, Math.max(1, Math.round(hours)));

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
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="weekly-goal-input"
          className="text-sm font-medium text-[#F4F5FC]"
        >
          Weekly study-hours goal
        </label>
        <span className="text-xs text-[#A6AEC0]">1–80 hrs / week</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="glass-input inline-flex items-center rounded-xl p-1">
          <button
            type="button"
            onClick={() => onChange(clamp((value || 1) - 1))}
            aria-label="Decrease weekly hours"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#A6AEC0] transition-colors hover:bg-white/10 hover:text-[#F4F5FC]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <input
            id="weekly-goal-input"
            type="number"
            min={1}
            max={80}
            value={value === 0 ? '' : value}
            onChange={handleInputChange}
            className="w-14 bg-transparent text-center font-mono text-sm font-medium text-[#F4F5FC] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => onChange(clamp((value || 0) + 1))}
            aria-label="Increase weekly hours"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#A6AEC0] transition-colors hover:bg-white/10 hover:text-[#F4F5FC]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Quick weekly hour presets"
        >
          {QUICK_GOALS.map((preset) => {
            const active = value === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onChange(preset)}
                className={`cursor-pointer rounded-lg px-2.5 py-1.5 font-mono text-xs transition-colors ${
                  active
                    ? 'glass-chip-active text-[#F4F5FC]'
                    : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
                }`}
              >
                {preset}h
              </button>
            );
          })}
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

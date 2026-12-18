import React from 'react';

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const GlassInput: React.FC<GlassInputProps> = ({
  id,
  label,
  hint,
  error,
  className = '',
  ...rest
}) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={id} className="text-sm font-medium text-[#F4F5FC]">
            {label}
          </label>
          {hint && <span className="text-xs text-[#A6AEC0]">{hint}</span>}
        </div>
      )}
      <input
        id={id}
        className={`glass-input w-full rounded-xl px-4 py-3 text-sm text-[#F4F5FC] placeholder:text-[#A6AEC0]/60 ${
          error ? 'border-rose-400/60 focus:border-rose-400' : ''
        } ${className}`}
        {...rest}
      />
      {error && (
        <p className="text-xs text-rose-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

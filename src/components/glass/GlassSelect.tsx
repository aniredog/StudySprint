import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface GlassSelectOption {
  value: string;
  label: string;
}

interface GlassSelectProps {
  id?: string;
  value: string;
  options: GlassSelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
  size?: 'sm' | 'md';
}

/**
 * Custom frosted-glass select dropdown replacing native OS <select> menus
 * so options, borders, and hover states stay luminous and readable across themes.
 */
export const GlassSelect: React.FC<GlassSelectProps> = ({
  id,
  value,
  options,
  onChange,
  ariaLabel,
  className = '',
  size = 'md',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0] ?? { value: '', label: 'Select' };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const padClass = size === 'sm' ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5 text-xs sm:text-sm';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`glass-input flex w-full items-center justify-between gap-2 rounded-xl text-left text-[#F4F5FC] transition-all hover:border-white/25 ${padClass}`}
      >
        <span className="truncate">{selectedOption.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#9FC4FF] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-y-auto rounded-2xl border border-white/18 bg-[#0D1224]/95 p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors sm:text-sm ${
                    active
                      ? 'bg-[#8878F5]/22 font-medium text-[#F4F5FC]'
                      : 'text-[#C6CCE0] hover:bg-white/[0.08] hover:text-[#F4F5FC]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#9E92FA]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

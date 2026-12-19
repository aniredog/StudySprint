import React, { useState } from 'react';
import {
  Atom,
  BookOpen,
  Brain,
  Calculator,
  Check,
  Cpu,
  Dna,
  FlaskConical,
  Landmark,
  Languages,
  Plus,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

const PRESET_SUBJECTS = [
  'Mathematics',
  'Computer Science',
  'Physics',
  'Biology',
  'Chemistry',
  'Literature',
  'History',
  'Economics',
  'Psychology',
  'Languages',
];

export function getSubjectIcon(subject: string) {
  const lower = subject.toLowerCase();
  if (lower.includes('math')) return Calculator;
  if (lower.includes('computer') || lower.includes('code')) return Cpu;
  if (lower.includes('phys')) return Atom;
  if (lower.includes('bio')) return Dna;
  if (lower.includes('chem')) return FlaskConical;
  if (lower.includes('lit') || lower.includes('eng')) return BookOpen;
  if (lower.includes('hist')) return Landmark;
  if (lower.includes('econ')) return TrendingUp;
  if (lower.includes('psych')) return Brain;
  if (lower.includes('lang')) return Languages;
  return Sparkles;
}

interface SubjectSelectorProps {
  selected: string[];
  onChange: (subjects: string[]) => void;
  error?: string | null;
}

export const SubjectSelector: React.FC<SubjectSelectorProps> = ({
  selected,
  onChange,
  error,
}) => {
  const [customSubject, setCustomSubject] = useState('');

  const availableSubjects = Array.from(new Set([...PRESET_SUBJECTS, ...selected]));

  const toggleSubject = (subject: string) => {
    if (selected.includes(subject)) {
      onChange(selected.filter((item) => item !== subject));
    } else {
      onChange([...selected, subject]);
    }
  };

  const handleAddCustom = () => {
    const trimmed = customSubject.trim();
    if (!trimmed) return;

    const existingMatch = availableSubjects.find(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );
    const valueToAdd = existingMatch ?? trimmed;

    if (!selected.includes(valueToAdd)) {
      onChange([...selected, valueToAdd]);
    }
    setCustomSubject('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddCustom();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#F4F5FC]">
          Subjects to track
        </span>
        <span className="text-xs text-[#A6AEC0]">
          {selected.length} selected
        </span>
      </div>

      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
        role="group"
        aria-label="Select study subjects"
      >
        {availableSubjects.map((subject) => {
          const isSelected = selected.includes(subject);
          const Icon = getSubjectIcon(subject);
          return (
            <button
              key={subject}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleSubject(subject)}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8878F5] ${
                isSelected
                  ? 'glass-chip-active text-[#F4F5FC]'
                  : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isSelected ? 'text-[#77A8FF]' : 'text-[#A6AEC0]'
                  }`}
                />
                <span className="leading-tight">{subject}</span>
              </span>
              {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#77A8FF]" />}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2 pt-1">
        <input
          type="text"
          value={customSubject}
          onChange={(e) => setCustomSubject(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add another subject..."
          aria-label="Add custom subject"
          maxLength={36}
          className="glass-input flex-1 rounded-xl px-3.5 py-2 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60 sm:text-sm"
        />
        <button
          type="button"
          onClick={handleAddCustom}
          disabled={!customSubject.trim()}
          aria-label="Add subject"
          className="glass-button-secondary inline-flex cursor-pointer items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-medium text-[#F4F5FC] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-300" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';
import { GlassButton } from '../glass/GlassButton';
import type { EmergencyExitReason } from '../../types/study';

interface StrictExitDialogProps {
  open: boolean;
  subject: string;
  onCancel: () => void;
  onConfirmExit: (reason: EmergencyExitReason, customNote?: string) => void;
}

const EXIT_REASONS: Array<{ id: EmergencyExitReason; label: string }> = [
  { id: 'break-needed', label: 'Need an unexpected break' },
  { id: 'urgent-task', label: 'Urgent real-world interruption' },
  { id: 'wrong-subject', label: 'Switched subject / wrong timer' },
  { id: 'other', label: 'Other reason' },
];

export const StrictExitDialog: React.FC<StrictExitDialogProps> = ({
  open,
  subject,
  onCancel,
  onConfirmExit,
}) => {
  const [reason, setReason] = useState<EmergencyExitReason>('break-needed');
  const [note, setNote] = useState('');
  const [holdProgress, setHoldProgress] = useState(0);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  if (!open) return null;

  const handleCancel = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setHoldProgress(0);
    setNote('');
    onCancel();
  };

  const handleConfirm = (selectedReason: EmergencyExitReason, customNote?: string) => {
    setHoldProgress(0);
    setNote('');
    onConfirmExit(selectedReason, customNote);
  };

  const startHold = () => {
    if (intervalRef.current) return;
    const started = Date.now();
    const durationMs = 2500;
    intervalRef.current = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((Date.now() - started) / durationMs) * 100));
      setHoldProgress(pct);
      if (pct >= 100) {
        if (intervalRef.current) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        handleConfirm(reason, note.trim() || undefined);
      }
    }, 50);
  };

  const stopHold = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setHoldProgress(0);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Strict Mode Emergency Exit"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
    >
      <div className="glass-panel w-full max-w-md space-y-4 rounded-3xl border border-white/15 bg-[#0C101E]/95 p-6 text-sm shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-amber-500/15 p-2 text-amber-300">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#F4F5FC]">
                Emergency Exit (Strict Mode)
              </h3>
              <p className="text-xs text-[#A6AEC0]">
                Ending {subject} early is always allowed and logged to Wellbeing.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Cancel emergency exit"
            className="rounded-lg p-1 text-[#A6AEC0] hover:text-[#F4F5FC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-[#F4F5FC]">
            Why are you ending this session early?
          </span>
          <div className="grid grid-cols-1 gap-1.5">
            {EXIT_REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setReason(r.id)}
                className={`rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                  reason === r.id
                    ? 'glass-chip-active text-[#F4F5FC]'
                    : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note (e.g., family call, headache)..."
          maxLength={80}
          className="glass-input w-full rounded-xl px-3 py-2 text-xs text-[#F4F5FC]"
        />

        <div className="flex items-center justify-between gap-3 pt-1">
          <GlassButton type="button" variant="secondary" size="md" onClick={handleCancel}>
            Keep Focusing
          </GlassButton>
          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') startHold();
            }}
            onKeyUp={stopHold}
            className="relative overflow-hidden rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
          >
            <span
              className="absolute inset-y-0 left-0 bg-amber-400/35 transition-all"
              style={{ width: `${holdProgress}%` }}
            />
            <span className="relative inline-flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5" />
              {holdProgress > 0 ? `Holding (${holdProgress}%)...` : 'Hold 2.5s to Exit'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

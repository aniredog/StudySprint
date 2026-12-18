import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { GlassSurface } from './GlassSurface';
import { GlassButton } from './GlassButton';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  reducedMotion?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  reducedMotion = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-desc"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onCancel();
          }}
        >
          <motion.div
            className="w-full max-w-[420px]"
            initial={
              reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }
            }
            transition={{ duration: reducedMotion ? 0.1 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <GlassSurface variant="panel" className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-rose-400/35 bg-rose-500/15 text-rose-300">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <h2
                    id="confirm-dialog-title"
                    className="font-display text-base font-semibold text-[#F4F5FC]"
                  >
                    {title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onCancel}
                  aria-label="Close confirmation"
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-[#A6AEC0] hover:bg-white/10 hover:text-[#F4F5FC]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p
                id="confirm-dialog-desc"
                className="mt-3 text-sm leading-relaxed text-[#A6AEC0]"
              >
                {description}
              </p>

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <GlassButton type="button" variant="ghost" onClick={onCancel}>
                  {cancelLabel}
                </GlassButton>
                <button
                  type="button"
                  onClick={onConfirm}
                  className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/20 px-4 py-2 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  {confirmLabel}
                </button>
              </div>
            </GlassSurface>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

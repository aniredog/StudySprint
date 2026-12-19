import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, ChevronDown, ChevronUp, Clock, GripHorizontal, Trash2, X } from 'lucide-react';
import type { NotificationPreferences, NotificationPosition, StudyAlert } from '../../types/study';

export interface ToastEntry {
  id: string;
  text: string;
  tone?: 'success' | 'info';
  timestamp: string;
}

interface NotificationCenterProps {
  alerts: StudyAlert[];
  toasts: ToastEntry[];
  history: ToastEntry[];
  prefs: NotificationPreferences;
  reducedMotion: boolean;
  onDismissToast: (id: string) => void;
  onDismissAlert: (id: string) => void;
  onSnoozeAlert: (id: string) => void;
  onClearAll: () => void;
}

const POSITION_CLASSES: Record<NotificationPosition, string> = {
  'top-right': 'bottom-24 right-4 lg:bottom-auto lg:top-24 lg:right-6 items-end',
  'top-left': 'bottom-24 left-4 lg:bottom-auto lg:top-24 lg:left-6 items-start',
  'bottom-right': 'bottom-24 right-4 lg:bottom-6 lg:right-6 items-end',
  'bottom-left': 'bottom-24 left-4 lg:bottom-6 lg:left-6 items-start',
};

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  alerts,
  toasts,
  history,
  prefs,
  reducedMotion,
  onDismissToast,
  onDismissAlert,
  onSnoozeAlert,
  onClearAll,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const visibleAlerts = alerts.filter((a) => {
    if (a.type === 'inactive-subject' && !prefs.inactivityEnabled) return false;
    if (a.type === 'weekly-goal' && !prefs.goalEnabled) return false;
    if (prefs.dismissedIds.includes(a.id)) return false;
    const snoozeUntil = prefs.snoozedIds[a.id];
    if (snoozeUntil && snoozeUntil > nowMs) return false;
    return true;
  });

  const posClass = POSITION_CLASSES[prefs.position] ?? POSITION_CLASSES['top-right'];

  return (
    <div
      className={`pointer-events-none fixed z-40 flex max-w-sm flex-col gap-2 ${posClass}`}
      aria-live="polite"
    >
      {/* Active Toast Stack */}
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="glass-floating pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-2.5 text-xs font-medium text-[#F4F5FC] shadow-2xl"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#77A8FF]" />
            <span className="flex-1">{t.text}</span>
            <button
              type="button"
              onClick={() => onDismissToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-[#A6AEC0] hover:bg-white/10 hover:text-[#F4F5FC]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Moveable Expandable Notification Tray Pill */}
      {(visibleAlerts.length > 0 || history.length > 0) && (
        <motion.div
          drag
          dragMomentum={false}
          className="pointer-events-auto flex flex-col items-end gap-2"
        >
          <div className="glass-floating inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-[#F4F5FC] hover:border-[#8878F5]/50">
            <span
              className="cursor-grab touch-none rounded-full p-0.5 text-[#A6AEC0] hover:text-[#F4F5FC] active:cursor-grabbing"
              title="Drag to move Reminders"
              aria-label="Drag to move Reminders"
            >
              <GripHorizontal className="h-3.5 w-3.5" />
            </span>
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="inline-flex items-center gap-1.5 pr-1"
            >
              <Bell className="h-3.5 w-3.5 text-[#8878F5]" />
              <span>Reminders ({visibleAlerts.length})</span>
              {expanded ? (
                <ChevronUp className="h-3.5 w-3.5 text-[#A6AEC0]" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-[#A6AEC0]" />
              )}
            </button>
          </div>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                className="glass-panel w-[min(90vw,340px)] rounded-2xl p-4 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#A6AEC0]">
                    Notification Center
                  </span>
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="inline-flex items-center gap-1 text-[11px] text-[#A6AEC0] hover:text-[#F4F5FC]"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Clear all</span>
                  </button>
                </div>

                <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
                  {visibleAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="rounded-xl border border-white/10 bg-[#080A12]/55 p-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-[#F4F5FC]">{alert.title}</p>
                        <button
                          type="button"
                          onClick={() => onDismissAlert(alert.id)}
                          aria-label={`Dismiss ${alert.title}`}
                          className="text-[#A6AEC0] hover:text-[#F4F5FC]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-1 text-[#A6AEC0]">{alert.message}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSnoozeAlert(alert.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-0.5 text-[11px] text-[#77A8FF] hover:bg-white/5"
                        >
                          <Clock className="h-3 w-3" />
                          <span>Snooze 1h</span>
                        </button>
                      </div>
                    </div>
                  ))}

                  {history.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2 text-[11px] text-[#A6AEC0]"
                    >
                      <p className="text-[#F4F5FC]">{item.text}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

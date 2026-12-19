import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Command,
  History,
  LayoutDashboard,
  Plus,
  Search,
  Settings,
  Target,
  Timer,
} from 'lucide-react';
import type { DashboardSection } from '../dashboard/GlassSidebar';

interface CommandAction {
  id: string;
  label: string;
  hint: string;
  icon: typeof LayoutDashboard;
  run: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (section: DashboardSection) => void;
  onLogSession: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onLogSession,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const actions = useMemo<CommandAction[]>(
    () => [
      {
        id: 'log-session',
        label: 'Log New Study Session',
        hint: 'Action',
        icon: Plus,
        run: () => {
          onClose();
          onLogSession();
        },
      },
      {
        id: 'go-overview',
        label: 'Go to Dashboard Overview',
        hint: 'Navigate',
        icon: LayoutDashboard,
        run: () => {
          onNavigate('overview');
          onClose();
        },
      },
      {
        id: 'go-timer',
        label: 'Open Focus Timer 3.0',
        hint: 'Navigate',
        icon: Timer,
        run: () => {
          onNavigate('timer');
          onClose();
        },
      },
      {
        id: 'go-planner',
        label: 'Open Tasks, Calendar & Exams',
        hint: 'Navigate',
        icon: CalendarDays,
        run: () => {
          onNavigate('planner');
          onClose();
        },
      },
      {
        id: 'go-subjects',
        label: 'Open Subject Intelligence & Topic Mastery',
        hint: 'Navigate',
        icon: BookOpen,
        run: () => {
          onNavigate('subjects');
          onClose();
        },
      },
      {
        id: 'go-analytics',
        label: 'Open Analytics & Learning Reports',
        hint: 'Navigate',
        icon: BarChart3,
        run: () => {
          onNavigate('analytics');
          onClose();
        },
      },
      {
        id: 'go-sessions',
        label: 'Open Session History & Timeline',
        hint: 'Navigate',
        icon: History,
        run: () => {
          onNavigate('sessions');
          onClose();
        },
      },
      {
        id: 'go-goals',
        label: 'Open Goals & Forecasting',
        hint: 'Navigate',
        icon: Target,
        run: () => {
          onNavigate('goals');
          onClose();
        },
      },
      {
        id: 'go-settings',
        label: 'Open Theme Studio & Data Backup',
        hint: 'Navigate',
        icon: Settings,
        run: () => {
          onNavigate('settings');
          onClose();
        },
      },
    ],
    [onClose, onLogSession, onNavigate]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q));
  }, [actions, query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Global command palette"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-20 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="glass-panel w-full max-w-lg overflow-hidden rounded-2xl border border-white/20 p-2 shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-white/10 px-3 py-2.5">
              <Search className="h-4 w-4 text-[#77A8FF]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or jump to a workspace…"
                className="w-full bg-transparent text-sm text-[#F4F5FC] placeholder:text-[#A6AEC0]/65 focus:outline-none"
              />
              <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#A6AEC0]">
                <Command className="h-3 w-3" />K
              </span>
            </div>

            <ul className="mt-1.5 max-h-72 space-y-1 overflow-y-auto p-1">
              {filtered.length === 0 ? (
                <li className="px-3 py-4 text-center text-xs text-[#A6AEC0]">
                  No matching commands.
                </li>
              ) : (
                filtered.map((action) => {
                  const Icon = action.icon;
                  return (
                    <li key={action.id}>
                      <button
                        type="button"
                        onClick={action.run}
                        className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs text-[#F4F5FC] transition-colors hover:bg-[#8878F5]/20"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 text-[#9FC4FF]" />
                          <span className="font-medium">{action.label}</span>
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#A6AEC0]">
                          {action.hint}
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

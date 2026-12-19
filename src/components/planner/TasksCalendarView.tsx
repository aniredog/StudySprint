import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Plus,
  Trash2,
} from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import { loadTasks, persistTasks } from '../../services/storage';
import {
  formatMinutesToHoursAndMinutes,
  toLocalDateString,
} from '../../utils/studyStats';
import { playReminderChime } from '../../utils/soundEngine';
import type { StudySession, StudyTask } from '../../types/study';

interface TasksCalendarViewProps {
  sessions: StudySession[];
  subjects: string[];
  reducedMotion: boolean;
  soundEnabled?: boolean;
  onLogSessionForDate: (date: string, subject?: string) => void;
  onNotify: (msg: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const TasksCalendarView: React.FC<TasksCalendarViewProps> = ({
  sessions,
  subjects,
  reducedMotion,
  soundEnabled = true,
  onLogSessionForDate,
  onNotify,
}) => {
  const [tasks, setTasks] = useState<StudyTask[]>(() => loadTasks());
  const [taskFilter, setTaskFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(subjects[0] ?? 'Mathematics');
  const [dueDate, setDueDate] = useState(toLocalDateString());
  const [priority, setPriority] = useState<StudyTask['priority']>('medium');

  const todayStr = toLocalDateString();
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const commitTasks = (next: StudyTask[]) => {
    setTasks(next);
    persistTasks(next);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    const created: StudyTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: clean,
      subject,
      dueDate: dueDate || undefined,
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    commitTasks([created, ...tasks]);
    setTitle('');
    onNotify(`Added task "${clean}".`);
  };

  const toggleTask = (id: string) => {
    const next = tasks.map((t) => {
      if (t.id !== id) return t;
      const nowDone = !t.completed;
      if (nowDone) playReminderChime(soundEnabled);
      return { ...t, completed: nowDone };
    });
    commitTasks(next);
  };

  const deleteTask = (id: string) => {
    commitTasks(tasks.filter((t) => t.id !== id));
    onNotify('Task removed.');
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (taskFilter === 'active') return !t.completed;
      if (taskFilter === 'completed') return t.completed;
      return true;
    });
  }, [tasks, taskFilter]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ dateStr: string; day: number } | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      cells.push({ dateStr: toLocalDateString(dt), day: d });
    }
    return cells;
  }, [viewMonth]);

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, StudySession[]>();
    sessions.forEach((s) => {
      const arr = map.get(s.date) ?? [];
      arr.push(s);
      map.set(s.date, arr);
    });
    return map;
  }, [sessions]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, StudyTask[]>();
    tasks.forEach((t) => {
      if (!t.dueDate) return;
      const arr = map.get(t.dueDate) ?? [];
      arr.push(t);
      map.set(t.dueDate, arr);
    });
    return map;
  }, [tasks]);

  const selectedSessions = sessionsByDate.get(selectedDate) ?? [];
  const selectedTasks = tasksByDate.get(selectedDate) ?? [];

  const monthLabel = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <GlassSurface
        variant="panel"
        accent="violet"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6 xl:col-span-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Study To-Do
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
              Tasks &amp; Deadlines
            </h2>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[11px] text-[#A6AEC0]">
            {tasks.filter((t) => !t.completed).length} pending
          </span>
        </div>

        <form onSubmit={handleAddTask} className="mt-4 space-y-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a study task (e.g. Finish Ch. 4 problems)…"
            maxLength={90}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60 sm:text-sm"
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <GlassSelect
                value={subject}
                onChange={setSubject}
                ariaLabel="Task subject"
                size="sm"
                options={(subjects.length ? subjects : ['Mathematics']).map((s) => ({
                  value: s,
                  label: s,
                }))}
              />
            </div>
            <div className="sm:col-span-5">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label="Task due date"
                className="glass-input w-full rounded-xl px-2.5 py-2 text-xs text-[#F4F5FC] [color-scheme:dark]"
              />
            </div>
            <div className="sm:col-span-3">
              <GlassSelect
                value={priority}
                onChange={(v) => setPriority(v as StudyTask['priority'])}
                ariaLabel="Task priority"
                size="sm"
                options={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                ]}
              />
            </div>
          </div>
          <GlassButton type="submit" variant="primary" size="sm" className="w-full">
            <Plus className="h-3.5 w-3.5" />
            <span>Add Task</span>
          </GlassButton>
        </form>

        <div className="mt-4 flex gap-1.5">
          {(['all', 'active', 'completed'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setTaskFilter(f)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium capitalize ${
                taskFilter === f
                  ? 'glass-chip-active text-[#F4F5FC]'
                  : 'glass-chip text-[#A6AEC0]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
          {filteredTasks.length === 0 ? (
            <li className="rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-6 text-center text-xs text-[#A6AEC0]">
              No {taskFilter === 'all' ? '' : taskFilter} tasks yet.
            </li>
          ) : (
            filteredTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-start justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#080A12]/45 p-3 text-xs"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
                  className="mt-0.5 shrink-0 text-[#9E92FA] hover:text-[#77A8FF]"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-[18px] w-[18px] text-emerald-400" />
                  ) : (
                    <Circle className="h-[18px] w-[18px]" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={`font-medium ${
                      task.completed ? 'line-through text-[#A6AEC0]/60' : 'text-[#F4F5FC]'
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#A6AEC0]">
                    <span className="rounded bg-[#8878F5]/15 px-1.5 py-0.5 text-[#D5CEFF]">
                      {task.subject}
                    </span>
                    {task.dueDate && <span>Due {task.dueDate}</span>}
                    <span
                      className={`rounded px-1.5 py-0.5 capitalize ${
                        task.priority === 'high'
                          ? 'bg-rose-500/15 text-rose-200'
                          : task.priority === 'medium'
                            ? 'bg-amber-400/15 text-amber-200'
                            : 'bg-white/10 text-[#A6AEC0]'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete task ${task.title}`}
                  className="rounded-lg p-1 text-[#A6AEC0] hover:bg-white/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))
          )}
        </ul>
      </GlassSurface>

      <GlassSurface
        variant="panel"
        accent="blue"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6 xl:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-[#77A8FF]" />
            <h2 className="font-display text-lg font-semibold text-[#F4F5FC]">
              {monthLabel}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
              }
              aria-label="Previous month"
              className="glass-chip rounded-xl p-2 text-[#A6AEC0] hover:text-[#F4F5FC]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                setSelectedDate(todayStr);
              }}
              className="glass-chip rounded-xl px-3 py-1.5 text-xs font-medium text-[#F4F5FC]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() =>
                setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
              }
              aria-label="Next month"
              className="glass-chip rounded-xl p-2 text-[#A6AEC0] hover:text-[#F4F5FC]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center font-mono text-[10px] uppercase tracking-wider text-[#A6AEC0]">
          {WEEKDAYS.map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {calendarDays.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} className="h-14 sm:h-16" />;
            const daySessions = sessionsByDate.get(cell.dateStr) ?? [];
            const dayTasks = tasksByDate.get(cell.dateStr) ?? [];
            const totalMin = daySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
            const isSelected = selectedDate === cell.dateStr;
            const isToday = todayStr === cell.dateStr;

            return (
              <button
                key={cell.dateStr}
                type="button"
                onClick={() => setSelectedDate(cell.dateStr)}
                className={`flex h-14 flex-col items-start justify-between rounded-xl border p-1.5 text-left transition-all sm:h-16 sm:p-2 ${
                  isSelected
                    ? 'border-[#8878F5]/75 bg-[#8878F5]/22 shadow-[0_0_18px_rgba(136,120,245,0.28)]'
                    : isToday
                      ? 'border-[#77A8FF]/55 bg-[#77A8FF]/12'
                      : 'border-white/10 bg-[#080A12]/40 hover:border-white/25'
                }`}
              >
                <span className="font-mono text-[11px] font-semibold text-[#F4F5FC]">
                  {cell.day}
                </span>
                <div className="flex w-full items-center justify-between gap-1">
                  {totalMin > 0 ? (
                    <span className="truncate rounded bg-[#77A8FF]/20 px-1 py-0.5 font-mono text-[9px] text-[#B8D4FF]">
                      {formatMinutesToHoursAndMinutes(totalMin)}
                    </span>
                  ) : (
                    <span />
                  )}
                  {dayTasks.length > 0 && (
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300"
                      title={`${dayTasks.length} task(s)`}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-2xl border border-white/10 bg-[#080A12]/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A6AEC0]">
                Selected Date
              </p>
              <p className="text-sm font-semibold text-[#F4F5FC]">{selectedDate}</p>
            </div>
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={() => onLogSessionForDate(selectedDate)}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Session</span>
            </GlassButton>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div>
              <p className="font-medium text-[#A6AEC0]">
                Study Sessions ({selectedSessions.length})
              </p>
              {selectedSessions.length === 0 ? (
                <p className="mt-1 text-[#A6AEC0]/65">No sessions on this date.</p>
              ) : (
                <ul className="mt-1.5 space-y-1">
                  {selectedSessions.map((s) => (
                    <li key={s.id} className="text-[#F4F5FC]">
                      • {s.subject} ({formatMinutesToHoursAndMinutes(s.durationMinutes)})
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="font-medium text-[#A6AEC0]">
                Due Tasks ({selectedTasks.length})
              </p>
              {selectedTasks.length === 0 ? (
                <p className="mt-1 text-[#A6AEC0]/65">No tasks due on this date.</p>
              ) : (
                <ul className="mt-1.5 space-y-1">
                  {selectedTasks.map((t) => (
                    <li
                      key={t.id}
                      className={t.completed ? 'line-through text-[#A6AEC0]' : 'text-[#F4F5FC]'}
                    >
                      • {t.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </GlassSurface>
    </div>
  );
};

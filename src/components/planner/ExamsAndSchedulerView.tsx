import React, { useMemo, useState } from 'react';
import { Bell, CalendarClock, GraduationCap, Plus, Shield, Sparkles, Timer, Trash2 } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import { GlassNumberInput } from '../glass/GlassNumberInput';
import { GlassSwitch } from '../glass/GlassSwitch';
import {
  createUniqueId,
  getOrCreateDeviceId,
  loadExams,
  loadSchedule,
  loadTopics,
  persistExams,
  persistSchedule,
} from '../../services/storage';
import { diffDaysBetween, toLocalDateString } from '../../utils/studyStats';
import type {
  ExamItem,
  ScheduleBlock,
  ScheduleRecurrence,
  StudySession,
} from '../../types/study';

interface ExamsAndSchedulerViewProps {
  subjects: string[];
  sessions: StudySession[];
  weeklyHoursGoal: number | null;
  reducedMotion: boolean;
  onNotify: (msg: string) => void;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const ExamsAndSchedulerView: React.FC<ExamsAndSchedulerViewProps> = ({
  subjects,
  sessions,
  weeklyHoursGoal,
  reducedMotion,
  onNotify,
}) => {
  const [exams, setExams] = useState<ExamItem[]>(() => loadExams());
  const [schedule, setSchedule] = useState<ScheduleBlock[]>(() => loadSchedule());
  const [topics] = useState(() => loadTopics());

  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState(subjects[0] ?? 'Mathematics');
  const [examDate, setExamDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return toLocalDateString(d);
  });
  const [targetScore, setTargetScore] = useState('');

  const [dailyHours, setDailyHours] = useState(2);
  const [schedView, setSchedView] = useState<'grid' | 'list'>('grid');
  const [blockSubject, setBlockSubject] = useState(subjects[0] ?? 'Mathematics');
  const [blockDay, setBlockDay] = useState(1);
  const [blockTime, setBlockTime] = useState('18:00');
  const [blockDuration, setBlockDuration] = useState(45);
  const [blockRecurrence, setBlockRecurrence] =
    useState<ScheduleRecurrence>('weekly');
  const [blockTopic, setBlockTopic] = useState('');
  const [blockAutoStart, setBlockAutoStart] = useState(false);
  const [blockEnableShield, setBlockEnableShield] = useState(true);
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? window.Notification.permission
      : 'unsupported'
  );

  const todayStr = toLocalDateString();

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = examTitle.trim();
    if (!clean || !examDate) return;
    const created: ExamItem = {
      id: `exam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: clean,
      subject: examSubject,
      examDate,
      targetScore: targetScore.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    const next = [...exams, created].sort((a, b) => a.examDate.localeCompare(b.examDate));
    setExams(next);
    persistExams(next);
    setExamTitle('');
    setTargetScore('');
    onNotify(`Added exam "${clean}".`);
  };

  const handleDeleteExam = (id: string) => {
    const next = exams.filter((ex) => ex.id !== id);
    setExams(next);
    persistExams(next);
    onNotify('Exam removed.');
  };

  const generateSmartSchedule = () => {
    const activeSubjects = subjects.length ? subjects : ['Mathematics', 'Physics', 'Computer Science'];
    const blockMinutes = Math.max(30, Math.min(90, Math.round((dailyHours * 60) / 2)));
    const blocks: ScheduleBlock[] = [];

    const nowIso = new Date().toISOString();
    const deviceId = getOrCreateDeviceId();
    for (let day = 1; day <= 6; day++) {
      const subjA = activeSubjects[(day - 1) % activeSubjects.length];
      const subjB = activeSubjects[day % activeSubjects.length];
      blocks.push({
        id: `sched-${day}-a-${Date.now()}`,
        dayOfWeek: day,
        startTime: '17:00',
        durationMinutes: blockMinutes,
        subject: subjA,
        topic: exams.find((ex) => ex.subject === subjA) ? 'Exam Prep' : 'Core Revision',
        recurrence: 'weekly',
        reminderMinutesBefore: 5,
        updatedAt: nowIso,
        revision: 1,
        deviceId,
      });
      if (dailyHours >= 2) {
        blocks.push({
          id: `sched-${day}-b-${Date.now()}`,
          dayOfWeek: day,
          startTime: '19:00',
          durationMinutes: blockMinutes,
          subject: subjB,
          topic: 'Practice & Recall',
          recurrence: 'weekly',
          reminderMinutesBefore: 5,
          updatedAt: nowIso,
          revision: 1,
          deviceId,
        });
      }
    }
    setSchedule(blocks);
    persistSchedule(blocks);
    onNotify(`Generated ${blocks.length} weekly study blocks (${weeklyHoursGoal ?? dailyHours * 6}h target).`);
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const created: ScheduleBlock = {
      id: createUniqueId('sched-custom'),
      dayOfWeek: blockDay,
      startTime: blockTime || '18:00',
      durationMinutes: Math.max(15, Math.min(240, blockDuration)),
      subject: blockSubject,
      topic: blockTopic.trim() || undefined,
      recurrence: blockRecurrence,
      date: blockRecurrence === 'once' ? todayStr : undefined,
      autoStartTimer: blockAutoStart,
      enableShield: blockEnableShield,
      reminderMinutesBefore: 5,
      updatedAt: new Date().toISOString(),
      revision: 1,
      deviceId: getOrCreateDeviceId(),
    };
    const next = [...schedule, created].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
    setSchedule(next);
    persistSchedule(next);
    setBlockTopic('');
    onNotify(`Scheduled ${created.subject} (${created.recurrence ?? 'weekly'}).`);
  };

  const requestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const perm = await window.Notification.requestPermission();
      setNotifPerm(perm);
      if (perm === 'granted') {
        onNotify('Browser schedule reminders enabled.');
      }
    } catch {
      // Ignore permission errors
    }
  };

  const removeBlock = (id: string) => {
    const next = schedule.filter((b) => b.id !== id);
    setSchedule(next);
    persistSchedule(next);
  };

  const mockTests = useMemo(
    () => sessions.filter((s) => s.sessionType === 'mock-test'),
    [sessions]
  );

  return (
    <div className="space-y-6">
      <GlassSurface
        variant="panel"
        accent="violet"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Exam Command Centre
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
              Countdowns, Syllabus Prep &amp; Mock Tests
            </h2>
          </div>
          <GraduationCap className="h-5 w-5 text-[#9E92FA]" />
        </div>

        <form onSubmit={handleAddExam} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <input
              type="text"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              placeholder="Exam title (e.g. Midterm Calculus)…"
              maxLength={60}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60"
            />
          </div>
          <div className="sm:col-span-3">
            <GlassSelect
              value={examSubject}
              onChange={setExamSubject}
              ariaLabel="Exam subject"
              size="sm"
              options={(subjects.length ? subjects : ['Mathematics']).map((s) => ({
                value: s,
                label: s,
              }))}
            />
          </div>
          <div className="sm:col-span-2">
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              aria-label="Exam date"
              className="glass-input w-full rounded-xl px-2.5 py-2 text-xs text-[#F4F5FC] [color-scheme:dark]"
            />
          </div>
          <div className="sm:col-span-2">
            <input
              type="text"
              value={targetScore}
              onChange={(e) => setTargetScore(e.target.value)}
              placeholder="Target (e.g. 90%)"
              maxLength={20}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60"
            />
          </div>
          <div className="sm:col-span-1">
            <GlassButton type="submit" variant="primary" size="sm" className="w-full" aria-label="Add exam">
              <Plus className="h-3.5 w-3.5" />
            </GlassButton>
          </div>
        </form>

        {exams.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-6 text-center text-xs text-[#A6AEC0]">
            No upcoming exams added yet. Add an exam date above to track countdowns and syllabus readiness.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {exams.map((ex) => {
              const daysLeft = diffDaysBetween(todayStr, ex.examDate);
              const subjTopics = topics.filter((t) => t.subject === ex.subject);
              const mastered = subjTopics.filter((t) => t.status === 'completed').length;
              const masteryPct =
                subjTopics.length > 0 ? Math.round((mastered / subjTopics.length) * 100) : null;

              return (
                <div
                  key={ex.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-[#080A12]/45 p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#8878F5]/20 px-2 py-0.5 text-[11px] font-medium text-[#D5CEFF]">
                        {ex.subject}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                          daysLeft <= 3
                            ? 'bg-rose-500/20 text-rose-200'
                            : daysLeft <= 10
                              ? 'bg-amber-400/20 text-amber-200'
                              : 'bg-[#77A8FF]/18 text-[#9FC4FF]'
                        }`}
                      >
                        {daysLeft === 0
                          ? 'Today'
                          : daysLeft > 0
                            ? `${daysLeft}d left`
                            : `${Math.abs(daysLeft)}d ago`}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#F4F5FC]">{ex.title}</h3>
                    <p className="font-mono text-[11px] text-[#A6AEC0]">
                      {ex.examDate}
                      {ex.targetScore ? ` · Target: ${ex.targetScore}` : ''}
                      {masteryPct !== null ? ` · Syllabus: ${masteryPct}%` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteExam(ex.id)}
                    aria-label={`Delete exam ${ex.title}`}
                    className="rounded-lg p-1.5 text-[#A6AEC0] hover:bg-white/10 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {mockTests.length > 0 && (
          <div className="mt-4 rounded-2xl border border-white/10 bg-[#080A12]/40 p-3.5 text-xs">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#A6AEC0]">
              Recent Mock Tests ({mockTests.length})
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {mockTests.slice(0, 5).map((m) => (
                <span
                  key={m.id}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[#F4F5FC]"
                >
                  {m.subject} · {m.date} · Conf {m.confidence}/5
                </span>
              ))}
            </div>
          </div>
        )}
      </GlassSurface>

      <GlassSurface
        variant="panel"
        accent="blue"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Smart Study Scheduler
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
              Suggested Weekly Timetable
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {notifPerm === 'default' && (
              <GlassButton variant="secondary" size="sm" onClick={() => void requestNotifications()}>
                <Bell className="h-3.5 w-3.5" />
                <span>Enable Alerts</span>
              </GlassButton>
            )}
            <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setSchedView('grid')}
                className={`rounded-lg px-2.5 py-1 ${schedView === 'grid' ? 'bg-white/10 text-[#F4F5FC]' : 'text-[#A6AEC0]'}`}
              >
                Weekly Grid
              </button>
              <button
                type="button"
                onClick={() => setSchedView('list')}
                className={`rounded-lg px-2.5 py-1 ${schedView === 'list' ? 'bg-white/10 text-[#F4F5FC]' : 'text-[#A6AEC0]'}`}
              >
                List
              </button>
            </div>
            <span className="text-xs text-[#A6AEC0]">Hrs/day:</span>
            <GlassNumberInput
              min={1}
              max={8}
              value={dailyHours}
              onChange={setDailyHours}
              ariaLabel="Available hours per day"
              className="w-24"
            />
            <GlassButton variant="blue" size="sm" onClick={generateSmartSchedule}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Generate Timetable</span>
            </GlassButton>
          </div>
        </div>

        {/* Manual Recurring Block Creator */}
        <form
          onSubmit={handleAddBlock}
          className="mt-4 space-y-2.5 rounded-2xl border border-white/10 bg-[#080A12]/40 p-3.5 text-xs"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-12">
            <div className="col-span-2 sm:col-span-3">
              <GlassSelect
                value={blockSubject}
                onChange={setBlockSubject}
                ariaLabel="Scheduled subject"
                size="sm"
                options={(subjects.length ? subjects : ['Mathematics']).map((s) => ({
                  value: s,
                  label: s,
                }))}
              />
            </div>
            <div className="sm:col-span-2">
              <GlassSelect
                value={blockRecurrence}
                onChange={(v) => setBlockRecurrence(v as ScheduleRecurrence)}
                ariaLabel="Recurrence"
                size="sm"
                options={[
                  { value: 'weekly', label: 'Weekly' },
                  { value: 'weekdays', label: 'Weekdays' },
                  { value: 'daily', label: 'Daily' },
                  { value: 'once', label: 'Today Once' },
                ]}
              />
            </div>
            <div className="sm:col-span-2">
              <GlassSelect
                value={String(blockDay)}
                onChange={(v) => setBlockDay(Number(v))}
                ariaLabel="Day of week"
                size="sm"
                options={DAY_NAMES.map((d, idx) => ({
                  value: String(idx),
                  label: d,
                }))}
              />
            </div>
            <div className="sm:col-span-2">
              <input
                type="time"
                value={blockTime}
                onChange={(e) => setBlockTime(e.target.value)}
                aria-label="Start time"
                className="glass-input w-full rounded-xl px-2.5 py-2 text-xs text-[#F4F5FC] [color-scheme:dark]"
              />
            </div>
            <div className="sm:col-span-2">
              <GlassNumberInput
                min={15}
                max={240}
                value={blockDuration}
                onChange={setBlockDuration}
                ariaLabel="Block duration in minutes"
              />
            </div>
            <div className="sm:col-span-1">
              <GlassButton type="submit" variant="primary" size="sm" className="w-full" aria-label="Add schedule block">
                <Plus className="h-3.5 w-3.5" />
              </GlassButton>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={blockTopic}
              onChange={(e) => setBlockTopic(e.target.value)}
              placeholder="Optional topic (e.g. Organic Chemistry Ch. 4)..."
              maxLength={60}
              className="glass-input min-w-[200px] flex-1 rounded-xl px-3 py-1.5 text-xs text-[#F4F5FC]"
            />
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-[11px] text-[#A6AEC0]">
                <span>Auto-start timer</span>
                <GlassSwitch
                  checked={blockAutoStart}
                  ariaLabel="Auto-start timer on schedule"
                  onChange={setBlockAutoStart}
                />
              </label>
              <label className="flex items-center gap-2 text-[11px] text-[#A6AEC0]">
                <span>Enable Shield</span>
                <GlassSwitch
                  checked={blockEnableShield}
                  ariaLabel="Enable Focus Shield on schedule"
                  onChange={setBlockEnableShield}
                />
              </label>
            </div>
          </div>
        </form>

        {schedule.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-6 text-center text-xs text-[#A6AEC0]">
            <CalendarClock className="mx-auto h-6 w-6 text-[#77A8FF]" />
            <p className="mt-2">
              Add a recurring block above or click <strong>Generate Timetable</strong> to build your weekly plan.
            </p>
          </div>
        ) : schedView === 'grid' ? (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
            {DAY_NAMES.map((dayName, dayIdx) => {
              const dayBlocks = schedule
                .filter((b) => {
                  const rec = b.recurrence ?? 'weekly';
                  if (rec === 'daily') return true;
                  if (rec === 'weekdays') return dayIdx >= 1 && dayIdx <= 5;
                  return b.dayOfWeek === dayIdx;
                })
                .sort((a, b) => a.startTime.localeCompare(b.startTime));
              return (
                <div
                  key={dayName}
                  className="rounded-2xl border border-white/10 bg-[#080A12]/40 p-2.5 text-xs"
                >
                  <p className="mb-2 border-b border-white/10 pb-1.5 text-center font-mono text-[11px] font-semibold text-[#77A8FF]">
                    {dayName}
                  </p>
                  {dayBlocks.length === 0 ? (
                    <p className="py-4 text-center text-[10px] text-[#A6AEC0]/60">
                      Rest
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {dayBlocks.map((block) => (
                        <div
                          key={`${dayIdx}-${block.id}`}
                          className="group relative rounded-xl border border-white/10 bg-white/[0.03] p-2"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-[10px] text-[#A8C8FF]">
                              {block.startTime} · {block.durationMinutes}m
                            </span>
                            <button
                              type="button"
                              onClick={() => removeBlock(block.id)}
                              aria-label={`Remove ${block.subject} block`}
                              className="rounded p-0.5 text-[#A6AEC0] opacity-70 hover:text-rose-300 hover:opacity-100"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                          <p className="mt-1 truncate font-semibold text-[#F4F5FC]">
                            {block.subject}
                          </p>
                          {block.topic && (
                            <p className="truncate text-[10px] text-[#A6AEC0]">
                              {block.topic}
                            </p>
                          )}
                          <div className="mt-1 flex items-center gap-1.5 text-[9px] text-[#A6AEC0]">
                            <span className="uppercase">{block.recurrence ?? 'weekly'}</span>
                            {block.autoStartTimer && <Timer className="h-2.5 w-2.5 text-emerald-300" />}
                            {block.enableShield && <Shield className="h-2.5 w-2.5 text-[#77A8FF]" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {schedule.map((block) => (
              <div
                key={block.id}
                className="flex items-start justify-between gap-2 rounded-2xl border border-white/10 bg-[#080A12]/45 p-3.5 text-xs"
              >
                <div>
                  <p className="font-mono text-[11px] text-[#77A8FF]">
                    {block.recurrence === 'daily'
                      ? 'Daily'
                      : block.recurrence === 'weekdays'
                        ? 'Weekdays'
                        : DAY_NAMES[block.dayOfWeek]}{' '}
                    · {block.startTime} ({block.durationMinutes}m)
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#F4F5FC]">{block.subject}</p>
                  {block.topic && <p className="mt-0.5 text-[#A6AEC0]">{block.topic}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => removeBlock(block.id)}
                  aria-label={`Remove ${block.subject} block`}
                  className="rounded-lg p-1 text-[#A6AEC0] hover:bg-white/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </GlassSurface>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { CalendarClock, GraduationCap, Plus, Sparkles, Trash2 } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import { GlassNumberInput } from '../glass/GlassNumberInput';
import {
  loadExams,
  loadSchedule,
  loadTopics,
  persistExams,
  persistSchedule,
} from '../../services/storage';
import { diffDaysBetween, toLocalDateString } from '../../utils/studyStats';
import type { ExamItem, ScheduleBlock, StudySession } from '../../types/study';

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

  // Exam form
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState(subjects[0] ?? 'Mathematics');
  const [examDate, setExamDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return toLocalDateString(d);
  });
  const [targetScore, setTargetScore] = useState('');

  // Scheduler controls
  const [dailyHours, setDailyHours] = useState(2);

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
      });
      if (dailyHours >= 2) {
        blocks.push({
          id: `sched-${day}-b-${Date.now()}`,
          dayOfWeek: day,
          startTime: '19:00',
          durationMinutes: blockMinutes,
          subject: subjB,
          topic: 'Practice & Recall',
        });
      }
    }
    setSchedule(blocks);
    persistSchedule(blocks);
    onNotify(`Generated ${blocks.length} weekly study blocks (${weeklyHoursGoal ?? dailyHours * 6}h target).`);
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
      {/* Exam Command Centre */}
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

      {/* Smart Study Scheduler */}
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

        {schedule.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-6 text-center text-xs text-[#A6AEC0]">
            <CalendarClock className="mx-auto h-6 w-6 text-[#77A8FF]" />
            <p className="mt-2">
              Click <strong>Generate Timetable</strong> to build a balanced weekly plan from your subjects and exams.
            </p>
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
                    {DAY_NAMES[block.dayOfWeek]} · {block.startTime} ({block.durationMinutes}m)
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

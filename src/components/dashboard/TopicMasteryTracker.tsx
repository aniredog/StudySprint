import React, { useMemo, useState } from 'react';
import { BookMarked, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import { loadTopics, persistTopics } from '../../services/storage';
import { toLocalDateString } from '../../utils/studyStats';
import type { ConfidenceRating, StudyTopic, TopicStatus } from '../../types/study';

interface TopicMasteryTrackerProps {
  subjects: string[];
  reducedMotion: boolean;
  onNotify: (msg: string) => void;
}

const STATUS_OPTIONS: { value: TopicStatus; label: string; badge: string }[] = [
  { value: 'not-started', label: 'Not started', badge: 'bg-white/10 text-[#A6AEC0]' },
  { value: 'learning', label: 'Learning', badge: 'bg-[#77A8FF]/18 text-[#9FC4FF]' },
  { value: 'practising', label: 'Practising', badge: 'bg-[#8878F5]/20 text-[#D5CEFF]' },
  { value: 'revision-needed', label: 'Revision needed', badge: 'bg-amber-400/18 text-amber-200' },
  { value: 'completed', label: 'Completed', badge: 'bg-emerald-400/18 text-emerald-200' },
];

export const TopicMasteryTracker: React.FC<TopicMasteryTrackerProps> = ({
  subjects,
  reducedMotion,
  onNotify,
}) => {
  const [topics, setTopics] = useState<StudyTopic[]>(() => loadTopics());
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [newSubject, setNewSubject] = useState<string>(subjects[0] ?? 'Mathematics');
  const [newChapter, setNewChapter] = useState('');
  const [newTitle, setNewTitle] = useState('');

  const commit = (next: StudyTopic[]) => {
    setTopics(next);
    persistTopics(next);
  };

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) return;
    const created: StudyTopic = {
      id: `topic-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      subject: newSubject,
      chapter: newChapter.trim() || 'General',
      title: cleanTitle,
      status: 'not-started',
      confidence: 3,
      updatedAt: new Date().toISOString(),
    };
    commit([created, ...topics]);
    setNewTitle('');
    setNewChapter('');
    onNotify(`Added topic "${cleanTitle}" under ${newSubject}.`);
  };

  const updateTopic = (id: string, patch: Partial<StudyTopic>) => {
    commit(
      topics.map((t) =>
        t.id === id
          ? {
              ...t,
              ...patch,
              lastRevised:
                patch.status && patch.status !== 'not-started'
                  ? toLocalDateString()
                  : t.lastRevised,
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
  };

  const deleteTopic = (id: string) => {
    commit(topics.filter((t) => t.id !== id));
    onNotify('Topic removed.');
  };

  const filtered = useMemo(() => {
    if (selectedSubject === 'all') return topics;
    return topics.filter((t) => t.subject === selectedSubject);
  }, [topics, selectedSubject]);

  const completionPct = useMemo(() => {
    if (filtered.length === 0) return 0;
    const done = filtered.filter((t) => t.status === 'completed').length;
    return Math.round((done / filtered.length) * 100);
  }, [filtered]);

  return (
    <GlassSurface
      variant="panel"
      accent="violet"
      interactiveHighlight={!reducedMotion}
      className="p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
            Topic Mastery Tracker
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
            Chapters &amp; Syllabus Coverage
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {completionPct}% mastered ({filtered.filter((t) => t.status === 'completed').length}/
            {filtered.length})
          </span>
        </div>
      </div>

      {/* Add Topic Form */}
      <form onSubmit={handleAddTopic} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-3">
          <GlassSelect
            value={newSubject}
            onChange={setNewSubject}
            ariaLabel="Topic subject"
            size="sm"
            options={(subjects.length ? subjects : ['Mathematics']).map((s) => ({
              value: s,
              label: s,
            }))}
          />
        </div>
        <div className="sm:col-span-3">
          <input
            type="text"
            value={newChapter}
            onChange={(e) => setNewChapter(e.target.value)}
            placeholder="Chapter (e.g. Ch. 3)"
            maxLength={40}
            className="glass-input w-full rounded-xl px-3 py-2 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60"
          />
        </div>
        <div className="sm:col-span-4">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Topic name (e.g. Electrostatics)…"
            maxLength={60}
            className="glass-input w-full rounded-xl px-3 py-2 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60"
          />
        </div>
        <div className="sm:col-span-2">
          <GlassButton type="submit" variant="primary" size="sm" className="w-full">
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </GlassButton>
        </div>
      </form>

      {/* Filter by Subject */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {['all', ...subjects].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSelectedSubject(s)}
            className={`rounded-xl px-3 py-1 text-xs font-medium ${
              selectedSubject === s
                ? 'glass-chip-active text-[#F4F5FC]'
                : 'glass-chip text-[#A6AEC0]'
            }`}
          >
            {s === 'all' ? 'All subjects' : s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-7 text-center">
          <BookMarked className="mx-auto h-6 w-6 text-[#9E92FA]" />
          <p className="mt-2 text-sm font-medium text-[#F4F5FC]">No topics added yet</p>
          <p className="mt-1 text-xs text-[#A6AEC0]">
            Break your subjects into chapters and topics to track syllabus mastery and revision dates.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {filtered.map((topic) => (
            <div
              key={topic.id}
              className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#080A12]/45 p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#8878F5]/18 px-2 py-0.5 text-[11px] font-medium text-[#D5CEFF]">
                    {topic.subject}
                  </span>
                  <span className="font-mono text-[11px] text-[#A6AEC0]">
                    {topic.chapter}
                  </span>
                  <span className="text-sm font-semibold text-[#F4F5FC]">
                    {topic.title}
                  </span>
                </div>
                {topic.lastRevised && (
                  <p className="font-mono text-[10px] text-[#A6AEC0]">
                    Last revised: {topic.lastRevised}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="w-44">
                  <GlassSelect
                    value={topic.status}
                    size="sm"
                    ariaLabel={`Status for ${topic.title}`}
                    onChange={(v) => updateTopic(topic.id, { status: v as TopicStatus })}
                    options={STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  />
                </div>
                <div className="w-24">
                  <GlassSelect
                    value={String(topic.confidence)}
                    size="sm"
                    ariaLabel={`Confidence for ${topic.title}`}
                    onChange={(v) =>
                      updateTopic(topic.id, { confidence: Number(v) as ConfidenceRating })
                    }
                    options={[1, 2, 3, 4, 5].map((c) => ({
                      value: String(c),
                      label: `${c}/5`,
                    }))}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => deleteTopic(topic.id)}
                  aria-label={`Delete topic ${topic.title}`}
                  className="rounded-lg p-1.5 text-[#A6AEC0] hover:bg-white/10 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassSurface>
  );
};

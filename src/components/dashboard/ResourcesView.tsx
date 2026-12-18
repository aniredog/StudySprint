import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Link2,
  Plus,
  Search,
  StickyNote,
  Trash2,
  Video,
} from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { loadResources, persistResources } from '../../services/storage';
import type { StudyResource } from '../../types/study';

interface ResourcesViewProps {
  subjects: string[];
  reducedMotion: boolean;
  onNotify: (msg: string) => void;
}

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  subjects,
  reducedMotion,
  onNotify,
}) => {
  const [resources, setResources] = useState<StudyResource[]>(() => loadResources());
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'website' | 'video' | 'notes'>('all');

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(subjects[0] ?? 'General');
  const [type, setType] = useState<'website' | 'video' | 'notes'>('website');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const availableSubjects = useMemo(
    () => Array.from(new Set(['General', ...subjects, ...resources.map((r) => r.subject)])),
    [subjects, resources]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((res) => {
      if (subjectFilter !== 'all' && res.subject !== subjectFilter) return false;
      if (typeFilter !== 'all' && res.type !== typeFilter) return false;
      if (q) {
        const hay = `${res.title} ${res.subject} ${res.notes ?? ''} ${res.url}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, subjectFilter, typeFilter, searchQuery]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanTitle = title.trim();
    const cleanUrl = url.trim();
    const cleanNotes = notes.trim();

    if (!cleanTitle) {
      setError('Please enter a resource title.');
      return;
    }
    if (type !== 'notes' && !/^https?:\/\/.+/i.test(cleanUrl)) {
      setError('Please enter a valid http:// or https:// URL.');
      return;
    }
    if (type === 'notes' && !cleanNotes) {
      setError('Please enter note content.');
      return;
    }

    const created: StudyResource = {
      id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      subject,
      type,
      url: cleanUrl,
      notes: cleanNotes || undefined,
      createdAt: new Date().toISOString(),
    };

    const next = [created, ...resources];
    setResources(next);
    persistResources(next);
    setTitle('');
    setUrl('');
    setNotes('');
    setShowForm(false);
    onNotify(`Saved resource "${cleanTitle}".`);
  };

  const handleDelete = (id: string) => {
    const next = resources.filter((r) => r.id !== id);
    setResources(next);
    persistResources(next);
    onNotify('Resource removed.');
  };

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
            Study Library
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
            Study Resources &amp; Quick Links
          </h2>
        </div>

        <GlassButton
          variant="primary"
          size="sm"
          onClick={() => {
            setShowForm((prev) => !prev);
            setError(null);
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{showForm ? 'Close Form' : 'Add Resource'}</span>
        </GlassButton>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          noValidate
          className="mt-5 space-y-3 rounded-2xl border border-[#8878F5]/25 bg-[#080A12]/55 p-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resource title (e.g. Calculus Notes)"
              maxLength={80}
              className="glass-input rounded-xl px-3.5 py-2 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60 sm:text-sm"
            />
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              aria-label="Resource subject"
              className="glass-input rounded-xl bg-[#0B0E1A] px-3 py-2 text-xs text-[#F4F5FC] sm:text-sm"
            >
              {availableSubjects.map((s) => (
                <option key={s} value={s} className="bg-[#0B0E1A]">
                  {s}
                </option>
              ))}
            </select>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'website' | 'video' | 'notes')}
              aria-label="Resource type"
              className="glass-input rounded-xl bg-[#0B0E1A] px-3 py-2 text-xs text-[#F4F5FC] sm:text-sm"
            >
              <option value="website" className="bg-[#0B0E1A]">
                Website / Article
              </option>
              <option value="video" className="bg-[#0B0E1A]">
                Video Lecture
              </option>
              <option value="notes" className="bg-[#0B0E1A]">
                Quick Note
              </option>
            </select>
          </div>

          {type !== 'notes' && (
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60 sm:text-sm"
            />
          )}

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={type === 'notes' ? 'Write your study note…' : 'Optional summary or chapter note…'}
            rows={2}
            maxLength={300}
            className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60 sm:text-sm"
          />

          {error && (
            <p className="text-xs text-rose-300" role="alert">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <GlassButton type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary" size="sm">
              Save Resource
            </GlassButton>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A6AEC0]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search resources…"
            aria-label="Search study resources"
            className="glass-input w-full rounded-xl py-2 pl-10 pr-3.5 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60 sm:text-sm"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter resources by subject"
            className="glass-input w-full rounded-xl bg-[#0B0E1A] px-3 py-2 text-xs text-[#F4F5FC] sm:text-sm"
          >
            <option value="all" className="bg-[#0B0E1A]">
              All subjects
            </option>
            {availableSubjects.map((s) => (
              <option key={s} value={s} className="bg-[#0B0E1A]">
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'all' | 'website' | 'video' | 'notes')
            }
            aria-label="Filter resources by type"
            className="glass-input w-full rounded-xl bg-[#0B0E1A] px-3 py-2 text-xs text-[#F4F5FC] sm:text-sm"
          >
            <option value="all" className="bg-[#0B0E1A]">
              All types
            </option>
            <option value="website" className="bg-[#0B0E1A]">
              Websites
            </option>
            <option value="video" className="bg-[#0B0E1A]">
              Videos
            </option>
            <option value="notes" className="bg-[#0B0E1A]">
              Notes
            </option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-8 text-center">
          <BookOpen className="mx-auto h-6 w-6 text-[#9E92FA]" />
          <p className="mt-2 text-sm font-medium text-[#F4F5FC]">
            {resources.length === 0 ? 'No study resources saved yet' : 'No matching resources'}
          </p>
          <p className="mt-1 text-xs text-[#A6AEC0]">
            Save textbooks, lecture links, or quick formula notes for fast access during study sprints.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((res) => (
            <div
              key={res.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#080A12]/45 p-4 transition-colors hover:border-white/20"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
                      {res.type === 'website' && <Link2 className="h-3.5 w-3.5 text-[#77A8FF]" />}
                      {res.type === 'video' && <Video className="h-3.5 w-3.5 text-rose-300" />}
                      {res.type === 'notes' && <StickyNote className="h-3.5 w-3.5 text-amber-300" />}
                    </span>
                    <h3 className="truncate text-sm font-semibold text-[#F4F5FC]">
                      {res.title}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-md border border-[#8878F5]/30 bg-[#8878F5]/12 px-2 py-0.5 text-[11px] text-[#E9E6FF]">
                    {res.subject}
                  </span>
                </div>
                {res.notes && (
                  <p className="text-xs leading-relaxed text-[#A6AEC0]">{res.notes}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                {res.url ? (
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#77A8FF] hover:underline"
                  >
                    <span>Open {res.type === 'video' ? 'video' : 'link'}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="font-mono text-[11px] text-[#A6AEC0]">Local note</span>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(res.id)}
                  aria-label={`Delete resource ${res.title}`}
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

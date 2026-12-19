import React, { useState } from 'react';
import { Info, Play, Plus, Trash2, Youtube } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import {
  createUniqueId,
  loadYouTubeAllowlist,
  persistYouTubeAllowlist,
} from '../../services/storage';
import { parseYouTubeInput } from '../../services/shieldEngine';
import { toLocalDateString } from '../../utils/studyStats';
import type { YouTubeAllowlistItem } from '../../types/study';
import type { SessionInput } from '../../hooks/useStudySessions';

interface YouTubeStudyViewProps {
  subjects: string[];
  reducedMotion: boolean;
  onLogStudy: (input: SessionInput) => void;
  onNotify: (msg: string) => void;
}

function buildEmbedUrl(item: YouTubeAllowlistItem): string | null {
  if (item.kind === 'video') {
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.youtubeId)}?rel=0&modestbranding=1`;
  }
  if (item.kind === 'playlist') {
    return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(item.youtubeId)}&rel=0&modestbranding=1`;
  }
  return null;
}

export const YouTubeStudyView: React.FC<YouTubeStudyViewProps> = ({
  subjects,
  reducedMotion,
  onLogStudy,
  onNotify,
}) => {
  const [items, setItems] = useState<YouTubeAllowlistItem[]>(() =>
    loadYouTubeAllowlist()
  );
  const [activeItem, setActiveItem] = useState<YouTubeAllowlistItem | null>(
    () => loadYouTubeAllowlist().find((i) => i.kind !== 'channel') ?? null
  );

  const [title, setTitle] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [subject, setSubject] = useState(subjects[0] ?? 'Mathematics');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseYouTubeInput(urlInput);
    if (!parsed) {
      onNotify('Enter a valid YouTube video, playlist, or channel URL.');
      return;
    }
    const created: YouTubeAllowlistItem = {
      id: createUniqueId('yt'),
      kind: parsed.kind,
      youtubeId: parsed.youtubeId,
      title: title.trim() || `Study ${parsed.kind} (${parsed.youtubeId.slice(0, 8)})`,
      subject,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...items];
    setItems(next);
    persistYouTubeAllowlist(next);
    if (created.kind !== 'channel') {
      setActiveItem(created);
    }
    setTitle('');
    setUrlInput('');
    onNotify(`Added "${created.title}" to YouTube Study allowlist.`);
  };

  const handleDelete = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    persistYouTubeAllowlist(next);
    if (activeItem?.id === id) {
      setActiveItem(next.find((i) => i.kind !== 'channel') ?? null);
    }
  };

  const embedUrl = activeItem ? buildEmbedUrl(activeItem) : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <GlassSurface
        variant="panel"
        accent="violet"
        interactiveHighlight={!reducedMotion}
        className="space-y-4 p-5 sm:p-6 lg:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              YouTube Study Mode
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
              Distraction-Reduced Lecture Player
            </h2>
          </div>
          <Youtube className="h-5 w-5 text-rose-400" />
        </div>

        <div className="flex items-start gap-2 rounded-2xl border border-white/10 bg-[#080A12]/45 p-3 text-xs text-[#A6AEC0]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#77A8FF]" />
          <p>
            Plays allowlisted lectures via <code>youtube-nocookie.com</code> without
            the YouTube homepage feed or Shorts shelf. Full DOM-level removal of
            end-screen/pause recommendations is handled by the companion Browser
            Extension.
          </p>
        </div>

        {embedUrl ? (
          <div className="space-y-3">
            <div className="aspect-video overflow-hidden rounded-2xl border border-white/15 bg-black">
              <iframe
                src={embedUrl}
                title={activeItem?.title ?? 'YouTube Study Player'}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            {activeItem && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-[#F4F5FC]">
                    {activeItem.title}
                  </span>
                  <span className="ml-2 rounded-md bg-[#8878F5]/20 px-2 py-0.5 text-[11px] text-[#D5CEFF]">
                    {activeItem.subject}
                  </span>
                </div>
                <div className="flex gap-2">
                  {[15, 30].map((mins) => (
                    <GlassButton
                      key={mins}
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        onLogStudy({
                          date: toLocalDateString(),
                          subject: activeItem.subject,
                          durationMinutes: mins,
                          sessionType: 'lecture',
                          confidence: 4,
                          tags: ['lecture'],
                          notes: `YouTube Study: ${activeItem.title}`,
                        });
                        onNotify(`Logged ${mins}m lecture for ${activeItem.subject}.`);
                      }}
                    >
                      + Log {mins}m
                    </GlassButton>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#080A12]/40 p-6 text-center text-xs text-[#A6AEC0]">
            <Youtube className="h-8 w-8 text-rose-400/80" />
            <p className="mt-2 font-medium text-[#F4F5FC]">
              No lecture selected
            </p>
            <p className="mt-1 max-w-sm">
              Paste an educational YouTube video or playlist link on the right to
              watch without homepage or Shorts distractions.
            </p>
          </div>
        )}
      </GlassSurface>

      <GlassSurface
        variant="panel"
        accent="blue"
        className="space-y-4 p-5 sm:p-6 lg:col-span-5"
      >
        <h3 className="font-display text-base font-semibold text-[#F4F5FC]">
          Approved Study Allowlist
        </h3>

        <form onSubmit={handleAdd} className="space-y-2.5 text-xs">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="YouTube video, playlist, or channel URL..."
            className="glass-input w-full rounded-xl px-3 py-2 text-[#F4F5FC]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g. MIT 18.06)"
              className="glass-input rounded-xl px-3 py-2 text-[#F4F5FC]"
            />
            <GlassSelect
              value={subject}
              onChange={setSubject}
              ariaLabel="Lecture subject"
              size="sm"
              options={(subjects.length ? subjects : ['Mathematics']).map((s) => ({
                value: s,
                label: s,
              }))}
            />
          </div>
          <GlassButton type="submit" variant="primary" size="sm" className="w-full">
            <Plus className="h-3.5 w-3.5" />
            <span>Add to Study Allowlist</span>
          </GlassButton>
        </form>

        <div className="space-y-2">
          {items.length === 0 ? (
            <p className="py-4 text-center text-xs text-[#A6AEC0]">
              Your allowlist is empty. Add trusted educational videos or playlists above.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-xs transition-colors ${
                  activeItem?.id === item.id
                    ? 'border-[#8878F5]/50 bg-[#8878F5]/15'
                    : 'border-white/10 bg-[#080A12]/40'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#F4F5FC]">{item.title}</p>
                  <p className="text-[11px] text-[#A6AEC0]">
                    {item.subject} · {item.kind}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {item.kind !== 'channel' && (
                    <button
                      type="button"
                      onClick={() => setActiveItem(item)}
                      aria-label={`Play ${item.title}`}
                      className="rounded-lg bg-[#77A8FF]/15 p-1.5 text-[#9FC4FF] hover:bg-[#77A8FF]/25"
                    >
                      <Play className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="rounded-lg p-1.5 text-[#A6AEC0] hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </GlassSurface>
    </div>
  );
};

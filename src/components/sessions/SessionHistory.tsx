import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GitCommitHorizontal,
  Link2,
  List,
  Paperclip,
  Pencil,
  Plus,
  Search,
  Square,
  StickyNote,
  Trash2,
  Video,
} from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import {
  diffDaysBetween,
  formatMinutesToHoursAndMinutes,
  toLocalDateString,
} from '../../utils/studyStats';
import type { StudySession } from '../../types/study';

interface SessionHistoryProps {
  sessions: StudySession[];
  subjects: string[];
  reducedMotion: boolean;
  onAddSession: () => void;
  onEditSession: (session: StudySession) => void;
  onDuplicateSession?: (session: StudySession) => void;
  onDeleteSession: (id: string) => void;
  onBulkDeleteSessions?: (ids: string[]) => void;
}

type DateFilter = 'all' | 'last7' | 'last30' | 'custom';
type ConfidenceFilter = 'all' | 'low' | 'mid' | 'high';

export const SessionHistory: React.FC<SessionHistoryProps> = ({
  sessions,
  subjects,
  reducedMotion,
  onAddSession,
  onEditSession,
  onDuplicateSession,
  onDeleteSession,
  onBulkDeleteSessions,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [confidenceFilter, setConfidenceFilter] =
    useState<ConfidenceFilter>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('list');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filterSubjects = useMemo(() => {
    const set = new Set(subjects);
    sessions.forEach((s) => set.add(s.subject));
    return Array.from(set);
  }, [sessions, subjects]);

  const filteredSessions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const todayStr = toLocalDateString();

    return sessions.filter((session) => {
      if (subjectFilter !== 'all' && session.subject !== subjectFilter) {
        return false;
      }

      if (confidenceFilter === 'low' && session.confidence > 2) return false;
      if (confidenceFilter === 'mid' && session.confidence !== 3) return false;
      if (confidenceFilter === 'high' && session.confidence < 4) return false;

      if (dateFilter === 'last7') {
        const diff = diffDaysBetween(session.date, todayStr);
        if (diff < 0 || diff > 6) return false;
      } else if (dateFilter === 'last30') {
        const diff = diffDaysBetween(session.date, todayStr);
        if (diff < 0 || diff > 29) return false;
      } else if (dateFilter === 'custom') {
        if (fromDate && session.date < fromDate) return false;
        if (toDate && session.date > toDate) return false;
      }

      if (query) {
        const haystack = `${session.subject} ${session.date} ${
          session.notes ?? ''
        }`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [
    sessions,
    subjectFilter,
    confidenceFilter,
    dateFilter,
    fromDate,
    toDate,
    searchQuery,
  ]);

  const handleExportCsv = () => {
    const safe = (val: string) => {
      const s = val.replace(/"/g, '""');
      const guarded = /^[=+\-@]/.test(s) ? `'${s}` : s;
      return `"${guarded}"`;
    };
    const header = ['Date', 'Subject', 'Type', 'Duration (min)', 'Planned (min)', 'Confidence', 'Difficulty', 'Tags', 'Notes', 'Outcomes'];
    const rows = filteredSessions.map((s) =>
      [
        safe(s.date),
        safe(s.subject),
        safe(s.sessionType ?? 'revision'),
        String(s.durationMinutes),
        s.plannedMinutes ? String(s.plannedMinutes) : '',
        String(s.confidence),
        s.difficulty ? String(s.difficulty) : '',
        safe((s.tags ?? []).join('; ')),
        safe(s.notes ?? ''),
        safe(s.outcomes ?? ''),
      ].join(',')
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studysprint-sessions-${toLocalDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <GlassSurface
      variant="panel"
      interactiveHighlight={!reducedMotion}
      className="p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
            Session History
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
            Saved Study Sessions
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-white/12 bg-white/[0.04] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                viewMode === 'list' ? 'bg-[#8878F5]/25 text-[#F4F5FC]' : 'text-[#A6AEC0]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
                viewMode === 'timeline' ? 'bg-[#8878F5]/25 text-[#F4F5FC]' : 'text-[#A6AEC0]'
              }`}
            >
              <GitCommitHorizontal className="h-3.5 w-3.5" />
              <span>Timeline</span>
            </button>
          </div>

          {filteredSessions.length > 0 && (
            <GlassButton variant="secondary" size="sm" onClick={handleExportCsv}>
              <Download className="h-3.5 w-3.5 text-[#77A8FF]" />
              <span>CSV</span>
            </GlassButton>
          )}

          {selectedIds.length > 0 && onBulkDeleteSessions && (
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={() => {
                onBulkDeleteSessions(selectedIds);
                setSelectedIds([]);
              }}
              className="border-rose-400/40 text-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete ({selectedIds.length})</span>
            </GlassButton>
          )}

          <GlassButton variant="primary" size="sm" onClick={onAddSession}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Session</span>
          </GlassButton>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        <div className="relative sm:col-span-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A6AEC0]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by subject, date, or notes…"
            aria-label="Search study sessions"
            className="glass-input w-full rounded-xl py-2.5 pl-10 pr-3.5 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60 sm:text-sm"
          />
        </div>

        <div className="sm:col-span-3">
          <GlassSelect
            value={subjectFilter}
            onChange={setSubjectFilter}
            ariaLabel="Filter by subject"
            options={[
              { value: 'all', label: 'All subjects' },
              ...filterSubjects.map((subj) => ({ value: subj, label: subj })),
            ]}
          />
        </div>

        <div className="sm:col-span-3">
          <GlassSelect
            value={confidenceFilter}
            onChange={(val) => setConfidenceFilter(val as ConfidenceFilter)}
            ariaLabel="Filter by confidence"
            options={[
              { value: 'all', label: 'All confidence' },
              { value: 'low', label: '1–2 Low' },
              { value: 'mid', label: '3 Steady' },
              { value: 'high', label: '4–5 High' },
            ]}
          />
        </div>

        <div className="sm:col-span-2">
          <GlassSelect
            value={dateFilter}
            onChange={(val) => setDateFilter(val as DateFilter)}
            ariaLabel="Filter by date range"
            options={[
              { value: 'all', label: 'All dates' },
              { value: 'last7', label: 'Last 7 days' },
              { value: 'last30', label: 'Last 30 days' },
              { value: 'custom', label: 'Custom range' },
            ]}
          />
        </div>
      </div>

      {dateFilter === 'custom' && (
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-from-date"
              className="w-12 shrink-0 text-xs text-[#A6AEC0]"
            >
              From
            </label>
            <input
              id="filter-from-date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-[#F4F5FC] [color-scheme:dark]"
            />
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-to-date"
              className="w-12 shrink-0 text-xs text-[#A6AEC0]"
            >
              To
            </label>
            <input
              id="filter-to-date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-[#F4F5FC] [color-scheme:dark]"
            />
          </div>
        </div>
      )}

      {/* Session List */}
      {filteredSessions.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-[#080A12]/35 px-4 py-8 text-center">
          <p className="text-sm font-medium text-[#F4F5FC]">
            {sessions.length === 0
              ? 'No study sessions saved yet'
              : 'No sessions match your current filters'}
          </p>
          <p className="mt-1 text-xs text-[#A6AEC0]">
            {sessions.length === 0
              ? 'Click "Add Session" to record your first study block.'
              : 'Try clearing the search query or changing the subject/date filter.'}
          </p>
        </div>
      ) : viewMode === 'timeline' ? (
        <div className="relative mt-5 space-y-4 border-l-2 border-[#8878F5]/35 pl-5">
          {filteredSessions.map((session) => (
            <div key={session.id} className="relative rounded-2xl border border-white/10 bg-[#080A12]/45 p-4">
              <span className="absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-[#8878F5] bg-[#0B1022]" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[#9FC4FF]">{session.date}</span>
                  <span className="rounded-lg border border-[#8878F5]/35 bg-[#8878F5]/14 px-2.5 py-0.5 text-xs font-medium text-[#F4F5FC]">
                    {session.subject}
                  </span>
                  {session.sessionType && (
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] capitalize text-[#D5CEFF]">
                      {session.sessionType}
                    </span>
                  )}
                  <span className="font-mono text-xs font-semibold text-[#F4F5FC]">
                    {formatMinutesToHoursAndMinutes(session.durationMinutes)}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[#A6AEC0]">
                  Confidence {session.confidence}/5
                </span>
              </div>
              {(session.notes || session.outcomes) && (
                <p className="mt-2 text-xs text-[#A6AEC0]">
                  {session.notes}
                  {session.notes && session.outcomes ? ' · ' : ''}
                  {session.outcomes && <span className="text-[#D2D7E8]">Outcome: {session.outcomes}</span>}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <ul className="mt-5 space-y-2.5" aria-label="Study session entries">
          {filteredSessions.map((session) => {
            const hasAttachments = (session.attachments?.length ?? 0) > 0;
            const isExpanded = expandedId === session.id;
            const isSelected = selectedIds.includes(session.id);
            return (
              <li
                key={session.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  isSelected
                    ? 'border-[#8878F5]/55 bg-[#8878F5]/10'
                    : 'border-white/10 bg-[#080A12]/45 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {onBulkDeleteSessions && (
                        <button
                          type="button"
                          onClick={() => toggleSelect(session.id)}
                          aria-label={`Select ${session.subject} session`}
                          className="text-[#A6AEC0] hover:text-[#F4F5FC]"
                        >
                          {isSelected ? (
                            <CheckSquare className="h-4 w-4 text-[#9E92FA]" />
                          ) : (
                            <Square className="h-4 w-4" />
                          )}
                        </button>
                      )}
                      <span className="rounded-lg border border-[#8878F5]/35 bg-[#8878F5]/14 px-2.5 py-0.5 text-xs font-medium text-[#F4F5FC]">
                        {session.subject}
                      </span>
                      {session.sessionType && (
                        <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] capitalize text-[#D5CEFF]">
                          {session.sessionType}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-[#A6AEC0]">
                        <Calendar className="h-3 w-3 text-[#77A8FF]" />
                        {session.date}
                      </span>
                      <span className="font-mono text-xs font-medium text-[#F4F5FC]">
                        {formatMinutesToHoursAndMinutes(session.durationMinutes)}
                        {session.plannedMinutes ? ` / ${session.plannedMinutes}m plan` : ''}
                      </span>
                      <span className="rounded-md border border-[#77A8FF]/30 bg-[#77A8FF]/10 px-2 py-0.5 font-mono text-[11px] text-[#9FC4FF]">
                        Confidence {session.confidence}/5
                      </span>
                      {session.tags?.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-[#8878F5]/25 bg-[#8878F5]/10 px-2 py-0.5 text-[10px] text-[#E9E6FF]"
                        >
                          {tag}
                        </span>
                      ))}
                      {hasAttachments && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId((prev) =>
                              prev === session.id ? null : session.id
                            )
                          }
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[11px] text-[#F4F5FC] hover:border-white/25"
                        >
                          <Paperclip className="h-3 w-3 text-[#77A8FF]" />
                          <span>{session.attachments?.length}</span>
                          {isExpanded ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </button>
                      )}
                      {session.isSample && (
                        <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-amber-200">
                          Sample
                        </span>
                      )}
                    </div>
                    {session.notes && (
                      <p className="truncate text-xs text-[#A6AEC0]">
                        {session.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {onDuplicateSession && (
                      <button
                        type="button"
                        onClick={() => onDuplicateSession(session)}
                        aria-label={`Duplicate ${session.subject} session`}
                        className="glass-button-secondary inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#A6AEC0] hover:text-[#F4F5FC]"
                        title="Duplicate session"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditSession(session)}
                      aria-label={`Edit ${session.subject} session on ${session.date}`}
                      className="glass-button-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#F4F5FC]"
                    >
                      <Pencil className="h-3.5 w-3.5 text-[#77A8FF]" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      aria-label={`Delete ${session.subject} session on ${session.date}`}
                      className="glass-button-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-rose-300 hover:border-rose-400/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {isExpanded && session.attachments && (
                  <div className="mt-3 grid grid-cols-1 gap-2 border-t border-white/10 pt-3 sm:grid-cols-2">
                    {session.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-xs"
                      >
                        {att.type === 'image' ? (
                          <img
                            src={att.urlOrData}
                            alt={att.name}
                            className="h-12 w-12 shrink-0 rounded-lg object-cover border border-white/10"
                          />
                        ) : (
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
                            {att.type === 'pdf' && <FileText className="h-4 w-4 text-[#8878F5]" />}
                            {att.type === 'video' && <Video className="h-4 w-4 text-rose-300" />}
                            {att.type === 'link' && <Link2 className="h-4 w-4 text-[#77A8FF]" />}
                            {att.type === 'note' && <StickyNote className="h-4 w-4 text-amber-300" />}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-[#F4F5FC]">{att.name}</p>
                          {att.type === 'note' && (
                            <p className="mt-0.5 text-[#A6AEC0] break-words">{att.urlOrData}</p>
                          )}
                          {(att.type === 'link' || att.type === 'video') && (
                            <a
                              href={att.urlOrData}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-0.5 inline-flex items-center gap-1 text-[#77A8FF] hover:underline"
                            >
                              Open resource
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          {att.type === 'pdf' && (
                            <a
                              href={att.urlOrData}
                              download={att.name}
                              className="mt-0.5 inline-flex items-center gap-1 text-[#9E92FA] hover:underline"
                            >
                              Download PDF
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </GlassSurface>
  );
};

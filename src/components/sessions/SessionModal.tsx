import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Image as ImageIcon, Link2, Paperclip, StickyNote, Trash2, Video, X } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { toLocalDateString } from '../../utils/studyStats';
import type { ConfidenceRating, StudyAttachment, StudySession } from '../../types/study';
import type { SessionInput } from '../../hooks/useStudySessions';

interface SessionModalProps {
  isOpen: boolean;
  editingSession: StudySession | null;
  defaultSubject?: string | null;
  subjects: string[];
  reducedMotion: boolean;
  onClose: () => void;
  onSubmit: (input: SessionInput, editingId?: string) => void;
}

const CONFIDENCE_LABELS: Record<ConfidenceRating, string> = {
  1: 'Struggling',
  2: 'Low',
  3: 'Steady',
  4: 'Confident',
  5: 'Mastered',
};

const QUICK_DURATIONS = [30, 45, 60, 90];

export const SessionModal: React.FC<SessionModalProps> = (props) => {
  const { isOpen, reducedMotion, onClose } = props;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 py-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <SessionModalContent
            key={`${props.editingSession?.id ?? 'new'}-${props.defaultSubject ?? 'default'}`}
            {...props}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const SessionModalContent: React.FC<SessionModalProps> = ({
  editingSession,
  defaultSubject,
  subjects,
  reducedMotion,
  onClose,
  onSubmit,
}) => {
  const availableSubjects = Array.from(
    new Set([...subjects, ...(editingSession ? [editingSession.subject] : [])])
  );

  const [date, setDate] = useState(
    () => editingSession?.date ?? toLocalDateString()
  );
  const [subject, setSubject] = useState(
    () => editingSession?.subject ?? defaultSubject ?? availableSubjects[0] ?? ''
  );
  const [isCustomSubject, setIsCustomSubject] = useState(false);
  const [customSubject, setCustomSubject] = useState('');
  const [duration, setDuration] = useState(() =>
    editingSession ? String(editingSession.durationMinutes) : '60'
  );
  const [confidence, setConfidence] = useState<ConfidenceRating>(
    () => editingSession?.confidence ?? 4
  );
  const [notes, setNotes] = useState(() => editingSession?.notes ?? '');
  const [attachments, setAttachments] = useState<StudyAttachment[]>(
    () => editingSession?.attachments ?? []
  );
  const [attachMode, setAttachMode] = useState<'none' | 'link' | 'note'>('none');
  const [attachType, setAttachType] = useState<'link' | 'video'>('link');
  const [attachName, setAttachName] = useState('');
  const [attachValue, setAttachValue] = useState('');
  const [attachError, setAttachError] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    date?: string;
    subject?: string;
    duration?: string;
    confidence?: string;
  }>({});

  const validateAndSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      nextErrors.date = 'Please choose a valid date.';
    } else {
      const [y, m, d] = date.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
        nextErrors.date = 'Please enter a valid calendar date.';
      }
    }

    const resolvedSubject = isCustomSubject
      ? customSubject.trim()
      : subject.trim();
    if (!resolvedSubject) {
      nextErrors.subject = 'Please select or enter a subject.';
    }

    const parsedDuration = Number(duration);
    if (
      !duration.trim() ||
      !Number.isFinite(parsedDuration) ||
      parsedDuration <= 0 ||
      parsedDuration > 1440
    ) {
      nextErrors.duration = 'Enter a positive duration between 1 and 1440 minutes.';
    }

    if (confidence < 1 || confidence > 5) {
      nextErrors.confidence = 'Confidence must be between 1 and 5.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit(
      {
        date,
        subject: resolvedSubject,
        durationMinutes: Math.round(parsedDuration),
        confidence,
        notes: notes.trim() || undefined,
        attachments: attachments.length > 0 ? attachments : undefined,
      },
      editingSession?.id
    );
    onClose();
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAttachError(null);

    const isImage = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type);
    const isPdf = file.type === 'application/pdf';
    if (!isImage && !isPdf) {
      setAttachError('Only PNG, JPG, WebP images or PDF files are supported.');
      return;
    }
    if (file.size > 400 * 1024) {
      setAttachError('File exceeds 400 KB local storage limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') return;
      setAttachments((prev) => [
        ...prev,
        {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          type: isImage ? 'image' : 'pdf',
          urlOrData: result,
          sizeBytes: file.size,
        },
      ]);
    };
    reader.readAsDataURL(file);
  };

  const handleAddTextOrLinkAttachment = () => {
    setAttachError(null);
    const cleanName = attachName.trim();
    const cleanVal = attachValue.trim();
    if (!cleanName || !cleanVal) {
      setAttachError('Please enter both a title and a URL or note.');
      return;
    }
    if (attachMode === 'link') {
      if (!/^https?:\/\/.+/i.test(cleanVal)) {
        setAttachError('Please enter a valid http:// or https:// URL.');
        return;
      }
      setAttachments((prev) => [
        ...prev,
        {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          type: attachType,
          urlOrData: cleanVal,
        },
      ]);
    } else {
      setAttachments((prev) => [
        ...prev,
        {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: cleanName,
          type: 'note',
          urlOrData: cleanVal,
        },
      ]);
    }
    setAttachName('');
    setAttachValue('');
    setAttachMode('none');
  };

  return (
    <motion.div
      className="w-full max-w-[480px]"
      initial={
        reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.98 }
      }
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={
        reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }
      }
      transition={{ duration: reducedMotion ? 0.1 : 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <GlassSurface variant="panel" accent="violet" className="p-6 sm:p-7">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
          <h2
            id="session-modal-title"
            className="font-display text-lg font-semibold text-[#F4F5FC]"
          >
            {editingSession ? 'Edit Study Session' : 'Log Study Session'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close session modal"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[#A6AEC0] transition-colors hover:bg-white/10 hover:text-[#F4F5FC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={validateAndSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="session-date"
                className="text-xs font-medium text-[#F4F5FC]"
              >
                Date
              </label>
              <input
                id="session-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-[#F4F5FC] [color-scheme:dark]"
              />
              {errors.date && (
                <p className="text-xs text-rose-300" role="alert">
                  {errors.date}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="session-subject"
                className="text-xs font-medium text-[#F4F5FC]"
              >
                Subject
              </label>
              <select
                id="session-subject"
                value={isCustomSubject ? '__custom__' : subject}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__custom__') {
                    setIsCustomSubject(true);
                  } else {
                    setIsCustomSubject(false);
                    setSubject(val);
                  }
                  setErrors((prev) => ({ ...prev, subject: undefined }));
                }}
                className="glass-input w-full rounded-xl bg-[#0B0E1A] px-3.5 py-2.5 text-sm text-[#F4F5FC]"
              >
                <option value="">Select subject…</option>
                {availableSubjects.map((subj) => (
                  <option key={subj} value={subj} className="bg-[#0B0E1A]">
                    {subj}
                  </option>
                ))}
                <option value="__custom__" className="bg-[#0B0E1A]">
                  + Custom subject…
                </option>
              </select>
              {isCustomSubject && (
                <input
                  type="text"
                  value={customSubject}
                  onChange={(e) => {
                    setCustomSubject(e.target.value);
                    setErrors((prev) => ({ ...prev, subject: undefined }));
                  }}
                  placeholder="Enter subject name…"
                  aria-label="Custom subject name"
                  maxLength={36}
                  className="glass-input mt-2 w-full rounded-xl px-3.5 py-2 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60"
                />
              )}
              {errors.subject && (
                <p className="text-xs text-rose-300" role="alert">
                  {errors.subject}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="session-duration"
                className="text-xs font-medium text-[#F4F5FC]"
              >
                Duration (minutes)
              </label>
              <div className="flex gap-1.5">
                {QUICK_DURATIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setDuration(String(mins));
                      setErrors((prev) => ({ ...prev, duration: undefined }));
                    }}
                    className={`rounded-lg px-2 py-0.5 font-mono text-[11px] transition-colors ${
                      duration === String(mins)
                        ? 'glass-chip-active text-[#F4F5FC]'
                        : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>
            <input
              id="session-duration"
              type="number"
              min={1}
              max={1440}
              value={duration}
              onChange={(e) => {
                setDuration(e.target.value);
                setErrors((prev) => ({ ...prev, duration: undefined }));
              }}
              placeholder="e.g., 45"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-sm text-[#F4F5FC]"
            />
            {errors.duration && (
              <p className="text-xs text-rose-300" role="alert">
                {errors.duration}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#F4F5FC]">
                Confidence rating
              </span>
              <span className="text-xs text-[#77A8FF]">
                {confidence}/5 — {CONFIDENCE_LABELS[confidence]}
              </span>
            </div>
            <div
              className="grid grid-cols-5 gap-2"
              role="group"
              aria-label="Confidence rating from 1 to 5"
            >
              {([1, 2, 3, 4, 5] as ConfidenceRating[]).map((rating) => {
                const active = confidence === rating;
                return (
                  <button
                    key={rating}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setConfidence(rating)}
                    className={`rounded-xl py-2 font-mono text-sm font-medium transition-colors ${
                      active
                        ? 'glass-chip-active text-[#F4F5FC]'
                        : 'glass-chip text-[#A6AEC0] hover:text-[#F4F5FC]'
                    }`}
                  >
                    {rating}
                  </button>
                );
              })}
            </div>
            {errors.confidence && (
              <p className="text-xs text-rose-300" role="alert">
                {errors.confidence}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="session-notes"
              className="text-xs font-medium text-[#F4F5FC]"
            >
              Session notes <span className="text-[#A6AEC0]">(optional)</span>
            </label>
            <input
              id="session-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What did you focus on?"
              maxLength={120}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-[#F4F5FC] placeholder:text-[#A6AEC0]/60"
            />
          </div>

          {/* Resource Attachments */}
          <div className="space-y-2 rounded-2xl border border-white/10 bg-[#080A12]/40 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F5FC]">
                <Paperclip className="h-3.5 w-3.5 text-[#77A8FF]" />
                Study Resources <span className="text-[#A6AEC0]">(optional)</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <label className="glass-chip cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#F4F5FC] hover:border-white/25">
                  + Image / PDF
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,application/pdf"
                    onChange={handleFileAttach}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setAttachMode((m) => (m === 'link' ? 'none' : 'link'));
                    setAttachError(null);
                  }}
                  className="glass-chip rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#F4F5FC]"
                >
                  + Link / Video
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAttachMode((m) => (m === 'note' ? 'none' : 'note'));
                    setAttachError(null);
                  }}
                  className="glass-chip rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#F4F5FC]"
                >
                  + Note
                </button>
              </div>
            </div>

            <p className="text-[11px] text-[#A6AEC0]">
              Stored locally in this browser (max 400 KB per image/PDF).
            </p>

            {attachMode !== 'none' && (
              <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                {attachMode === 'link' && (
                  <div className="flex gap-1.5">
                    {(['link', 'video'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setAttachType(t)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] capitalize ${
                          attachType === t
                            ? 'glass-chip-active text-[#F4F5FC]'
                            : 'glass-chip text-[#A6AEC0]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
                <input
                  type="text"
                  value={attachName}
                  onChange={(e) => setAttachName(e.target.value)}
                  placeholder={attachMode === 'link' ? 'Resource title' : 'Note title'}
                  maxLength={60}
                  className="glass-input w-full rounded-lg px-3 py-1.5 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60"
                />
                <input
                  type={attachMode === 'link' ? 'url' : 'text'}
                  value={attachValue}
                  onChange={(e) => setAttachValue(e.target.value)}
                  placeholder={
                    attachMode === 'link'
                      ? 'https://...'
                      : 'Key formula, summary, or reminder...'
                  }
                  maxLength={300}
                  className="glass-input w-full rounded-lg px-3 py-1.5 text-xs text-[#F4F5FC] placeholder:text-[#A6AEC0]/60"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAttachMode('none')}
                    className="text-xs text-[#A6AEC0] hover:text-[#F4F5FC]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAddTextOrLinkAttachment}
                    className="rounded-lg bg-[#8878F5]/25 px-3 py-1 text-xs font-medium text-[#F4F5FC] hover:bg-[#8878F5]/35"
                  >
                    Attach
                  </button>
                </div>
              </div>
            )}

            {attachError && (
              <p className="text-xs text-rose-300" role="alert">
                {attachError}
              </p>
            )}

            {attachments.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {attachments.map((att) => (
                  <li
                    key={att.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-1.5 text-[#F4F5FC]">
                      {att.type === 'image' && <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#77A8FF]" />}
                      {att.type === 'pdf' && <FileText className="h-3.5 w-3.5 shrink-0 text-[#8878F5]" />}
                      {att.type === 'video' && <Video className="h-3.5 w-3.5 shrink-0 text-rose-300" />}
                      {att.type === 'link' && <Link2 className="h-3.5 w-3.5 shrink-0 text-[#77A8FF]" />}
                      {att.type === 'note' && <StickyNote className="h-3.5 w-3.5 shrink-0 text-amber-300" />}
                      <span className="truncate">{att.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                      }
                      aria-label={`Remove attachment ${att.name}`}
                      className="text-[#A6AEC0] hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <GlassButton type="button" variant="ghost" onClick={onClose}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary">
              {editingSession ? 'Save Changes' : 'Save Session'}
            </GlassButton>
          </div>
        </form>
      </GlassSurface>
    </motion.div>
  );
};

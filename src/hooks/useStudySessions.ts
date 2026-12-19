import { useCallback, useState } from 'react';
import {
  clearSessionsStorage,
  loadSessions,
  persistSessions,
  sortSessionsNewestFirst,
} from '../services/storage';
import { createSampleSessions } from '../utils/studyStats';
import type { ConfidenceRating, SessionType, StudyAttachment, StudySession } from '../types/study';

export interface SessionInput {
  date: string;
  subject: string;
  durationMinutes: number;
  plannedMinutes?: number;
  sessionType?: SessionType;
  difficulty?: ConfidenceRating;
  confidence: ConfidenceRating;
  tags?: string[];
  notes?: string;
  outcomes?: string;
  attachments?: StudyAttachment[];
}

/**
 * Centralized hook for study session CRUD, persistence, and sample data exploration.
 */
export function useStudySessions() {
  const [sessions, setSessions] = useState<StudySession[]>(() => loadSessions());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const commit = useCallback((next: StudySession[]) => {
    const sorted = [...next].sort(sortSessionsNewestFirst);
    setSessions(sorted);
    const ok = persistSessions(sorted);
    setStorageWarning(
      ok ? null : 'Session updated in memory, but browser storage is restricted.'
    );
  }, []);

  const addSession = useCallback(
    (input: SessionInput) => {
      const now = new Date().toISOString();
      const created: StudySession = {
        id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: input.date,
        subject: input.subject.trim(),
        durationMinutes: Math.round(input.durationMinutes),
        plannedMinutes: input.plannedMinutes ? Math.round(input.plannedMinutes) : undefined,
        sessionType: input.sessionType,
        difficulty: input.difficulty,
        confidence: input.confidence,
        tags: input.tags && input.tags.length > 0 ? input.tags : undefined,
        notes: input.notes?.trim() || undefined,
        outcomes: input.outcomes?.trim() || undefined,
        attachments: input.attachments && input.attachments.length > 0 ? input.attachments : undefined,
        isSample: false,
        createdAt: now,
        updatedAt: now,
      };
      commit([created, ...sessions]);
      return created;
    },
    [commit, sessions]
  );

  const updateSession = useCallback(
    (id: string, input: SessionInput) => {
      const now = new Date().toISOString();
      const updated = sessions.map((session) =>
        session.id === id
          ? {
              ...session,
              date: input.date,
              subject: input.subject.trim(),
              durationMinutes: Math.round(input.durationMinutes),
              plannedMinutes: input.plannedMinutes ? Math.round(input.plannedMinutes) : undefined,
              sessionType: input.sessionType,
              difficulty: input.difficulty,
              confidence: input.confidence,
              tags: input.tags && input.tags.length > 0 ? input.tags : undefined,
              notes: input.notes?.trim() || undefined,
              outcomes: input.outcomes?.trim() || undefined,
              attachments: input.attachments && input.attachments.length > 0 ? input.attachments : undefined,
              isSample: false,
              updatedAt: now,
            }
          : session
      );
      commit(updated);
    },
    [commit, sessions]
  );

  const deleteSession = useCallback(
    (id: string) => {
      commit(sessions.filter((session) => session.id !== id));
    },
    [commit, sessions]
  );

  const bulkDeleteSessions = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      commit(sessions.filter((session) => !idSet.has(session.id)));
    },
    [commit, sessions]
  );

  const loadSampleData = useCallback(
    (trackedSubjects: string[]) => {
      const samples = createSampleSessions(trackedSubjects);
      const nonSample = sessions.filter((s) => !s.isSample);
      commit([...samples, ...nonSample]);
    },
    [commit, sessions]
  );

  const clearSampleData = useCallback(() => {
    commit(sessions.filter((s) => !s.isSample));
  }, [commit, sessions]);

  const clearAllSessions = useCallback(() => {
    clearSessionsStorage();
    setSessions([]);
    setStorageWarning(null);
  }, []);

  const hasSampleSessions = sessions.some((s) => s.isSample);

  return {
    sessions,
    hasSampleSessions,
    storageWarning,
    addSession,
    updateSession,
    deleteSession,
    bulkDeleteSessions,
    loadSampleData,
    clearSampleData,
    clearAllSessions,
  };
}

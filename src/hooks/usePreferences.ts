import { useCallback, useState } from 'react';
import {
  clearPreferencesStorage,
  loadPreferences,
  persistPreferences,
} from '../services/storage';
import type { StudentPreferences } from '../types/study';

export type { StudentPreferences as StudyPreferences };

/**
 * Safely manages local StudySprint preferences and intro preference in localStorage.
 */
export function usePreferences() {
  const [preferences, setPreferences] = useState<StudentPreferences>(() =>
    loadPreferences()
  );
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const savePreferences = useCallback(
    (next: {
      displayName: string;
      subjects: string[];
      weeklyHoursGoal: number | null;
      skipIntroOnReturn?: boolean;
    }) => {
      const sanitized: StudentPreferences = {
        displayName: next.displayName.trim(),
        subjects: Array.from(
          new Set(next.subjects.map((s) => s.trim()).filter(Boolean))
        ),
        weeklyHoursGoal:
          next.weeklyHoursGoal !== null && next.weeklyHoursGoal > 0
            ? Math.min(80, Math.max(1, Math.round(next.weeklyHoursGoal)))
            : null,
        onboardingCompleted: true,
        skipIntroOnReturn:
          next.skipIntroOnReturn ?? preferences.skipIntroOnReturn,
        updatedAt: new Date().toISOString(),
      };

      setPreferences(sanitized);
      const ok = persistPreferences(sanitized);
      setStorageWarning(
        ok
          ? null
          : 'Preferences applied for this session, but browser storage is restricted.'
      );

      return sanitized;
    },
    [preferences.skipIntroOnReturn]
  );

  const setIntroPreference = useCallback(
    (skipOnReturn: boolean) => {
      setPreferences((prev) => {
        const updated: StudentPreferences = {
          ...prev,
          skipIntroOnReturn: skipOnReturn,
          updatedAt: new Date().toISOString(),
        };
        persistPreferences(updated);
        return updated;
      });
    },
    []
  );

  const resetPreferences = useCallback(() => {
    clearPreferencesStorage();
    setPreferences(loadPreferences());
    setStorageWarning(null);
  }, []);

  return {
    preferences,
    storageWarning,
    savePreferences,
    setIntroPreference,
    resetPreferences,
  };
}

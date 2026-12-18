import { useCallback, useEffect, useState } from 'react';
import {
  clearPreferencesStorage,
  DEFAULT_PREFERENCES,
  loadPreferences,
  persistPreferences,
} from '../services/storage';
import type { StudentPreferences } from '../types/study';

export type { StudentPreferences as StudyPreferences };

/**
 * Safely manages StudySprint 2.0 preferences, theme, effects, accessibility,
 * avatar, and notification settings in localStorage.
 */
export function usePreferences() {
  const [preferences, setPreferences] = useState<StudentPreferences>(() =>
    loadPreferences()
  );
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  // Sync theme, contrast, text-scale, and glass CSS variables to <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    let resolvedTheme = preferences.theme;
    if (resolvedTheme === 'system' && window.matchMedia) {
      resolvedTheme = window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'midnight-space';
    }

    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute(
      'data-contrast',
      preferences.accessibility.highContrast ? 'high' : 'normal'
    );
    root.setAttribute('data-text-scale', preferences.accessibility.textScale);
    root.style.setProperty(
      '--glass-alpha',
      String(preferences.effects.glassTransparency)
    );
    root.style.setProperty(
      '--glass-blur',
      `${preferences.effects.blurIntensity}px`
    );
  }, [preferences.theme, preferences.accessibility, preferences.effects]);

  const updatePreferences = useCallback(
    (
      updater:
        | Partial<StudentPreferences>
        | ((prev: StudentPreferences) => StudentPreferences)
    ) => {
      setPreferences((prev) => {
        const next: StudentPreferences =
          typeof updater === 'function'
            ? updater(prev)
            : { ...prev, ...updater };
        const stamped: StudentPreferences = {
          ...next,
          updatedAt: new Date().toISOString(),
        };
        const ok = persistPreferences(stamped);
        setStorageWarning(
          ok
            ? null
            : 'Preferences applied for this session, but browser storage is restricted.'
        );
        return stamped;
      });
    },
    []
  );

  const savePreferences = useCallback(
    (next: {
      displayName: string;
      avatarId?: string;
      customAvatarDataUrl?: string;
      subjects: string[];
      weeklyHoursGoal: number | null;
      skipIntroOnReturn?: boolean;
    }) => {
      let saved: StudentPreferences = DEFAULT_PREFERENCES;
      setPreferences((prev) => {
        saved = {
          ...prev,
          displayName: next.displayName.trim(),
          avatarId: next.avatarId ?? prev.avatarId,
          customAvatarDataUrl:
            'customAvatarDataUrl' in next
              ? next.customAvatarDataUrl
              : prev.customAvatarDataUrl,
          subjects: Array.from(
            new Set(next.subjects.map((s) => s.trim()).filter(Boolean))
          ),
          weeklyHoursGoal:
            next.weeklyHoursGoal !== null && next.weeklyHoursGoal > 0
              ? Math.min(80, Math.max(1, Math.round(next.weeklyHoursGoal)))
              : null,
          onboardingCompleted: true,
          skipIntroOnReturn: next.skipIntroOnReturn ?? prev.skipIntroOnReturn,
          updatedAt: new Date().toISOString(),
        };
        const ok = persistPreferences(saved);
        setStorageWarning(
          ok
            ? null
            : 'Preferences applied for this session, but browser storage is restricted.'
        );
        return saved;
      });
      return saved;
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
    updatePreferences,
    resetPreferences,
  };
}

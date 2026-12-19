import React from 'react';
import { Accessibility, Bell, Download, HardDrive, Layout, Palette, Sparkles, Upload } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassSwitch } from '../glass/GlassSwitch';
import { AvatarPicker } from '../onboarding/AvatarPicker';
import { exportAllStudyData, importAllStudyData } from '../../services/storage';
import type {
  DashboardPreset,
  NotificationPosition,
  StudentPreferences,
  ThemePreset,
} from '../../types/study';

interface SettingsViewProps {
  preferences: StudentPreferences;
  currentPreset: DashboardPreset;
  reducedMotion: boolean;
  onUpdatePreferences: (partial: Partial<StudentPreferences>) => void;
  onSelectPreset: (preset: DashboardPreset) => void;
  onNotify: (msg: string) => void;
}

const THEME_OPTIONS: { id: ThemePreset; label: string; desc: string }[] = [
  { id: 'midnight-space', label: 'Midnight Space', desc: 'Deep navy & white nebula' },
  { id: 'purple-nebula', label: 'Purple Nebula', desc: 'Rich violet cosmic glow' },
  { id: 'minimal-dark', label: 'Minimal Dark', desc: 'Subtle graphite atmosphere' },
  { id: 'light', label: 'Light Frosted', desc: 'Clean bright glass mode' },
  { id: 'system', label: 'System', desc: 'Match OS appearance' },
];

const NOTIF_POSITIONS: { id: NotificationPosition; label: string }[] = [
  { id: 'top-right', label: 'Top Right' },
  { id: 'top-left', label: 'Top Left' },
  { id: 'bottom-right', label: 'Bottom Right' },
  { id: 'bottom-left', label: 'Bottom Left' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  preferences,
  currentPreset,
  reducedMotion,
  onUpdatePreferences,
  onSelectPreset,
  onNotify,
}) => {
  return (
    <div className="space-y-5">
      {/* Profile & Avatar */}
      <GlassSurface
        variant="panel"
        accent="violet"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6"
      >
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
          Profile Identity
        </p>
        <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
          Display Name &amp; Avatar
        </h2>

        <div className="mt-4 space-y-5">
          <div>
            <label
              htmlFor="settings-display-name"
              className="text-xs font-medium text-[#F4F5FC]"
            >
              Display name
            </label>
            <input
              id="settings-display-name"
              type="text"
              value={preferences.displayName}
              maxLength={40}
              onChange={(e) =>
                onUpdatePreferences({ displayName: e.target.value })
              }
              placeholder="Student"
              className="glass-input mt-1.5 w-full max-w-sm rounded-xl px-3.5 py-2.5 text-sm text-[#F4F5FC]"
            />
          </div>

          <AvatarPicker
            avatarId={preferences.avatarId}
            customAvatarDataUrl={preferences.customAvatarDataUrl}
            onSelectPreset={(avatarId) => {
              onUpdatePreferences({ avatarId });
              onNotify('Avatar updated.');
            }}
            onUploadCustom={(customAvatarDataUrl) => {
              onUpdatePreferences({ customAvatarDataUrl });
              onNotify(customAvatarDataUrl ? 'Custom avatar saved.' : 'Custom avatar removed.');
            }}
          />
        </div>
      </GlassSurface>

      {/* Appearance & Effects */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassSurface
          variant="panel"
          accent="blue"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#77A8FF]" />
            <h2 className="font-display text-base font-semibold text-[#F4F5FC]">
              Appearance Theme
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {THEME_OPTIONS.map((t) => {
              const active = preferences.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onUpdatePreferences({ theme: t.id });
                    onNotify(`Theme switched to ${t.label}.`);
                  }}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    active
                      ? 'border-[#8878F5]/60 bg-[#8878F5]/16 text-[#F4F5FC]'
                      : 'border-white/10 bg-[#080A12]/40 text-[#A6AEC0] hover:border-white/25 hover:text-[#F4F5FC]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#F4F5FC]">{t.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#A6AEC0]">{t.desc}</p>
                </button>
              );
            })}
          </div>
        </GlassSurface>

        <GlassSurface
          variant="panel"
          accent="violet"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#9E92FA]" />
            <h2 className="font-display text-base font-semibold text-[#F4F5FC]">
              Atmosphere &amp; Glass Effects
            </h2>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#F4F5FC]">Nebula Intensity</span>
                <span className="font-mono text-[#A6AEC0]">
                  {Math.round(preferences.effects.bgIntensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={100}
                value={Math.round(preferences.effects.bgIntensity * 100)}
                onChange={(e) =>
                  onUpdatePreferences({
                    effects: {
                      ...preferences.effects,
                      bgIntensity: Number(e.target.value) / 100,
                    },
                  })
                }
                aria-label="Nebula intensity"
                className="mt-1.5 w-full accent-[#8878F5]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#F4F5FC]">Glass Blur</span>
                <span className="font-mono text-[#A6AEC0]">
                  {preferences.effects.blurIntensity}px
                </span>
              </div>
              <input
                type="range"
                min={12}
                max={36}
                value={preferences.effects.blurIntensity}
                onChange={(e) =>
                  onUpdatePreferences({
                    effects: {
                      ...preferences.effects,
                      blurIntensity: Number(e.target.value),
                    },
                  })
                }
                aria-label="Glass blur intensity"
                className="mt-1.5 w-full accent-[#77A8FF]"
              />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#080A12]/40 px-3.5 py-2.5 text-xs">
              <span className="text-[#F4F5FC]">3D Pointer Parallax</span>
              <GlassSwitch
                checked={preferences.effects.parallaxIntensity > 0}
                ariaLabel="3D Pointer Parallax"
                onChange={(checked) =>
                  onUpdatePreferences({
                    effects: {
                      ...preferences.effects,
                      parallaxIntensity: checked ? 1 : 0,
                    },
                  })
                }
              />
            </div>
          </div>
        </GlassSurface>
      </div>

      {/* Layout, Notifications, Accessibility */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassSurface
          variant="panel"
          accent="blue"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <Layout className="h-4 w-4 text-[#77A8FF]" />
            <h2 className="font-display text-base font-semibold text-[#F4F5FC]">
              Dashboard Layout &amp; Notifications
            </h2>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <p className="text-xs font-medium text-[#F4F5FC]">Preset Layout</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['balanced', 'focus', 'analytics'] as DashboardPreset[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={currentPreset === p}
                    onClick={() => onSelectPreset(p)}
                    className={`rounded-xl py-2 text-xs font-medium capitalize ${
                      currentPreset === p
                        ? 'glass-chip-active text-[#F4F5FC]'
                        : 'glass-chip text-[#A6AEC0]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#F4F5FC]">
                <Bell className="h-3.5 w-3.5 text-[#77A8FF]" />
                <span>Notification Corner</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {NOTIF_POSITIONS.map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    aria-pressed={preferences.notificationPrefs.position === pos.id}
                    onClick={() =>
                      onUpdatePreferences({
                        notificationPrefs: {
                          ...preferences.notificationPrefs,
                          position: pos.id,
                        },
                      })
                    }
                    className={`rounded-xl py-2 text-xs font-medium ${
                      preferences.notificationPrefs.position === pos.id
                        ? 'glass-chip-active text-[#F4F5FC]'
                        : 'glass-chip text-[#A6AEC0]'
                    }`}
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#080A12]/40 px-3.5 py-2.5 text-xs">
              <span className="text-[#F4F5FC]">UI &amp; Notification Sounds</span>
              <GlassSwitch
                checked={preferences.notificationPrefs.soundEnabled}
                ariaLabel="UI and notification sounds"
                onChange={(checked) =>
                  onUpdatePreferences({
                    notificationPrefs: {
                      ...preferences.notificationPrefs,
                      soundEnabled: checked,
                    },
                  })
                }
              />
            </div>
          </div>
        </GlassSurface>

        <GlassSurface
          variant="panel"
          accent="violet"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <Accessibility className="h-4 w-4 text-[#9E92FA]" />
            <h2 className="font-display text-base font-semibold text-[#F4F5FC]">
              Accessibility
            </h2>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#080A12]/40 px-3.5 py-2.5 text-xs">
              <span className="text-[#F4F5FC]">High Contrast Borders &amp; Text</span>
              <GlassSwitch
                checked={preferences.accessibility.highContrast}
                ariaLabel="High Contrast Borders & Text"
                onChange={(checked) =>
                  onUpdatePreferences({
                    accessibility: {
                      ...preferences.accessibility,
                      highContrast: checked,
                    },
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#080A12]/40 px-3.5 py-2.5 text-xs">
              <span className="text-[#F4F5FC]">Minimal Motion Mode</span>
              <GlassSwitch
                checked={preferences.effects.animationIntensity === 'minimal'}
                ariaLabel="Minimal Motion Mode"
                onChange={(checked) =>
                  onUpdatePreferences({
                    effects: {
                      ...preferences.effects,
                      animationIntensity: checked ? 'minimal' : 'full',
                    },
                  })
                }
              />
            </div>

            <div>
              <p className="text-xs font-medium text-[#F4F5FC]">Text Size</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    aria-pressed={preferences.accessibility.textScale === sz}
                    onClick={() =>
                      onUpdatePreferences({
                        accessibility: {
                          ...preferences.accessibility,
                          textScale: sz,
                        },
                      })
                    }
                    className={`rounded-xl py-2 text-xs font-medium uppercase ${
                      preferences.accessibility.textScale === sz
                        ? 'glass-chip-active text-[#F4F5FC]'
                        : 'glass-chip text-[#A6AEC0]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </GlassSurface>
      </div>

      {/* Data Portability & Backup */}
      <GlassSurface
        variant="panel"
        accent="blue"
        interactiveHighlight={!reducedMotion}
        className="p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4 text-[#77A8FF]" />
              <h2 className="font-display text-base font-semibold text-[#F4F5FC]">
                Data Portability &amp; Local Backup
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#A6AEC0]">
              Export your complete StudySprint data (sessions, tasks, topics, exams, resources, and preferences) as JSON or restore from a backup file.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <GlassButton
              variant="secondary"
              size="sm"
              onClick={() => {
                const backup = exportAllStudyData();
                const blob = new Blob([JSON.stringify(backup, null, 2)], {
                  type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `studysprint-backup-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                onNotify('Backup JSON exported.');
              }}
            >
              <Download className="h-3.5 w-3.5 text-[#77A8FF]" />
              <span>Export Backup</span>
            </GlassButton>

            <label className="glass-button-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#F4F5FC] hover:border-white/25">
              <Upload className="h-3.5 w-3.5 text-[#9E92FA]" />
              <span>Import Backup</span>
              <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result !== 'string') return;
                    const res = importAllStudyData(reader.result);
                    if (res.ok) {
                      onNotify('Backup restored! Reloading workspace…');
                      window.setTimeout(() => window.location.reload(), 650);
                    } else {
                      onNotify(res.error ?? 'Invalid backup file.');
                    }
                  };
                  reader.readAsText(file);
                }}
              />
            </label>
          </div>
        </div>
      </GlassSurface>
    </div>
  );
};

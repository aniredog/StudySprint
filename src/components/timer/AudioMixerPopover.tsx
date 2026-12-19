import React, { useState } from 'react';
import {
  Download,
  Headphones,
  Plus,
  Trash2,
  Upload,
  Volume2,
  Waves,
} from 'lucide-react';
import { GlassButton } from '../glass/GlassButton';
import { GlassSwitch } from '../glass/GlassSwitch';
import type {
  AudioMixState,
  AudioPreset,
  BinauralPreset,
  SoundLayerId,
} from '../../types/study';

interface AudioMixerPanelProps {
  mix: AudioMixState;
  presets: AudioPreset[];
  audioStatus: AudioContextState | 'unavailable';
  onChangeMix: (next: AudioMixState) => void;
  onUnlockAudio: () => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (id: string) => void;
  onImportPreset: (rawJson: string) => { ok: boolean; error?: string };
  onNotify: (msg: string) => void;
}

const LAYER_META: Array<{ id: SoundLayerId; label: string }> = [
  { id: 'lofi', label: 'Lo-fi Pad' },
  { id: 'rain', label: 'Rain' },
  { id: 'forest', label: 'Forest' },
  { id: 'library', label: 'Library' },
  { id: 'space', label: 'Space' },
  { id: 'white-noise', label: 'White Noise' },
  { id: 'brown-noise', label: 'Brown Noise' },
];

const BINAURAL_OPTIONS: Array<{ id: BinauralPreset; label: string; hint: string }> = [
  { id: 'off', label: 'Off', hint: 'No binaural carrier' },
  { id: 'alpha-10hz', label: 'Alpha 10Hz', hint: 'Calm focus' },
  { id: 'beta-18hz', label: 'Beta 18Hz', hint: 'Active study' },
  { id: 'theta-6hz', label: 'Theta 6Hz', hint: 'Deep absorption' },
];

export const AudioMixerPanel: React.FC<AudioMixerPanelProps> = ({
  mix,
  presets,
  audioStatus,
  onChangeMix,
  onUnlockAudio,
  onSavePreset,
  onDeletePreset,
  onImportPreset,
  onNotify,
}) => {
  const [presetName, setPresetName] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');

  const toggleLayer = (id: SoundLayerId) => {
    const cur = mix.channels[id];
    onChangeMix({
      ...mix,
      channels: {
        ...mix.channels,
        [id]: { ...cur, enabled: !cur.enabled },
      },
    });
  };

  const setLayerVolume = (id: SoundLayerId, volume: number) => {
    const cur = mix.channels[id];
    onChangeMix({
      ...mix,
      channels: {
        ...mix.channels,
        [id]: { ...cur, enabled: true, volume },
      },
    });
  };

  const handleSave = () => {
    const clean = presetName.trim();
    if (!clean) return;
    onSavePreset(clean);
    setPresetName('');
  };

  const handleCopyShare = async () => {
    try {
      const payload = JSON.stringify({ name: 'StudySprint Mix', mix });
      await navigator.clipboard.writeText(payload);
      onNotify('Copied soundscape mix code to clipboard.');
    } catch {
      onNotify('Could not access clipboard.');
    }
  };

  const handleImport = () => {
    const res = onImportPreset(importText);
    if (res.ok) {
      setImportText('');
      setImportOpen(false);
    } else {
      onNotify(res.error ?? 'Invalid mix preset.');
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-[#080A12]/50 p-3.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium text-[#F4F5FC]">
          <Waves className="h-3.5 w-3.5 text-[#77A8FF]" />
          <span>Soundscape Mixer</span>
        </div>
        <div className="flex items-center gap-2">
          <Volume2 className="h-3.5 w-3.5 text-[#A6AEC0]" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            aria-label="Master audio volume"
            value={mix.masterVolume}
            onChange={(e) =>
              onChangeMix({ ...mix, masterVolume: Number(e.target.value) })
            }
            className="h-1.5 w-20 accent-[#77A8FF]"
          />
        </div>
      </div>

      {audioStatus === 'suspended' && (
        <button
          type="button"
          onClick={onUnlockAudio}
          className="w-full rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-left text-[11px] text-amber-200 hover:bg-amber-500/20"
        >
          Browser paused audio playback — click here to resume Web Audio.
        </button>
      )}

      <div className="space-y-1.5">
        {LAYER_META.map((layer) => {
          const ch = mix.channels[layer.id] ?? { enabled: false, volume: 0.5 };
          return (
            <div
              key={layer.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-2.5 py-1.5"
            >
              <button
                type="button"
                onClick={() => toggleLayer(layer.id)}
                className={`min-w-[84px] text-left text-[11px] font-medium transition-colors ${
                  ch.enabled ? 'text-[#77A8FF]' : 'text-[#A6AEC0] hover:text-[#F4F5FC]'
                }`}
              >
                {ch.enabled ? '● ' : '○ '}
                {layer.label}
              </button>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                aria-label={`${layer.label} volume`}
                value={ch.volume}
                onChange={(e) => setLayerVolume(layer.id, Number(e.target.value))}
                className="h-1.5 w-28 accent-[#8878F5]"
              />
            </div>
          );
        })}
      </div>

      <div className="space-y-1.5 border-t border-white/10 pt-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#F4F5FC]">
            <Headphones className="h-3.5 w-3.5 text-[#8878F5]" />
            Binaural Beats (stereo)
          </span>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            aria-label="Binaural volume"
            value={mix.binauralVolume}
            onChange={(e) =>
              onChangeMix({ ...mix, binauralVolume: Number(e.target.value) })
            }
            className="h-1.5 w-20 accent-[#8878F5]"
          />
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {BINAURAL_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              title={opt.hint}
              onClick={() => onChangeMix({ ...mix, binauralPreset: opt.id })}
              className={`rounded-lg py-1 text-[10px] font-medium ${
                mix.binauralPreset === opt.id
                  ? 'glass-chip-active text-[#F4F5FC]'
                  : 'glass-chip text-[#A6AEC0]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px]">
        <span className="text-[#A6AEC0]">Auto-duck volume on breaks</span>
        <GlassSwitch
          checked={mix.autoDuckOnBreak ?? true}
          ariaLabel="Auto-duck volume on breaks"
          onChange={(checked) => onChangeMix({ ...mix, autoDuckOnBreak: checked })}
        />
      </div>

      <div className="space-y-2 border-t border-white/10 pt-2.5">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Save mix preset..."
            maxLength={32}
            className="glass-input flex-1 rounded-lg px-2.5 py-1 text-[11px] text-[#F4F5FC]"
          />
          <GlassButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleSave}
            aria-label="Save audio preset"
          >
            <Plus className="h-3.5 w-3.5" />
          </GlassButton>
          <GlassButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCopyShare}
            aria-label="Export mix preset"
            title="Copy shareable mix JSON"
          >
            <Download className="h-3.5 w-3.5" />
          </GlassButton>
          <GlassButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setImportOpen((v) => !v)}
            aria-label="Import mix preset"
            title="Import mix JSON"
          >
            <Upload className="h-3.5 w-3.5" />
          </GlassButton>
        </div>

        {importOpen && (
          <div className="flex gap-1.5">
            <input
              type="text"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste shared mix JSON..."
              className="glass-input flex-1 rounded-lg px-2.5 py-1 text-[11px] text-[#F4F5FC]"
            />
            <GlassButton type="button" variant="primary" size="sm" onClick={handleImport}>
              Import
            </GlassButton>
          </div>
        )}

        {presets.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <div
                key={p.id}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#F4F5FC]"
              >
                <button
                  type="button"
                  onClick={() => onChangeMix(p.mix)}
                  className="hover:text-[#77A8FF]"
                >
                  {p.name}
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePreset(p.id)}
                  aria-label={`Delete preset ${p.name}`}
                  className="text-[#A6AEC0] hover:text-rose-400"
                >
                  <Trash2 className="h-2.5 w-2.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

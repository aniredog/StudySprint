import React, { useRef, useState } from 'react';
import { Check, Trash2, Upload } from 'lucide-react';

export interface AvatarPreset {
  id: string;
  label: string;
  bg: string;
  accent: string;
  secondary: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'prism-violet', label: 'Prism', bg: '#181434', accent: '#8878F5', secondary: '#C6BCFF' },
  { id: 'orbital-blue', label: 'Orbital', bg: '#101D38', accent: '#77A8FF', secondary: '#B6D4FF' },
  { id: 'aurora-crest', label: 'Aurora', bg: '#141B30', accent: '#A598FF', secondary: '#6EE7B7' },
  { id: 'zenith-cube', label: 'Zenith', bg: '#1B1330', accent: '#C084FC', secondary: '#77A8FF' },
  { id: 'nova-scholar', label: 'Nova', bg: '#11182A', accent: '#F4F5FC', secondary: '#8878F5' },
  { id: 'echo-wave', label: 'Echo', bg: '#0F1F2E', accent: '#38BDF8', secondary: '#8878F5' },
];

export const AvatarGraphic: React.FC<{
  avatarId: string;
  customAvatarDataUrl?: string;
  size?: number;
  className?: string;
}> = ({ avatarId, customAvatarDataUrl, size = 48, className = '' }) => {
  if (customAvatarDataUrl) {
    return (
      <img
        src={customAvatarDataUrl}
        alt="Student profile avatar"
        style={{ width: size, height: size }}
        className={`rounded-2xl object-cover border border-white/20 ${className}`}
      />
    );
  }

  const preset = AVATAR_PRESETS.find((p) => p.id === avatarId) ?? AVATAR_PRESETS[0];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`rounded-2xl border border-white/15 ${className}`}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill={preset.bg} />
      <circle cx="32" cy="32" r="24" fill={preset.accent} fillOpacity="0.14" />

      {preset.id === 'prism-violet' && (
        <>
          <polygon points="32,12 48,36 32,50 16,36" fill={preset.accent} fillOpacity="0.88" />
          <polygon points="32,12 48,36 32,32" fill={preset.secondary} fillOpacity="0.9" />
          <circle cx="32" cy="32" r="4" fill="#F4F5FC" />
        </>
      )}

      {preset.id === 'orbital-blue' && (
        <>
          <ellipse cx="32" cy="32" rx="20" ry="9" transform="rotate(-24 32 32)" stroke={preset.secondary} strokeWidth="2.2" />
          <circle cx="32" cy="32" r="9" fill={preset.accent} />
          <circle cx="46" cy="24" r="3" fill="#F4F5FC" />
        </>
      )}

      {preset.id === 'aurora-crest' && (
        <>
          <path d="M16 44 C22 20, 42 20, 48 44 Z" fill={preset.accent} fillOpacity="0.8" />
          <path d="M22 44 C27 26, 37 26, 42 44 Z" fill={preset.secondary} fillOpacity="0.85" />
          <circle cx="32" cy="20" r="3.5" fill="#F4F5FC" />
        </>
      )}

      {preset.id === 'zenith-cube' && (
        <>
          <polygon points="32,14 48,23 32,32 16,23" fill={preset.secondary} />
          <polygon points="16,23 32,32 32,49 16,40" fill={preset.accent} fillOpacity="0.85" />
          <polygon points="48,23 32,32 32,49 48,40" fill={preset.accent} fillOpacity="0.55" />
        </>
      )}

      {preset.id === 'nova-scholar' && (
        <>
          <path d="M32 12 L36 28 L52 32 L36 36 L32 52 L28 36 L12 32 L28 28 Z" fill={preset.accent} />
          <circle cx="32" cy="32" r="5" fill={preset.secondary} />
        </>
      )}

      {preset.id === 'echo-wave' && (
        <>
          <circle cx="32" cy="32" r="18" stroke={preset.secondary} strokeWidth="2" strokeOpacity="0.45" />
          <circle cx="32" cy="32" r="12" stroke={preset.accent} strokeWidth="2.4" />
          <circle cx="32" cy="32" r="5" fill="#F4F5FC" />
        </>
      )}
    </svg>
  );
};

interface AvatarPickerProps {
  avatarId: string;
  customAvatarDataUrl?: string;
  onSelectPreset: (id: string) => void;
  onUploadCustom: (dataUrl: string | undefined) => void;
}

const MAX_AVATAR_BYTES = 512 * 1024;
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export const AvatarPicker: React.FC<AvatarPickerProps> = ({
  avatarId,
  customAvatarDataUrl,
  onSelectPreset,
  onUploadCustom,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError('Please upload a PNG, JPG, or WebP image.');
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setUploadError('Image must be 512 KB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadError(null);
        onUploadCustom(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#F4F5FC]">Choose your avatar</span>
        <span className="text-xs text-[#A6AEC0]">Stored locally</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Live preview */}
        <AvatarGraphic
          avatarId={avatarId}
          customAvatarDataUrl={customAvatarDataUrl}
          size={56}
          className="shadow-lg"
        />

        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Preset avatars">
          {AVATAR_PRESETS.map((preset) => {
            const selected = !customAvatarDataUrl && avatarId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${preset.label} avatar`}
                onClick={() => {
                  onUploadCustom(undefined);
                  onSelectPreset(preset.id);
                }}
                className={`relative rounded-2xl p-0.5 transition-transform hover:scale-105 ${
                  selected
                    ? 'ring-2 ring-[#8878F5] ring-offset-2 ring-offset-[#080A12]'
                    : 'opacity-80 hover:opacity-100'
                }`}
              >
                <AvatarGraphic avatarId={preset.id} size={42} />
                {selected && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#8878F5] text-white">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Upload custom profile picture"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="glass-button-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#F4F5FC]"
        >
          <Upload className="h-3.5 w-3.5 text-[#77A8FF]" />
          <span>Upload custom photo</span>
        </button>

        {customAvatarDataUrl && (
          <button
            type="button"
            onClick={() => {
              onUploadCustom(undefined);
              setUploadError(null);
            }}
            className="glass-button-secondary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove photo</span>
          </button>
        )}
      </div>

      {uploadError && (
        <p className="text-xs text-rose-300" role="alert">
          {uploadError}
        </p>
      )}
    </div>
  );
};

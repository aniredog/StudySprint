/**
 * Web Audio API synthesizer for StudySprint UI feedback, focus completion songs,
 * break-time melodies, and reminder chimes. Works 100% offline with zero external assets.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!sharedCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume();
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playNote(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Crisp, subtle glass tap sound for buttons, tabs, and switches. */
export function playUiTap(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playNote(ctx, 640, 0, 0.055, 'triangle', 0.03);
}

/** Uplifting celestial arpeggio song when a Focus Sprint completes. */
export function playFocusCompleteSong(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // C5 - E5 - G5 - B5 - C6 - E6 warm arpeggio
  const notes = [
    { f: 523.25, t: 0, d: 0.45 },
    { f: 659.25, t: 0.14, d: 0.45 },
    { f: 783.99, t: 0.28, d: 0.45 },
    { f: 987.77, t: 0.42, d: 0.5 },
    { f: 1046.5, t: 0.58, d: 0.75 },
    { f: 1318.51, t: 0.76, d: 0.9 },
  ];
  notes.forEach((n) => playNote(ctx, n.f, n.t, n.d, 'sine', 0.1));
}

/** Gentle, relaxing chime melody when Break Time begins. */
export function playBreakStartSong(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Soft descending-ascending pentatonic break melody
  const notes = [
    { f: 659.25, t: 0, d: 0.5 },
    { f: 587.33, t: 0.2, d: 0.5 },
    { f: 523.25, t: 0.4, d: 0.55 },
    { f: 783.99, t: 0.62, d: 0.85 },
  ];
  notes.forEach((n) => playNote(ctx, n.f, n.t, n.d, 'triangle', 0.085));
}

/** Soft two-tone chime for reminders or task completions. */
export function playReminderChime(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playNote(ctx, 587.33, 0, 0.25, 'sine', 0.07);
  playNote(ctx, 880.0, 0.12, 0.4, 'sine', 0.08);
}

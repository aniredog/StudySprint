import type {
  AudioMixState,
  BinauralPreset,
  SoundLayerId,
} from '../types/study';

let sharedCtx: AudioContext | null = null;
const stateListeners = new Set<(state: AudioContextState | 'unavailable') => void>();

function notifyAudioState() {
  const current = sharedCtx ? sharedCtx.state : 'unavailable';
  stateListeners.forEach((cb) => cb(current));
}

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
      sharedCtx.onstatechange = () => notifyAudioState();
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

export function getAudioContextStatus(): AudioContextState | 'unavailable' {
  if (typeof window === 'undefined') return 'unavailable';
  return sharedCtx ? sharedCtx.state : 'suspended';
}

export function subscribeAudioState(
  listener: (state: AudioContextState | 'unavailable') => void
): () => void {
  stateListeners.add(listener);
  return () => {
    stateListeners.delete(listener);
  };
}

export async function unlockAudioContext(): Promise<boolean> {
  const ctx = getAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    notifyAudioState();
    return ctx.state === 'running';
  } catch {
    notifyAudioState();
    return false;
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

export function playUiTap(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') return;
  playNote(ctx, 640, 0, 0.055, 'triangle', 0.03);
}

export function playFocusCompleteSong(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  void unlockAudioContext().then((ok) => {
    if (!ok) return;
    const notes = [
      { f: 523.25, t: 0, d: 0.45 },
      { f: 659.25, t: 0.14, d: 0.45 },
      { f: 783.99, t: 0.28, d: 0.45 },
      { f: 987.77, t: 0.42, d: 0.5 },
      { f: 1046.5, t: 0.58, d: 0.75 },
      { f: 1318.51, t: 0.76, d: 0.9 },
    ];
    notes.forEach((n) => playNote(ctx, n.f, n.t, n.d, 'sine', 0.1));
  });
}

export function playBreakStartSong(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  void unlockAudioContext().then((ok) => {
    if (!ok) return;
    const notes = [
      { f: 659.25, t: 0, d: 0.5 },
      { f: 587.33, t: 0.2, d: 0.5 },
      { f: 523.25, t: 0.4, d: 0.55 },
      { f: 783.99, t: 0.62, d: 0.85 },
    ];
    notes.forEach((n) => playNote(ctx, n.f, n.t, n.d, 'triangle', 0.085));
  });
}

export function playReminderChime(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  void unlockAudioContext().then((ok) => {
    if (!ok) return;
    playNote(ctx, 587.33, 0, 0.25, 'sine', 0.07);
    playNote(ctx, 880.0, 0.12, 0.4, 'sine', 0.08);
  });
}

// Multi-channel audio mixer

interface ActiveChannelHandle {
  gainNode: GainNode;
  stop: () => void;
}

let masterGainNode: GainNode | null = null;
const activeChannels = new Map<SoundLayerId, ActiveChannelHandle>();
let activeBinauralHandle: {
  preset: BinauralPreset;
  gainNode: GainNode;
  stop: () => void;
} | null = null;

function ensureMasterGain(ctx: AudioContext): GainNode {
  if (!masterGainNode) {
    masterGainNode = ctx.createGain();
    masterGainNode.gain.setValueAtTime(0.65, ctx.currentTime);
    masterGainNode.connect(ctx.destination);
  }
  return masterGainNode;
}

function createNoiseBuffer(
  ctx: AudioContext,
  kind: 'white' | 'brown'
): AudioBuffer {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  if (kind === 'white') {
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  } else {
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.2;
    }
  }
  return buffer;
}

function startLayerNode(
  ctx: AudioContext,
  dest: GainNode,
  layer: SoundLayerId,
  volume: number
): ActiveChannelHandle {
  const layerGain = ctx.createGain();
  layerGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  layerGain.gain.setTargetAtTime(Math.max(0.0001, volume * 0.14), ctx.currentTime, 0.25);
  layerGain.connect(dest);

  const cleanups: (() => void)[] = [];

  if (layer === 'space') {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(110, ctx.currentTime);
    osc2.frequency.setValueAtTime(164.81, ctx.currentTime);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.35, ctx.currentTime);
    osc1.connect(subGain);
    osc2.connect(subGain);
    subGain.connect(layerGain);
    osc1.start();
    osc2.start();
    cleanups.push(() => {
      osc1.stop();
      osc2.stop();
      osc1.disconnect();
      osc2.disconnect();
      subGain.disconnect();
    });
  } else if (layer === 'lofi') {
    const freqs = [220, 261.63, 329.63, 392.0];
    const oscs = freqs.map((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, ctx.currentTime);
      osc.connect(filter);
      filter.connect(g);
      g.connect(layerGain);
      osc.start();
      return { osc, filter, g };
    });

    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 'brown');
    noise.loop = true;
    const crackleFilter = ctx.createBiquadFilter();
    crackleFilter.type = 'highpass';
    crackleFilter.frequency.setValueAtTime(1200, ctx.currentTime);
    const crackleGain = ctx.createGain();
    crackleGain.gain.setValueAtTime(0.08, ctx.currentTime);
    noise.connect(crackleFilter);
    crackleFilter.connect(crackleGain);
    crackleGain.connect(layerGain);
    noise.start();

    cleanups.push(() => {
      oscs.forEach(({ osc, filter, g }) => {
        osc.stop();
        osc.disconnect();
        filter.disconnect();
        g.disconnect();
      });
      noise.stop();
      noise.disconnect();
      crackleFilter.disconnect();
      crackleGain.disconnect();
    });
  } else {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(
      ctx,
      layer === 'brown-noise' ? 'brown' : 'white'
    );
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    if (layer === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, ctx.currentTime);
      filter.Q.setValueAtTime(0.6, ctx.currentTime);
    } else if (layer === 'library') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, ctx.currentTime);
      filter.Q.setValueAtTime(0.9, ctx.currentTime);
    } else if (layer === 'forest') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(540, ctx.currentTime);
      filter.Q.setValueAtTime(0.9, ctx.currentTime);
    } else if (layer === 'white-noise') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(4800, ctx.currentTime);
    } else {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);
    }

    noise.connect(filter);
    filter.connect(layerGain);
    noise.start();
    cleanups.push(() => {
      noise.stop();
      noise.disconnect();
      filter.disconnect();
    });
  }

  return {
    gainNode: layerGain,
    stop: () => {
      try {
        cleanups.forEach((fn) => fn());
        layerGain.disconnect();
      } catch {
        // Ignore cleanup errors on already-stopped nodes
      }
    },
  };
}

function getBinauralOffsetHz(preset: BinauralPreset): number {
  if (preset === 'alpha-10hz') return 10;
  if (preset === 'beta-18hz') return 18;
  if (preset === 'theta-6hz') return 6;
  return 0;
}

function startBinauralNodes(
  ctx: AudioContext,
  dest: GainNode,
  preset: BinauralPreset,
  volume: number
) {
  const offset = getBinauralOffsetHz(preset);
  if (offset <= 0) return null;

  const baseFreq = 200;
  const merger = ctx.createChannelMerger(2);
  const leftOsc = ctx.createOscillator();
  const rightOsc = ctx.createOscillator();
  leftOsc.type = 'sine';
  rightOsc.type = 'sine';
  leftOsc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
  rightOsc.frequency.setValueAtTime(baseFreq + offset, ctx.currentTime);

  const binGain = ctx.createGain();
  binGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  binGain.gain.setTargetAtTime(Math.max(0.0001, volume * 0.08), ctx.currentTime, 0.25);

  leftOsc.connect(merger, 0, 0);
  rightOsc.connect(merger, 0, 1);
  merger.connect(binGain);
  binGain.connect(dest);

  leftOsc.start();
  rightOsc.start();

  return {
    preset,
    gainNode: binGain,
    stop: () => {
      try {
        leftOsc.stop();
        rightOsc.stop();
        leftOsc.disconnect();
        rightOsc.disconnect();
        merger.disconnect();
        binGain.disconnect();
      } catch {
        // Ignore cleanup errors
      }
    },
  };
}

export async function applyAudioMix(
  mix: AudioMixState,
  options: { isActive: boolean; isBreakMode?: boolean }
): Promise<boolean> {
  if (!options.isActive) {
    stopAmbientSoundscape();
    return true;
  }

  const ctx = getAudioContext();
  if (!ctx) return false;
  if (ctx.state === 'suspended') {
    await unlockAudioContext();
  }
  if (ctx.state !== 'running') {
    notifyAudioState();
    return false;
  }

  const master = ensureMasterGain(ctx);
  const duckFactor = options.isBreakMode && mix.autoDuckOnBreak ? 0.4 : 1;
  master.gain.setTargetAtTime(
    Math.max(0, Math.min(1, mix.masterVolume * duckFactor)),
    ctx.currentTime,
    0.15
  );

  const layerIds = Object.keys(mix.channels) as SoundLayerId[];
  for (const id of layerIds) {
    const ch = mix.channels[id];
    const existing = activeChannels.get(id);
    if (ch?.enabled) {
      if (existing) {
        existing.gainNode.gain.setTargetAtTime(
          Math.max(0.0001, ch.volume * 0.14),
          ctx.currentTime,
          0.12
        );
      } else {
        activeChannels.set(id, startLayerNode(ctx, master, id, ch.volume));
      }
    } else if (existing) {
      existing.stop();
      activeChannels.delete(id);
    }
  }

  if (mix.binauralPreset !== 'off') {
    if (
      activeBinauralHandle &&
      activeBinauralHandle.preset === mix.binauralPreset
    ) {
      activeBinauralHandle.gainNode.gain.setTargetAtTime(
        Math.max(0.0001, mix.binauralVolume * 0.08),
        ctx.currentTime,
        0.12
      );
    } else {
      activeBinauralHandle?.stop();
      activeBinauralHandle = startBinauralNodes(
        ctx,
        master,
        mix.binauralPreset,
        mix.binauralVolume
      );
    }
  } else if (activeBinauralHandle) {
    activeBinauralHandle.stop();
    activeBinauralHandle = null;
  }

  return true;
}

export function stopAmbientSoundscape() {
  activeChannels.forEach((handle) => handle.stop());
  activeChannels.clear();
  if (activeBinauralHandle) {
    activeBinauralHandle.stop();
    activeBinauralHandle = null;
  }
}

export function startAmbientSoundscape(
  env: 'none' | 'space' | 'rain' | 'library' | 'forest'
) {
  if (env === 'none') {
    stopAmbientSoundscape();
    return;
  }
  const channels: AudioMixState['channels'] = {
    lofi: { enabled: false, volume: 0.5 },
    space: { enabled: env === 'space', volume: 0.55 },
    rain: { enabled: env === 'rain', volume: 0.55 },
    library: { enabled: env === 'library', volume: 0.55 },
    forest: { enabled: env === 'forest', volume: 0.55 },
    'white-noise': { enabled: false, volume: 0.35 },
    'brown-noise': { enabled: false, volume: 0.4 },
  };
  void applyAudioMix(
    {
      masterVolume: 0.65,
      channels,
      binauralPreset: 'off',
      binauralVolume: 0.35,
    },
    { isActive: true }
  );
}

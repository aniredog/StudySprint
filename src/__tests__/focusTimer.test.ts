import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TIMER_STATE,
  detectRecoveryCandidate,
  timerReducer,
  type TimerMachineState,
} from '../hooks/useFocusTimer';

function makeMachine(overrides: Partial<TimerMachineState['timer']> = {}): TimerMachineState {
  return {
    timer: { ...DEFAULT_TIMER_STATE, ...overrides },
    lastCompletion: null,
  };
}

describe('timerReducer', () => {
  it('starts and ticks countdown using monotonic timestamps', () => {
    const t0 = 1_000_000;
    const started = timerReducer(makeMachine({ focusMinutes: 25 }), {
      type: 'START',
      nowMs: t0,
    });
    expect(started.timer.isRunning).toBe(true);
    expect(started.timer.endTimeMs).toBe(t0 + 25 * 60 * 1000);

    const ticked = timerReducer(started, { type: 'TICK', nowMs: t0 + 10_000 });
    expect(ticked.timer.remainingSeconds).toBe(25 * 60 - 10);
  });

  it('auto-advances from focus to short-break in pomodoro mode', () => {
    const t0 = 1_000_000;
    const started = timerReducer(
      makeMachine({ focusMinutes: 25, shortBreakMinutes: 5, autoStartNext: true }),
      { type: 'START', nowMs: t0 }
    );
    const completed = timerReducer(started, {
      type: 'TICK',
      nowMs: t0 + 25 * 60 * 1000,
    });
    expect(completed.timer.mode).toBe('short-break');
    expect(completed.timer.isRunning).toBe(true);
    expect(completed.lastCompletion?.mode).toBe('focus');
    expect(completed.lastCompletion?.durationMinutes).toBe(25);
  });

  it('tracks stopwatch pause, lap, and finish session', () => {
    const t0 = 2_000_000;
    let m = timerReducer(makeMachine({ timerKind: 'stopwatch' }), {
      type: 'START',
      nowMs: t0,
    });
    m = timerReducer(m, { type: 'ADD_LAP', nowMs: t0 + 45_000 });
    expect(m.timer.stopwatchLaps).toEqual([45]);

    m = timerReducer(m, { type: 'PAUSE', nowMs: t0 + 120_000 });
    expect(m.timer.isRunning).toBe(false);
    expect(m.timer.elapsedSeconds).toBe(120);

    m = timerReducer(m, { type: 'FINISH_STOPWATCH', nowMs: t0 + 120_000 });
    expect(m.timer.elapsedSeconds).toBe(0);
    expect(m.lastCompletion?.durationMinutes).toBe(2);
  });

  it('allows emergency exit from strict mode without trapping the user', () => {
    const t0 = 3_000_000;
    let m = timerReducer(makeMachine({ strictMode: true }), {
      type: 'START',
      nowMs: t0,
    });
    m = timerReducer(m, { type: 'EMERGENCY_EXIT' });
    expect(m.timer.isRunning).toBe(false);
    expect(m.timer.strictMode).toBe(false);
    expect(m.timer.remainingSeconds).toBe(25 * 60);
  });
});

describe('detectRecoveryCandidate', () => {
  it('detects interrupted focus sprint after crash/restart', () => {
    const t0 = 5_000_000;
    const saved = {
      ...DEFAULT_TIMER_STATE,
      isRunning: true,
      mode: 'focus' as const,
      focusMinutes: 25,
      endTimeMs: t0 + 15 * 60 * 1000, // 10 minutes elapsed
    };
    const candidate = detectRecoveryCandidate(saved, t0);
    expect(candidate).not.toBeNull();
    expect(candidate?.elapsedMinutes).toBe(10);
    expect(candidate?.wasCompletedWhileAway).toBe(false);
  });

  it('ignores short interruptions under 60 seconds', () => {
    const t0 = 5_000_000;
    const saved = {
      ...DEFAULT_TIMER_STATE,
      isRunning: true,
      mode: 'focus' as const,
      focusMinutes: 25,
      endTimeMs: t0 + 24 * 60 * 1000 + 30_000, // 30s elapsed
    };
    expect(detectRecoveryCandidate(saved, t0)).toBeNull();
  });
});

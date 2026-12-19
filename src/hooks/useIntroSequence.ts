import { useCallback, useEffect, useRef, useState } from 'react';

export type IntroStage =
  | 'atmosphere'
  | 'assembly'
  | 'activation'
  | 'wordmark'
  | 'transition'
  | 'complete';

interface UseIntroSequenceOptions {
  reducedMotion: boolean;
  skipInitially?: boolean;
}

export function useIntroSequence({
  reducedMotion,
  skipInitially = false,
}: UseIntroSequenceOptions) {
  const [stage, setStage] = useState<IntroStage>(() =>
    reducedMotion || skipInitially ? 'complete' : 'atmosphere'
  );
  const [replayCount, setReplayCount] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    clearTimers();

    if (reducedMotion || (skipInitially && replayCount === 0)) {
      return;
    }

    const schedule = (fn: () => void, delayMs: number) => {
      const id = window.setTimeout(fn, delayMs);
      timersRef.current.push(id);
    };

    schedule(() => setStage('assembly'), 380);
    schedule(() => setStage('activation'), 1500);
    schedule(() => setStage('wordmark'), 2200);
    schedule(() => setStage('transition'), 2850);
    schedule(() => setStage('complete'), 3850);

    return clearTimers;
  }, [clearTimers, reducedMotion, replayCount, skipInitially]);

  const skipIntro = useCallback(() => {
    clearTimers();
    setStage('complete');
  }, [clearTimers]);

  const replayIntro = useCallback(() => {
    clearTimers();
    if (reducedMotion) {
      setStage('complete');
      return;
    }
    setStage('atmosphere');
    setReplayCount((count) => count + 1);
  }, [clearTimers, reducedMotion]);

  const activeStage: IntroStage = reducedMotion ? 'complete' : stage;

  return {
    stage: activeStage,
    isIntroActive: activeStage !== 'complete',
    skipIntro,
    replayIntro,
  };
}

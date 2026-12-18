import { useEffect } from 'react';
import { MotionValue, useMotionValue, useSpring } from 'framer-motion';

export interface SpatialParallaxValues {
  /** Normalized smooth pointer X (-1 to 1) */
  smoothX: MotionValue<number>;
  /** Normalized smooth pointer Y (-1 to 1) */
  smoothY: MotionValue<number>;
}

const SPRING_CONFIG = {
  stiffness: 78,
  damping: 22,
  mass: 0.7,
};

/**
 * Tracks pointer position using Framer Motion MotionValues + Springs
 * for 60-120fps GPU-friendly 3D parallax with zero React re-renders.
 */
export function useSpatialParallax(
  enabled: boolean,
  intensity = 1
): SpatialParallaxValues {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, SPRING_CONFIG);
  const smoothY = useSpring(rawY, SPRING_CONFIG);

  useEffect(() => {
    if (!enabled || intensity <= 0 || typeof window === 'undefined') {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
    if (!isFinePointer) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    let rafId: number | null = null;
    let nextX = 0;
    let nextY = 0;

    const handlePointerMove = (event: PointerEvent) => {
      nextX = ((event.clientX / window.innerWidth - 0.5) * 2) * intensity;
      nextY = ((event.clientY / window.innerHeight - 0.5) * 2) * intensity;

      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rawX.set(nextX);
          rawY.set(nextY);
          rafId = null;
        });
      }
    };

    const handlePointerLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [enabled, intensity, rawX, rawY]);

  return { smoothX, smoothY };
}

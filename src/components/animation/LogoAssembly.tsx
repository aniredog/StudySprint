import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { SegmentId } from '../branding/LogoSegment';
import type { IntroStage } from '../../hooks/useIntroSequence';

interface LogoAssemblyProps {
  stage: IntroStage;
}

function getEmblemSize(viewportWidth: number): number {
  if (viewportWidth < 480) return 96;
  if (viewportWidth < 768) return 112;
  return 132;
}

const QUADRANT_CLIPS: Record<
  SegmentId,
  { clipPath: string; glowColor: string; delay: number }
> = {
  topLeft: {
    clipPath: 'inset(0% 50% 50% 0%)',
    glowColor: 'rgba(165, 152, 255, 0.55)',
    delay: 0,
  },
  topRight: {
    clipPath: 'inset(0% 0% 50% 50%)',
    glowColor: 'rgba(119, 168, 255, 0.55)',
    delay: 0.06,
  },
  bottomLeft: {
    clipPath: 'inset(50% 50% 0% 0%)',
    glowColor: 'rgba(136, 120, 245, 0.55)',
    delay: 0.11,
  },
  bottomRight: {
    clipPath: 'inset(50% 0% 0% 50%)',
    glowColor: 'rgba(180, 198, 255, 0.55)',
    delay: 0.16,
  },
};

/**
 * Scene 02 & Scene 03:
 * Splits the actual Eastern Dragon emblem into 4 true quadrant pieces that
 * fly in from the 4 screen corners along curved trajectories, converge with a
 * magnetic snap, trigger an expanding celestial shockwave + starlight sweep,
 * and lock into the unified StudySprint emblem.
 */
export const LogoAssembly: React.FC<LogoAssemblyProps> = ({ stage }) => {
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const onResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const size = getEmblemSize(viewport.width);
  const offsetX = viewport.width * 0.44;
  const offsetY = viewport.height * 0.44;

  const trajectories = useMemo<
    Record<
      SegmentId,
      { x: number[]; y: number[]; rotate: number[]; scale: number[]; delay: number }
    >
  >(
    () => ({
      topLeft: {
        x: [-offsetX, -offsetX * 0.42, -offsetX * 0.08, 0],
        y: [-offsetY, -offsetY * 0.68, -offsetY * 0.15, 0],
        rotate: [-26, -11, -2, 0],
        scale: [0.65, 0.88, 1.05, 1],
        delay: QUADRANT_CLIPS.topLeft.delay,
      },
      topRight: {
        x: [offsetX, offsetX * 0.68, offsetX * 0.15, 0],
        y: [-offsetY, -offsetY * 0.42, -offsetY * 0.08, 0],
        rotate: [26, 11, 2, 0],
        scale: [0.65, 0.88, 1.05, 1],
        delay: QUADRANT_CLIPS.topRight.delay,
      },
      bottomLeft: {
        x: [-offsetX, -offsetX * 0.68, -offsetX * 0.15, 0],
        y: [offsetY, offsetY * 0.42, offsetY * 0.08, 0],
        rotate: [22, 9, 2, 0],
        scale: [0.65, 0.88, 1.05, 1],
        delay: QUADRANT_CLIPS.bottomLeft.delay,
      },
      bottomRight: {
        x: [offsetX, offsetX * 0.42, offsetX * 0.08, 0],
        y: [offsetY, offsetY * 0.68, offsetY * 0.15, 0],
        rotate: [-22, -9, -2, 0],
        scale: [0.65, 0.88, 1.05, 1],
        delay: QUADRANT_CLIPS.bottomRight.delay,
      },
    }),
    [offsetX, offsetY]
  );

  const shouldAssemble = stage !== 'atmosphere';
  const isActivated =
    stage === 'activation' || stage === 'wordmark' || stage === 'transition';

  return (
    <div className="relative flex items-center justify-center">
      {/* Cosmic violet-blue activation bloom */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{
          width: size * 2.5,
          height: size * 2.5,
          background:
            'radial-gradient(circle, rgba(136, 120, 245, 0.48) 0%, rgba(119, 168, 255, 0.20) 45%, transparent 72%)',
          filter: 'blur(22px)',
        }}
        initial={{ opacity: 0, scale: 0.65 }}
        animate={
          isActivated
            ? { opacity: [0, 0.95, 0.55], scale: [0.7, 1.2, 1] }
            : { opacity: 0, scale: 0.65 }
        }
        transition={{ duration: 0.88, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Expanding celestial shockwave ring on magnetic lock */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full border border-[#B7ADFF]/65"
        style={{ width: size, height: size }}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={
          isActivated
            ? { opacity: [0, 0.85, 0], scale: [0.92, 1.85, 2.15] }
            : { opacity: 0, scale: 0.85 }
        }
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Rotating orbital celestial ring */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full border border-[#77A8FF]/35"
        style={{ width: size * 1.28, height: size * 1.28 }}
        initial={{ opacity: 0, scale: 0.7, rotate: -45 }}
        animate={
          isActivated
            ? { opacity: [0, 0.75, 0.45], scale: 1, rotate: 25 }
            : { opacity: 0, scale: 0.7, rotate: -45 }
        }
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Magnetic assembly snap container */}
      <motion.div
        className="relative flex items-center justify-center rounded-full"
        style={{ width: size, height: size }}
        animate={isActivated ? { scale: [1, 1.07, 0.985, 1] } : { scale: 1 }}
        transition={{
          duration: 0.55,
          times: [0, 0.42, 0.76, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        role="img"
        aria-label="StudySprint Eastern Dragon emblem assembling"
      >
        {/* 4 actual quadrant pieces of the Eastern Dragon logo */}
        {(['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as SegmentId[]).map(
          (id) => {
            const path = trajectories[id];
            const quad = QUADRANT_CLIPS[id];
            return (
              <motion.div
                key={id}
                className="absolute inset-0 overflow-hidden rounded-full"
                style={{
                  clipPath: quad.clipPath,
                  filter: `drop-shadow(0 0 12px ${quad.glowColor})`,
                }}
                initial={{
                  x: path.x[0],
                  y: path.y[0],
                  rotate: path.rotate[0],
                  scale: path.scale[0],
                  opacity: 0,
                }}
                animate={
                  shouldAssemble
                    ? {
                        x: path.x,
                        y: path.y,
                        rotate: path.rotate,
                        scale: path.scale,
                        opacity: [0, 0.95, 1, 1],
                      }
                    : {
                        x: path.x[0],
                        y: path.y[0],
                        rotate: path.rotate[0],
                        scale: path.scale[0],
                        opacity: 0,
                      }
                }
                transition={{
                  duration: 0.96,
                  delay: shouldAssemble ? path.delay : 0,
                  times: [0, 0.42, 0.84, 1],
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <img
                  src="/brand/dragon-emblem.jpg"
                  alt=""
                  draggable={false}
                  className="h-full w-full scale-[1.08] object-cover"
                />
              </motion.div>
            );
          }
        )}

        {/* Luminous circular bezel + diagonal glass light sweep after assembly */}
        <motion.div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full border border-white/30 shadow-[0_0_28px_rgba(136,120,245,0.48),inset_0_0_14px_rgba(255,255,255,0.18)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: isActivated ? 1 : 0 }}
          transition={{ duration: 0.35 }}
        >
          {isActivated && (
            <motion.div
              className="absolute -inset-y-6 w-12 rotate-[24deg] bg-gradient-to-r from-transparent via-white/60 to-transparent blur-[2px]"
              initial={{ x: -size * 0.8, opacity: 0 }}
              animate={{ x: size * 1.4, opacity: [0, 0.95, 0] }}
              transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
        </motion.div>

        {/* Central 4-point celestial star flash at lock moment */}
        <motion.svg
          width={size * 0.42}
          height={size * 0.42}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute z-20"
          initial={{ opacity: 0, scale: 0.2, rotate: -20 }}
          animate={
            isActivated
              ? { opacity: [0, 1, 0], scale: [0.2, 1.35, 0.6], rotate: [0, 25, 45] }
              : { opacity: 0, scale: 0.2 }
          }
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <path
            d="M16 0 L18.5 13.5 L32 16 L18.5 18.5 L16 32 L13.5 18.5 L0 16 L13.5 13.5 Z"
            fill="#FFFFFF"
          />
        </motion.svg>
      </motion.div>
    </div>
  );
};

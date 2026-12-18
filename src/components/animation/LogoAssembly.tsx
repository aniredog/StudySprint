import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CORE_DIAMOND_PATH, LOGO_SEGMENTS, StudySprintLogo } from '../branding/StudySprintLogo';
import { LogoSegment, SegmentId } from '../branding/LogoSegment';
import type { IntroStage } from '../../hooks/useIntroSequence';

interface LogoAssemblyProps {
  stage: IntroStage;
}

function getEmblemSize(viewportWidth: number): number {
  if (viewportWidth < 480) return 84;
  if (viewportWidth < 768) return 96;
  return 114;
}

/**
 * Scene 02 & Scene 03:
 * Four actual logo segments enter from the four screen corners along
 * curved 4-point trajectories with subtle depth/scale, converge with a
 * magnetic snap, and receive a travelling light sweep + violet bloom.
 */
export const LogoAssembly: React.FC<LogoAssemblyProps> = ({ stage }) => {
  const uid = React.useId().replace(/:/g, '');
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
  const svgScale = 120 / size;
  const offsetX = viewport.width * 0.58 * svgScale;
  const offsetY = viewport.height * 0.58 * svgScale;

  // 4-point curved trajectories with subtle depth scale & rotational correction
  const trajectories = useMemo<
    Record<
      SegmentId,
      { x: number[]; y: number[]; rotate: number[]; scale: number[]; delay: number }
    >
  >(
    () => ({
      topLeft: {
        x: [-offsetX, -offsetX * 0.45, -offsetX * 0.1, 0],
        y: [-offsetY, -offsetY * 0.72, -offsetY * 0.18, 0],
        rotate: [-20, -9, -2, 0],
        scale: [0.72, 0.9, 1.03, 1],
        delay: 0,
      },
      topRight: {
        x: [offsetX, offsetX * 0.72, offsetX * 0.18, 0],
        y: [-offsetY, -offsetY * 0.45, -offsetY * 0.1, 0],
        rotate: [20, 9, 2, 0],
        scale: [0.72, 0.9, 1.03, 1],
        delay: 0.055,
      },
      bottomLeft: {
        x: [-offsetX, -offsetX * 0.72, -offsetX * 0.18, 0],
        y: [offsetY, offsetY * 0.45, offsetY * 0.1, 0],
        rotate: [18, 8, 2, 0],
        scale: [0.72, 0.9, 1.03, 1],
        delay: 0.105,
      },
      bottomRight: {
        x: [offsetX, offsetX * 0.45, offsetX * 0.1, 0],
        y: [offsetY, offsetY * 0.72, offsetY * 0.18, 0],
        rotate: [-18, -8, -2, 0],
        scale: [0.72, 0.9, 1.03, 1],
        delay: 0.155,
      },
    }),
    [offsetX, offsetY]
  );

  const shouldAssemble = stage !== 'atmosphere';
  const isActivated =
    stage === 'activation' || stage === 'wordmark' || stage === 'transition';

  return (
    <div className="relative flex items-center justify-center">
      {/* Controlled violet-blue activation bloom */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full"
        style={{
          width: size * 2.6,
          height: size * 2.6,
          background:
            'radial-gradient(circle, rgba(136, 120, 245, 0.44) 0%, rgba(119, 168, 255, 0.18) 44%, transparent 72%)',
          filter: 'blur(20px)',
        }}
        initial={{ opacity: 0, scale: 0.65 }}
        animate={
          isActivated
            ? { opacity: [0, 0.92, 0.48], scale: [0.72, 1.16, 1] }
            : { opacity: 0, scale: 0.65 }
        }
        transition={{ duration: 0.88, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Smooth magnetic assembly snap */}
      <motion.div
        className="relative flex items-center justify-center"
        animate={isActivated ? { scale: [1, 1.048, 0.992, 1] } : { scale: 1 }}
        transition={{
          duration: 0.52,
          times: [0, 0.45, 0.78, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {/* High-detail Eastern Dragon emblem revealed upon magnetic assembly */}
        <motion.div
          className="absolute inset-0 z-10 flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.82 }}
          animate={
            isActivated
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.82 }
          }
          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <StudySprintLogo size={size} activated showCorePulse showOrbitalHalo />
        </motion.div>
        <motion.svg
          width={size}
          height={size}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          overflow="visible"
          role="img"
          aria-label="StudySprint emblem assembling"
          animate={isActivated ? { opacity: 0 } : { opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.18 }}
        >
          <defs>
            <linearGradient id={`${uid}-tl`} x1="10" y1="22" x2="56" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9C8EFF" />
              <stop offset="100%" stopColor="#8878F5" />
            </linearGradient>
            <linearGradient id={`${uid}-tr`} x1="50" y1="22" x2="108" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8878F5" />
              <stop offset="100%" stopColor="#77A8FF" />
            </linearGradient>
            <linearGradient id={`${uid}-bl`} x1="10" y1="98" x2="56" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6E61DC" />
              <stop offset="100%" stopColor="#77A8FF" />
            </linearGradient>
            <linearGradient id={`${uid}-br`} x1="50" y1="98" x2="108" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#77A8FF" />
              <stop offset="100%" stopColor="#A598FF" />
            </linearGradient>
            <radialGradient id={`${uid}-core`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0.98" />
              <stop offset="55%" stopColor="#8878F5" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#77A8FF" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`${uid}-sweep`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F4F5FC" stopOpacity="0" />
              <stop offset="50%" stopColor="#F4F5FC" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#77A8FF" stopOpacity="0" />
            </linearGradient>
            <clipPath id={`${uid}-emblem-clip`}>
              {LOGO_SEGMENTS.map((segment) => (
                <path key={segment.id} d={segment.d} />
              ))}
            </clipPath>
          </defs>

          {LOGO_SEGMENTS.map((segment, index) => {
            const path = trajectories[segment.id];
            return (
              <motion.g
                key={segment.id}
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
                        opacity: [0, 0.92, 1, 1],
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
                  duration: 0.98,
                  delay: shouldAssemble ? path.delay : 0,
                  times: [0, 0.42, 0.84, 1],
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: '60px 60px' }}
              >
                <LogoSegment
                  id={segment.id}
                  d={segment.d}
                  gradientId={`${uid}-${segment.gradientIdSuffix}`}
                  activated={isActivated}
                  highlightDelay={index * 0.065}
                />
              </motion.g>
            );
          })}

          {/* Light travelling across the completed logo during Scene 03 */}
          {isActivated && (
            <g clipPath={`url(#${uid}-emblem-clip)`}>
              <motion.rect
                x="-60"
                y="0"
                width="48"
                height="140"
                fill={`url(#${uid}-sweep)`}
                transform="rotate(24 60 60)"
                initial={{ x: -70, opacity: 0 }}
                animate={{ x: 160, opacity: [0, 0.95, 0] }}
                transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
            </g>
          )}

          {/* Central luminous detail */}
          <motion.path
            d={CORE_DIAMOND_PATH}
            fill={`url(#${uid}-core)`}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={
              isActivated
                ? { opacity: [0, 1, 0.8], scale: [0.4, 1.2, 1] }
                : { opacity: 0, scale: 0.4 }
            }
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: '60px 60px' }}
          />
        </motion.svg>
      </motion.div>
    </div>
  );
};

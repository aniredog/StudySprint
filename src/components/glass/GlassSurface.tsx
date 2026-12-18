import React, { useCallback, useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from 'framer-motion';

interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'panel' | 'floating' | 'subtle';
  accent?: 'neutral' | 'violet' | 'blue';
  interactiveHighlight?: boolean;
  enable3DTilt?: boolean;
  children: React.ReactNode;
}

const TILT_SPRING = { stiffness: 180, damping: 24, mass: 0.6 };

/**
 * Multi-layered frosted-glass surface with masked gradient border,
 * illuminated side edges, optional 3D tilt, and zero-rerender specular reflection.
 */
export const GlassSurface: React.FC<GlassSurfaceProps> = ({
  variant = 'panel',
  accent = 'neutral',
  interactiveHighlight = false,
  enable3DTilt = false,
  className = '',
  children,
  ...rest
}) => {
  const surfaceRef = useRef<HTMLDivElement | null>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawSpotX = useMotionValue(50);
  const rawSpotY = useMotionValue(20);
  const rawSpotOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, TILT_SPRING);
  const rotateY = useSpring(rawRotateY, TILT_SPRING);
  const spotX = useSpring(rawSpotX, TILT_SPRING);
  const spotY = useSpring(rawSpotY, TILT_SPRING);
  const spotOpacity = useSpring(rawSpotOpacity, { stiffness: 200, damping: 26 });

  const spotTint =
    accent === 'blue'
      ? 'rgba(119, 168, 255, 0.12)'
      : 'rgba(136, 120, 245, 0.12)';

  const spotBackground = useMotionTemplate`radial-gradient(380px circle at ${spotX}% ${spotY}%, rgba(244, 245, 252, 0.09), ${spotTint} 42%, transparent 74%)`;

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (
        (!interactiveHighlight && !enable3DTilt) ||
        event.pointerType === 'touch'
      ) {
        return;
      }

      const node = surfaceRef.current;
      if (!node) return;

      const rect = node.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      if (interactiveHighlight) {
        rawSpotX.set(px * 100);
        rawSpotY.set(py * 100);
        rawSpotOpacity.set(1);
      }

      if (enable3DTilt) {
        rawRotateY.set((px - 0.5) * 8);
        rawRotateX.set((0.5 - py) * 6);
      }
    },
    [
      interactiveHighlight,
      enable3DTilt,
      rawSpotX,
      rawSpotY,
      rawSpotOpacity,
      rawRotateX,
      rawRotateY,
    ]
  );

  const handlePointerLeave = useCallback(() => {
    rawSpotOpacity.set(0);
    rawRotateX.set(0);
    rawRotateY.set(0);
  }, [rawSpotOpacity, rawRotateX, rawRotateY]);

  const accentClass =
    accent === 'violet'
      ? 'glass-panel-violet'
      : accent === 'blue'
        ? 'glass-panel-blue'
        : '';

  const variantClasses =
    variant === 'floating'
      ? 'glass-floating rounded-full'
      : variant === 'subtle'
        ? 'glass-chip rounded-2xl'
        : `glass-panel ${accentClass} glass-sheen-hover rounded-3xl`;

  const edgeHighlightGradient =
    accent === 'violet'
      ? 'linear-gradient(180deg, rgba(244, 245, 252, 0.5) 0%, rgba(136, 120, 245, 0.85) 50%, rgba(136, 120, 245, 0.1) 100%)'
      : accent === 'blue'
        ? 'linear-gradient(180deg, rgba(244, 245, 252, 0.5) 0%, rgba(119, 168, 255, 0.85) 50%, rgba(119, 168, 255, 0.1) 100%)'
        : null;

  return (
    <motion.div
      ref={surfaceRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        enable3DTilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 920,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      className={`${variantClasses} overflow-hidden transition-shadow duration-300 ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {/* Subtle moving sheen reflection on hover */}
      {variant === 'panel' && <div aria-hidden="true" className="glass-sheen-sweep" />}

      {/* Illuminated side-edge light filament */}
      {variant === 'panel' && edgeHighlightGradient && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-4 bottom-4 w-[1.5px] opacity-75 transition-opacity duration-300 group-hover:opacity-100 ${
            accent === 'violet' ? 'left-0' : 'right-0'
          }`}
          style={{ background: edgeHighlightGradient }}
        />
      )}

      {/* Pointer-responsive specular refraction highlight */}
      {interactiveHighlight && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: spotOpacity,
            background: spotBackground,
          }}
        />
      )}

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};

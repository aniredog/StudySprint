import React, { useEffect, useRef } from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';

interface NebulaCanvasProps {
  smoothX: MotionValue<number>;
  smoothY: MotionValue<number>;
  reducedMotion: boolean;
  cloudMovement: boolean;
  intensity: number;
  isLightTheme: boolean;
}

interface CloudWisp {
  cornerX: number;
  cornerY: number;
  targetX: number;
  targetY: number;
  radiusX: number;
  radiusY: number;
  rotation: number;
  speed: number;
  phase: number;
  color: string;
  layer: 'mid' | 'fore';
}

const CLOUD_WISPS: CloudWisp[] = [
  // Top-left white & pale-violet cloud emerging inward
  { cornerX: 0.04, cornerY: 0.08, targetX: 0.34, targetY: 0.34, radiusX: 0.32, radiusY: 0.16, rotation: 0.42, speed: 0.00018, phase: 0.2, color: 'rgba(244, 245, 252, 0.16)', layer: 'fore' },
  { cornerX: 0.10, cornerY: 0.14, targetX: 0.40, targetY: 0.38, radiusX: 0.28, radiusY: 0.14, rotation: 0.55, speed: 0.00014, phase: 1.4, color: 'rgba(196, 184, 255, 0.16)', layer: 'mid' },
  // Top-right white & icy-blue cloud emerging inward
  { cornerX: 0.96, cornerY: 0.10, targetX: 0.66, targetY: 0.35, radiusX: 0.34, radiusY: 0.16, rotation: -0.45, speed: 0.00016, phase: 2.3, color: 'rgba(244, 245, 252, 0.15)', layer: 'fore' },
  { cornerX: 0.90, cornerY: 0.16, targetX: 0.60, targetY: 0.40, radiusX: 0.28, radiusY: 0.15, rotation: -0.35, speed: 0.00013, phase: 3.7, color: 'rgba(119, 168, 255, 0.16)', layer: 'mid' },
  // Bottom-left violet-white nebula plume
  { cornerX: 0.06, cornerY: 0.92, targetX: 0.36, targetY: 0.64, radiusX: 0.33, radiusY: 0.17, rotation: -0.38, speed: 0.00015, phase: 4.1, color: 'rgba(136, 120, 245, 0.18)', layer: 'mid' },
  { cornerX: 0.12, cornerY: 0.86, targetX: 0.42, targetY: 0.60, radiusX: 0.22, radiusY: 0.11, rotation: -0.25, speed: 0.00021, phase: 5.0, color: 'rgba(244, 245, 252, 0.11)', layer: 'fore' },
  // Bottom-right electric-blue & white nebula plume
  { cornerX: 0.94, cornerY: 0.90, targetX: 0.64, targetY: 0.62, radiusX: 0.32, radiusY: 0.16, rotation: 0.40, speed: 0.00017, phase: 1.9, color: 'rgba(119, 168, 255, 0.17)', layer: 'mid' },
  { cornerX: 0.88, cornerY: 0.84, targetX: 0.58, targetY: 0.58, radiusX: 0.24, radiusY: 0.12, rotation: 0.30, speed: 0.00020, phase: 2.8, color: 'rgba(244, 245, 252, 0.11)', layer: 'fore' },
];

/**
 * Procedural HTML5 Canvas renderer for organic white & pale-violet nebula clouds
 * emerging from the four corners and drifting inward toward the center.
 */
export const NebulaCanvas: React.FC<NebulaCanvasProps> = ({
  smoothX,
  smoothY,
  reducedMotion,
  cloudMovement,
  intensity,
  isLightTheme,
}) => {
  const midCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const foreCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const midX = useTransform(smoothX, [-1, 1], [18, -18]);
  const midY = useTransform(smoothY, [-1, 1], [14, -14]);
  const foreX = useTransform(smoothX, [-1, 1], [36, -36]);
  const foreY = useTransform(smoothY, [-1, 1], [26, -26]);

  useEffect(() => {
    const midCanvas = midCanvasRef.current;
    const foreCanvas = foreCanvasRef.current;
    if (!midCanvas || !foreCanvas) return;

    const midCtx = midCanvas.getContext('2d');
    const foreCtx = foreCanvas.getContext('2d');
    if (!midCtx || !foreCtx) return;

    let rafId: number | null = null;
    let width = 0;
    let height = 0;

    const resize = () => {
      // Render at half resolution for silky-smooth volumetric blur and low GPU load
      const scale = 0.5;
      width = Math.max(320, Math.floor(window.innerWidth * scale));
      height = Math.max(240, Math.floor(window.innerHeight * scale));
      midCanvas.width = width;
      midCanvas.height = height;
      foreCanvas.width = width;
      foreCanvas.height = height;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const drawLayer = (
      ctx: CanvasRenderingContext2D,
      layer: 'mid' | 'fore',
      timeMs: number
    ) => {
      ctx.clearRect(0, 0, width, height);
      if (isLightTheme) return;

      ctx.globalCompositeOperation = 'screen';

      for (const wisp of CLOUD_WISPS) {
        if (wisp.layer !== layer) continue;

        const t =
          reducedMotion || !cloudMovement
            ? 0.45
            : (Math.sin(timeMs * wisp.speed + wisp.phase) + 1) * 0.5;

        const cx = (wisp.cornerX + (wisp.targetX - wisp.cornerX) * t) * width;
        const cy = (wisp.cornerY + (wisp.targetY - wisp.cornerY) * t) * height;
        const rx = wisp.radiusX * width;
        const ry = wisp.radiusY * height;

        // Draw 3 overlapping irregular lobes per cloud wisp for organic volumetric edges
        for (let lobe = 0; lobe < 3; lobe++) {
          const lobeAngle = wisp.rotation + lobe * 0.35 + (reducedMotion ? 0 : Math.sin(timeMs * 0.0002 + lobe) * 0.08);
          const ox = (lobe - 1) * rx * 0.24;
          const oy = (lobe === 1 ? -1 : 1) * ry * 0.18;

          ctx.save();
          ctx.translate(cx + ox, cy + oy);
          ctx.rotate(lobeAngle);
          ctx.scale(1, ry / rx);

          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
          grad.addColorStop(0, wisp.color);
          grad.addColorStop(0.55, wisp.color.replace(/[\d.]+\)$/, '0.06)'));
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    const renderFrame = (timeMs: number) => {
      drawLayer(midCtx, 'mid', timeMs);
      drawLayer(foreCtx, 'fore', timeMs);

      if (!reducedMotion && cloudMovement) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(performance.now());

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, cloudMovement, isLightTheme]);

  if (isLightTheme) return null;

  return (
    <>
      <motion.canvas
        ref={midCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-10 h-[calc(100%+5rem)] w-[calc(100%+5rem)]"
        style={{
          opacity: intensity,
          filter: 'blur(26px)',
          x: reducedMotion ? 0 : midX,
          y: reducedMotion ? 0 : midY,
        }}
      />
      <motion.canvas
        ref={foreCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-12 h-[calc(100%+6rem)] w-[calc(100%+6rem)]"
        style={{
          opacity: intensity * 0.95,
          filter: 'blur(18px)',
          x: reducedMotion ? 0 : foreX,
          y: reducedMotion ? 0 : foreY,
        }}
      />
    </>
  );
};

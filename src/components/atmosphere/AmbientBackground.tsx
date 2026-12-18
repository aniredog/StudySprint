import React from 'react';
import { motion, useTransform } from 'framer-motion';
import { LightField } from './LightField';
import { StarField } from './StarField';
import { SpatialRibbons } from './SpatialRibbons';
import { NebulaCanvas } from './NebulaCanvas';
import { useSpatialParallax } from '../../hooks/useSpatialParallax';
import type { EffectsSettings, ThemePreset } from '../../types/study';

interface AmbientBackgroundProps {
  intensity?: 'subtle' | 'normal' | 'expanded';
  sweepKey?: string | number;
  reducedMotion?: boolean;
  theme?: ThemePreset;
  effects?: EffectsSettings;
}

/**
 * Multi-Layer 3D Space Environment:
 * 0. Theme-aware deep space base (Midnight Space / Purple Nebula / Minimal Dark / Light)
 * 1. Distant starfield (very slow parallax)
 * 2. Mid-distance translucent glass ribbons & orbital trails
 * 3. Procedural Canvas white & pale-violet nebula clouds drifting inward from corners
 * 4. Corner rim lighting & transition light sweep
 * 5. Restrained depth vignette
 */
export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({
  intensity = 'normal',
  sweepKey,
  reducedMotion = false,
  theme = 'midnight-space',
  effects,
}) => {
  const parallaxFactor = effects?.parallaxIntensity ?? 1;
  const bgIntensity = effects?.bgIntensity ?? 0.85;
  const cloudMovement = effects?.cloudMovement ?? true;
  const isMinimalDark = theme === 'minimal-dark';
  const isLight = theme === 'light';

  const { smoothX, smoothY } = useSpatialParallax(!reducedMotion, parallaxFactor);
  const bgX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const bgY = useTransform(smoothY, [-1, 1], [-14, 14]);

  const baseBgGradient = isLight
    ? 'radial-gradient(125% 95% at 50% 6%, #F6F7FD 0%, #EBEEFA 48%, #DFE5F5 100%)'
    : theme === 'purple-nebula'
      ? 'radial-gradient(125% 95% at 50% 6%, #1D123D 0%, #0E0822 44%, #05030D 90%)'
      : isMinimalDark
        ? 'radial-gradient(125% 95% at 50% 6%, #141720 0%, #0C0E14 48%, #07080C 90%)'
        : 'radial-gradient(125% 95% at 50% 6%, #111834 0%, #090C18 40%, #04050B 88%)';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: 'var(--bg-main)' }}
      aria-hidden="true"
    >
      {/* Layer 0: Deep space base */}
      <div className="absolute inset-0" style={{ background: baseBgGradient }} />

      {!isMinimalDark && !isLight && (
        <>
          {/* Layer 0.5: Deep space white/violet nebula cloud backdrop with 3D parallax */}
          <motion.div
            className="absolute -inset-6 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: "url('/brand/nebula-bg.jpg')",
              opacity: Math.min(0.88, Math.max(0.35, bgIntensity * 0.85)),
              x: reducedMotion ? 0 : bgX,
              y: reducedMotion ? 0 : bgY,
              scale: 1.06,
            }}
          />

          {/* Layer 1: Distant stars (slowest parallax) */}
          <StarField
            smoothX={smoothX}
            smoothY={smoothY}
            reducedMotion={reducedMotion}
          />

          {/* Layer 2: Mid-distance flowing translucent glass ribbons */}
          <SpatialRibbons
            smoothX={smoothX}
            smoothY={smoothY}
            reducedMotion={reducedMotion}
          />

          {/* Layer 3: Procedural organic white & pale-violet nebula clouds */}
          <NebulaCanvas
            smoothX={smoothX}
            smoothY={smoothY}
            reducedMotion={reducedMotion}
            cloudMovement={cloudMovement}
            intensity={bgIntensity}
            isLightTheme={isLight}
          />

          {/* Layer 4: Corner illumination & transition sweep */}
          <LightField
            intensity={intensity}
            sweepKey={sweepKey}
            reducedMotion={reducedMotion}
            smoothX={smoothX}
            smoothY={smoothY}
          />

          {/* Layer 5: Restrained cinematic depth vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(90% 86% at 50% 48%, transparent 45%, rgba(2, 3, 7, 0.78) 100%)',
            }}
          />
        </>
      )}
    </div>
  );
};

import React from 'react';
import { LightField } from './LightField';
import { StarField } from './StarField';
import { SpatialRibbons } from './SpatialRibbons';
import { useSpatialParallax } from '../../hooks/useSpatialParallax';

interface AmbientBackgroundProps {
  intensity?: 'subtle' | 'normal' | 'expanded';
  sweepKey?: string | number;
  reducedMotion?: boolean;
}

/**
 * Immersive 3D Space Background System (White Cosmic Clouds + Purple + Deep Black):
 * 0. Deep black & midnight-space base (#04050B -> #080A12 -> #0F152B)
 * 1. Distant starfield & micro-particles (subtle parallax)
 * 2. Flowing translucent glass ribbons & orbital rings (perspective parallax)
 * 3. Luminous white space clouds, purple & icy-blue corner lighting (pointer-reactive)
 * 4. Restrained cinematic depth vignette
 */
export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({
  intensity = 'normal',
  sweepKey,
  reducedMotion = false,
}) => {
  const { smoothX, smoothY } = useSpatialParallax(!reducedMotion);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#04050B]"
      aria-hidden="true"
    >
      {/* Layer 0: Deep black & midnight space base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(125% 95% at 50% 6%, #111834 0%, #090C18 40%, #04050B 88%)',
        }}
      />

      {/* Layer 1: Distant stars & subtle glowing particles */}
      <StarField
        smoothX={smoothX}
        smoothY={smoothY}
        reducedMotion={reducedMotion}
      />

      {/* Layer 2: Mid-distance flowing translucent glass ribbons & orbital trails */}
      <SpatialRibbons
        smoothX={smoothX}
        smoothY={smoothY}
        reducedMotion={reducedMotion}
      />

      {/* Layer 3: White cosmic space clouds + purple/blue corner illumination */}
      <LightField
        intensity={intensity}
        sweepKey={sweepKey}
        reducedMotion={reducedMotion}
        smoothX={smoothX}
        smoothY={smoothY}
      />

      {/* Layer 4: Restrained cinematic depth vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 86% at 50% 48%, transparent 45%, rgba(2, 3, 7, 0.78) 100%)',
        }}
      />
    </div>
  );
};

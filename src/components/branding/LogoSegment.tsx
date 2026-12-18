import React from 'react';
import { motion } from 'framer-motion';

export type SegmentId = 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';

export interface LogoSegmentProps {
  id: SegmentId;
  d: string;
  gradientId: string;
  highlightDelay?: number;
  activated?: boolean;
  className?: string;
}

/**
 * Individual geometric segment of the StudySprint emblem.
 * Designed so each quadrant can be animated independently during assembly.
 */
export const LogoSegment: React.FC<LogoSegmentProps> = ({
  id,
  d,
  gradientId,
  highlightDelay = 0,
  activated = false,
  className = '',
}) => {
  return (
    <g data-segment={id} className={className}>
      <path
        d={d}
        fill={`url(#${gradientId})`}
        stroke="rgba(244, 245, 252, 0.28)"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {activated && (
        <motion.path
          d={d}
          fill="none"
          stroke="rgba(244, 245, 252, 0.72)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.85, 0.2] }}
          transition={{
            duration: 0.75,
            delay: highlightDelay,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      )}
    </g>
  );
};

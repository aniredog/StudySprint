import React from 'react';
import { motion } from 'framer-motion';

interface CinematicTransitionProps {
  isTransitioning: boolean;
  children: React.ReactNode;
}

export const CinematicTransition: React.FC<CinematicTransitionProps> = ({
  isTransitioning,
  children,
}) => {
  return (
    <motion.div
      className="relative flex flex-col items-center justify-center"
      initial={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      animate={
        isTransitioning
          ? { opacity: 0, scale: 0.94, y: -10, filter: 'blur(8px)' }
          : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }
      }
      transition={{ duration: 0.88, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface GlassButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'blue' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  disabled,
  ...rest
}) => {
  const variantClass =
    variant === 'primary'
      ? 'glass-button-primary text-[#F4F5FC] font-semibold'
      : variant === 'blue'
        ? 'glass-button-blue text-[#F4F5FC] font-semibold'
        : variant === 'secondary'
          ? 'glass-button-secondary text-[#F4F5FC] font-medium'
          : 'bg-transparent text-[#A6AEC0] hover:text-[#F4F5FC] hover:bg-white/5 border border-transparent font-medium';

  const sizeClass =
    size === 'sm'
      ? 'px-3.5 py-2 text-xs rounded-full'
      : size === 'lg'
        ? 'px-6 py-3.5 text-sm sm:text-base rounded-2xl'
        : 'px-5 py-2.5 text-sm rounded-xl';

  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.015 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8878F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080A12] disabled:opacity-45 disabled:pointer-events-none cursor-pointer ${variantClass} ${sizeClass} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
};

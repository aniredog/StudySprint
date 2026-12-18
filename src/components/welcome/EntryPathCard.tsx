import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, LucideIcon } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';

interface EntryPathCardProps {
  accent: 'violet' | 'blue';
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  buttonLabel: string;
  badge?: string | null;
  reducedMotion?: boolean;
  onSelect: () => void;
}

/**
 * Selectable frosted-glass entry path card with distinct violet or icy-blue
 * hover illumination, gentle upward lift, and keyboard/touch accessibility.
 */
export const EntryPathCard: React.FC<EntryPathCardProps> = ({
  accent,
  icon: Icon,
  eyebrow,
  title,
  description,
  buttonLabel,
  badge,
  reducedMotion = false,
  onSelect,
}) => {
  const isViolet = accent === 'violet';

  const glowRadial = isViolet
    ? 'radial-gradient(68% 60% at 50% 22%, rgba(136, 120, 245, 0.24), transparent 76%)'
    : 'radial-gradient(68% 60% at 50% 22%, rgba(119, 168, 255, 0.24), transparent 76%)';

  const iconContainerClass = isViolet
    ? 'border-[#8878F5]/35 bg-[#8878F5]/14 text-[#B4A9FF]'
    : 'border-[#77A8FF]/35 bg-[#77A8FF]/14 text-[#9FC4FF]';

  const badgeClass = isViolet
    ? 'border-[#8878F5]/30 bg-[#8878F5]/10 text-[#B4A9FF]'
    : 'border-[#77A8FF]/30 bg-[#77A8FF]/10 text-[#9FC4FF]';

  return (
    <motion.div
      className="group relative flex h-full flex-col"
      whileHover={reducedMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Accent atmospheric halo behind card on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[32px] opacity-35 blur-2xl transition-opacity duration-300 group-hover:opacity-90 group-focus-within:opacity-90"
        style={{ background: glowRadial }}
      />

      <GlassSurface
        variant="panel"
        accent={accent}
        interactiveHighlight={!reducedMotion}
        enable3DTilt={!reducedMotion}
        className="flex h-full flex-col justify-between p-6 sm:p-8"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-2xl border transition-transform duration-300 group-hover:scale-105 ${iconContainerClass}`}
            >
              <Icon className="h-5 w-5" />
            </div>

            {badge && (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${badgeClass}`}
              >
                {badge}
              </span>
            )}
          </div>

          <div className="space-y-2 pt-1">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#A6AEC0]/80">
              {eyebrow}
            </p>
            <h2 className="font-display text-xl font-semibold tracking-tight text-[#F4F5FC] sm:text-[22px]">
              {title}
            </h2>
            <p className="text-sm leading-relaxed text-[#A6AEC0]">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-7">
          <GlassButton
            variant={isViolet ? 'primary' : 'blue'}
            size="lg"
            onClick={onSelect}
            className="w-full"
          >
            <span>{buttonLabel}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </GlassButton>
        </div>
      </GlassSurface>
    </motion.div>
  );
};

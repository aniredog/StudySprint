import React from 'react';
import { BellRing, CheckCircle2, Sparkles, Target } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import type { StudyAlert } from '../../types/study';

interface SmartAlertsProps {
  alerts: StudyAlert[];
}

export const SmartAlerts: React.FC<SmartAlertsProps> = ({ alerts }) => {
  if (alerts.length === 0) return null;

  return (
    <section aria-label="Smart study alerts" className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {alerts.map((alert) => {
        const isWarning = alert.severity === 'warning';
        const isSuccess = alert.severity === 'success';
        const isGoal = alert.type === 'weekly-goal';

        const iconWrap = isWarning
          ? 'border-amber-400/40 bg-gradient-to-br from-amber-400/25 to-orange-500/10 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
          : isSuccess
            ? 'border-emerald-400/40 bg-gradient-to-br from-emerald-400/25 to-teal-500/10 text-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.2)]'
            : 'border-[#8878F5]/45 bg-gradient-to-br from-[#8878F5]/25 to-[#77A8FF]/15 text-[#C5D8FF] shadow-[0_0_16px_rgba(136,120,245,0.25)]';

        const Icon = isWarning
          ? BellRing
          : isSuccess
            ? CheckCircle2
            : isGoal
              ? Target
              : Sparkles;

        return (
          <GlassSurface
            key={alert.id}
            variant="subtle"
            className="flex items-start gap-3.5 p-4"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${iconWrap}`}
            >
              <Icon className="h-[18px] w-[18px]" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#A6AEC0]">
                {alert.title}
              </p>
              <p className="mt-1 text-sm leading-snug text-[#F4F5FC]">
                {alert.message}
              </p>
            </div>
          </GlassSurface>
        );
      })}
    </section>
  );
};

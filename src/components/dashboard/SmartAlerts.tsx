import React from 'react';
import { Bell, CheckCircle2, Info } from 'lucide-react';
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

        const iconWrap = isWarning
          ? 'border-amber-400/35 bg-amber-400/12 text-amber-300'
          : isSuccess
            ? 'border-emerald-400/35 bg-emerald-400/12 text-emerald-300'
            : 'border-[#77A8FF]/35 bg-[#77A8FF]/12 text-[#9FC4FF]';

        const Icon = isWarning
          ? Bell
          : isSuccess
            ? CheckCircle2
            : Info;

        return (
          <GlassSurface
            key={alert.id}
            variant="subtle"
            className="flex items-start gap-3.5 p-4"
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconWrap}`}
            >
              <Icon className="h-4 w-4" />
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

import React, { useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutDashboard,
  LogOut,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import { StudySprintLogo } from '../branding/StudySprintLogo';
import { GlassSurface } from '../glass/GlassSurface';

export type DashboardSection = 'overview' | 'analytics' | 'sessions' | 'goals';

interface GlassSidebarProps {
  activeSection: DashboardSection;
  onSelectSection: (section: DashboardSection) => void;
  onOpenPreferences: () => void;
  onBackToEntry: () => void;
}

/**
 * CodeXr Glassy Sidebar v20-inspired collapsible navigation rail on desktop
 * and compact frosted-glass navigation tabs on mobile/tablet.
 */
export const GlassSidebar: React.FC<GlassSidebarProps> = ({
  activeSection,
  onSelectSection,
  onOpenPreferences,
  onBackToEntry,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const navItems: Array<{
    id: DashboardSection;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'sessions', label: 'Sessions', icon: History },
    { id: 'goals', label: 'Goals & Insights', icon: Target },
  ];

  return (
    <>
      {/* Desktop collapsible glass rail */}
      <aside
        aria-label="Primary navigation"
        className={`hidden shrink-0 lg:block transition-[width] duration-300 ${
          collapsed ? 'w-[78px]' : 'w-[228px]'
        }`}
      >
        <div className="sticky top-6">
          <GlassSurface variant="panel" className="flex flex-col justify-between p-3.5">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-white/10 px-1.5 pb-4">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <StudySprintLogo size={28} activated />
                  {!collapsed && (
                    <span className="truncate font-display text-sm font-semibold text-[#F4F5FC]">
                      Study<span className="text-[#8878F5]">Sprint</span>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setCollapsed((prev) => !prev)}
                  aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#A6AEC0] hover:bg-white/10 hover:text-[#F4F5FC]"
                >
                  {collapsed ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <ChevronLeft className="h-4 w-4" />
                  )}
                </button>
              </div>

              <nav className="mt-4 space-y-1.5" aria-label="Dashboard sections">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectSection(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? 'glass-chip-active text-[#F4F5FC]'
                          : 'text-[#A6AEC0] hover:bg-white/[0.06] hover:text-[#F4F5FC]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#77A8FF]" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-6 space-y-1.5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={onOpenPreferences}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#A6AEC0] transition-colors hover:bg-white/[0.06] hover:text-[#F4F5FC]"
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Preferences</span>}
              </button>
              <button
                type="button"
                onClick={onBackToEntry}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#A6AEC0] transition-colors hover:bg-white/[0.06] hover:text-[#F4F5FC]"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Entry Screen</span>}
              </button>
            </div>
          </GlassSurface>
        </div>
      </aside>

      {/* Mobile / Tablet compact glass tab strip */}
      <nav
        aria-label="Mobile dashboard navigation"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                active
                  ? 'glass-chip-active text-[#F4F5FC]'
                  : 'glass-chip text-[#A6AEC0]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0 text-[#77A8FF]" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};

import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  History,
  Layers,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Settings,
  Shield,
  SlidersHorizontal,
  Target,
  Timer,
  X,
  Youtube,
} from 'lucide-react';
import { StudySprintLogo } from '../branding/StudySprintLogo';
import { GlassSurface } from '../glass/GlassSurface';
import { AvatarGraphic } from '../onboarding/AvatarPicker';

export type DashboardSection =
  | 'overview'
  | 'timer'
  | 'planner'
  | 'subjects'
  | 'analytics'
  | 'sessions'
  | 'goals'
  | 'resources'
  | 'shield'
  | 'youtube-study'
  | 'settings';

interface GlassSidebarProps {
  activeSection: DashboardSection;
  displayName?: string;
  avatarId?: string;
  customAvatarDataUrl?: string;
  logoVariant?: 'dark' | 'light';
  onSelectSection: (section: DashboardSection) => void;
  onOpenPreferences: () => void;
  onBackToEntry: () => void;
}

export const GlassSidebar: React.FC<GlassSidebarProps> = ({
  activeSection,
  displayName,
  avatarId = 'prism-violet',
  customAvatarDataUrl,
  logoVariant = 'dark',
  onSelectSection,
  onOpenPreferences,
  onBackToEntry,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const navItems: Array<{
    id: DashboardSection;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'timer', label: 'Focus Timer', icon: Timer },
    { id: 'planner', label: 'Tasks & Calendar', icon: CalendarDays },
    { id: 'subjects', label: 'Subjects', icon: Layers },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'sessions', label: 'Sessions', icon: History },
    { id: 'goals', label: 'Goals & Insights', icon: Target },
    { id: 'resources', label: 'Resources', icon: BookOpen },
    { id: 'shield', label: 'Focus Shield', icon: Shield },
    { id: 'youtube-study', label: 'YouTube Study', icon: Youtube },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      <aside
        aria-label="Primary navigation"
        className={`hidden shrink-0 lg:block transition-[width] duration-300 ${
          collapsed ? 'w-[78px]' : 'w-[228px]'
        }`}
      >
        <div className="sticky top-6">
          <GlassSurface variant="panel" className="flex flex-col justify-between p-3.5">
            <div>
              <div
                className={`flex items-center border-b border-white/10 pb-4 ${
                  collapsed ? 'justify-center px-0' : 'justify-between gap-2 px-1.5'
                }`}
              >
                {!collapsed && (
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <StudySprintLogo size={28} activated variant={logoVariant} />
                    <span className="truncate font-display text-sm font-semibold text-[#F4F5FC]">
                      Study<span className="text-[#8878F5]">Sprint</span>
                    </span>
                  </div>
                )}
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

            <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
              <div className="flex items-center gap-2.5 px-2 pb-1">
                <AvatarGraphic
                  avatarId={avatarId}
                  customAvatarDataUrl={customAvatarDataUrl}
                  size={30}
                />
                {!collapsed && (
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#F4F5FC]">
                      {displayName?.trim() || 'Student'}
                    </p>
                    <p className="font-mono text-[10px] text-[#A6AEC0]">Local Profile</p>
                  </div>
                )}
              </div>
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

      <nav
        aria-label="Mobile dashboard navigation"
        className="fixed bottom-3 left-3 right-3 z-50 rounded-2xl border border-white/18 bg-[#0A0E1C]/88 p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl lg:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {[
            { id: 'overview' as DashboardSection, label: 'Home', icon: LayoutDashboard },
            { id: 'timer' as DashboardSection, label: 'Timer', icon: Timer },
            { id: 'planner' as DashboardSection, label: 'Tasks', icon: CalendarDays },
            { id: 'sessions' as DashboardSection, label: 'Sessions', icon: History },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  onSelectSection(item.id);
                }}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-b from-[#8878F5]/30 to-[#77A8FF]/18 text-[#F4F5FC] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : 'text-[#A6AEC0] hover:text-[#F4F5FC]'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-[#9FC4FF]' : ''}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMoreOpen((prev) => !prev)}
            aria-expanded={mobileMoreOpen}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-medium transition-all ${
              mobileMoreOpen ||
              ['subjects', 'analytics', 'goals', 'resources', 'shield', 'youtube-study', 'settings'].includes(activeSection)
                ? 'bg-gradient-to-b from-[#8878F5]/30 to-[#77A8FF]/18 text-[#F4F5FC]'
                : 'text-[#A6AEC0] hover:text-[#F4F5FC]'
            }`}
          >
            {mobileMoreOpen ? <X className="h-4 w-4" /> : <MoreHorizontal className="h-4 w-4" />}
            <span>More</span>
          </button>
        </div>

        {mobileMoreOpen && (
          <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-2">
            {[
              { id: 'subjects' as DashboardSection, label: 'Subjects', icon: Layers },
              { id: 'analytics' as DashboardSection, label: 'Analytics', icon: BarChart3 },
              { id: 'goals' as DashboardSection, label: 'Goals & Insights', icon: Target },
              { id: 'resources' as DashboardSection, label: 'Resources', icon: BookOpen },
              { id: 'shield' as DashboardSection, label: 'Focus Shield', icon: Shield },
              { id: 'youtube-study' as DashboardSection, label: 'YouTube Study', icon: Youtube },
              { id: 'settings' as DashboardSection, label: 'Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    onSelectSection(item.id);
                  }}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium ${
                    active ? 'glass-chip-active text-[#F4F5FC]' : 'glass-chip text-[#C6CCE0]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-[#77A8FF]" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMoreOpen(false);
                onOpenPreferences();
              }}
              className="glass-chip flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-[#C6CCE0]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#8878F5]" />
              <span>Preferences</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMoreOpen(false);
                onBackToEntry();
              }}
              className="glass-chip flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium text-[#C6CCE0]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#A6AEC0]" />
              <span>Entry Screen</span>
            </button>
          </div>
        )}
      </nav>
    </>
  );
};

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Globe,
  Info,
  Plus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import { GlassSwitch } from '../glass/GlassSwitch';
import { GlassNumberInput } from '../glass/GlassNumberInput';
import { ExtensionHealthCard } from './ExtensionHealthCard';
import {
  createUniqueId,
  loadDistractionEvents,
  loadShieldPolicy,
  persistShieldPolicy,
} from '../../services/storage';
import {
  evaluateUrlAgainstPolicy,
  getShieldEffectivenessReport,
  normalizeDomain,
} from '../../services/shieldEngine';
import type { ShieldCategoryId, ShieldPolicy } from '../../types/study';

interface FocusShieldViewProps {
  reducedMotion: boolean;
  onNotify: (msg: string) => void;
}

const CATEGORIES: Array<{ id: ShieldCategoryId; label: string }> = [
  { id: 'social', label: 'Social Media' },
  { id: 'short-video', label: 'Short-Form Video' },
  { id: 'gaming', label: 'Gaming & Streams' },
  { id: 'news', label: 'News & Feeds' },
];

export const FocusShieldView: React.FC<FocusShieldViewProps> = ({
  reducedMotion,
  onNotify,
}) => {
  const [policy, setPolicy] = useState<ShieldPolicy>(() => loadShieldPolicy());
  const [distractions] = useState(() => loadDistractionEvents());

  const [newBlocked, setNewBlocked] = useState('');
  const [newAllowed, setNewAllowed] = useState('');
  const [newAppName, setNewAppName] = useState('');
  const [newAppLimit, setNewAppLimit] = useState(30);
  const [testUrl, setTestUrl] = useState('https://instagram.com/reels');

  const report = useMemo(
    () => getShieldEffectivenessReport(distractions),
    [distractions]
  );

  const updatePolicy = (next: ShieldPolicy) => {
    setPolicy(next);
    persistShieldPolicy(next);
  };

  const addBlockedDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const dom = normalizeDomain(newBlocked);
    if (!dom || policy.blockedDomains.includes(dom)) return;
    updatePolicy({ ...policy, blockedDomains: [dom, ...policy.blockedDomains] });
    setNewBlocked('');
    onNotify(`Added ${dom} to blocklist.`);
  };

  const addAllowedDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const dom = normalizeDomain(newAllowed);
    if (!dom || policy.allowlistedDomains.includes(dom)) return;
    updatePolicy({
      ...policy,
      allowlistedDomains: [dom, ...policy.allowlistedDomains],
    });
    setNewAllowed('');
    onNotify(`Added ${dom} to allowlist.`);
  };

  const toggleCategory = (cat: ShieldCategoryId) => {
    const exists = policy.blockedCategories.includes(cat);
    updatePolicy({
      ...policy,
      blockedCategories: exists
        ? policy.blockedCategories.filter((c) => c !== cat)
        : [...policy.blockedCategories, cat],
    });
  };

  const addAppLimit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newAppName.trim();
    if (!clean) return;
    updatePolicy({
      ...policy,
      appLimits: [
        ...policy.appLimits,
        {
          id: createUniqueId('app'),
          appName: clean,
          dailyLimitMinutes: Math.max(5, Math.min(240, newAppLimit)),
          blockDuringFocus: true,
        },
      ],
    });
    setNewAppName('');
    onNotify(`Added app limit policy for ${clean}.`);
  };

  const testResult = useMemo(
    () => evaluateUrlAgainstPolicy(testUrl, policy, { isFocusActive: true }),
    [testUrl, policy]
  );

  return (
    <div className="space-y-6">
      <ExtensionHealthCard
        policy={policy}
        reducedMotion={reducedMotion}
        onNotify={onNotify}
      />

      {/* Scope & Effectiveness Header */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassSurface
          variant="panel"
          accent="violet"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
                Focus Shield Policy Engine
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#F4F5FC]">
                Website, Short-Form &amp; App Controls
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#77A8FF]/30 bg-[#77A8FF]/12 px-3 py-1 text-[11px] font-medium text-[#9FC4FF]">
              <Shield className="h-3.5 w-3.5" />
              In-App Guard Active
            </span>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-white/10 bg-[#080A12]/45 p-3 text-xs text-[#A6AEC0]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#77A8FF]" />
            <p>
              StudySprint enforces these rules on in-app links immediately. Cross-tab
              browser blocking requires the companion MV3 Browser Extension, and OS-level
              app limits require a native OS companion.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080A12]/40 px-3 py-2.5 text-xs">
              <span className="text-[#F4F5FC]">Shield on Focus</span>
              <GlassSwitch
                checked={policy.enabledDuringFocus}
                ariaLabel="Enable Shield during Focus"
                onChange={(v) => updatePolicy({ ...policy, enabledDuringFocus: v })}
              />
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080A12]/40 px-3 py-2.5 text-xs">
              <span className="text-[#F4F5FC]">Study-Only Mode</span>
              <GlassSwitch
                checked={policy.studyOnlyMode}
                ariaLabel="Enable Study-Only Mode"
                onChange={(v) => updatePolicy({ ...policy, studyOnlyMode: v })}
              />
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080A12]/40 px-3 py-2.5 text-xs">
              <span className="text-[#F4F5FC]">Strict Policy Lock</span>
              <GlassSwitch
                checked={policy.strictMode}
                ariaLabel="Enable Strict Policy Lock"
                onChange={(v) => updatePolicy({ ...policy, strictMode: v })}
              />
            </div>
          </div>
        </GlassSurface>

        {/* Shield Effectiveness Report */}
        <GlassSurface
          variant="panel"
          accent="blue"
          interactiveHighlight={!reducedMotion}
          className="p-5 sm:p-6 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
                Shield Effectiveness Report
              </p>
              <h3 className="mt-1 font-display text-base font-semibold text-[#F4F5FC]">
                Distractions Prevented
              </h3>
            </div>
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3">
              <p className="text-[10px] uppercase text-[#A6AEC0]">Blocked</p>
              <p className="mt-1 font-mono text-base font-semibold text-[#F4F5FC]">
                {report.totalBlocks}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3">
              <p className="text-[10px] uppercase text-[#A6AEC0]">Guard Saves</p>
              <p className="mt-1 font-mono text-base font-semibold text-[#77A8FF]">
                {report.guardSaves}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3">
              <p className="text-[10px] uppercase text-[#A6AEC0]">Est. Saved</p>
              <p className="mt-1 font-mono text-base font-semibold text-emerald-300">
                {report.estimatedMinutesSaved}m
              </p>
            </div>
          </div>

          <div className="mt-3 space-y-1.5 text-xs">
            <span className="text-[11px] text-[#A6AEC0]">Interactive Rule Tester</span>
            <input
              type="text"
              value={testUrl}
              onChange={(e) => setTestUrl(e.target.value)}
              placeholder="Test any URL (e.g. https://reddit.com)..."
              className="glass-input w-full rounded-xl px-3 py-1.5 text-xs text-[#F4F5FC]"
            />
            <div className="flex items-center gap-2 pt-0.5 text-[11px]">
              {testResult.allowed ? (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Allowed
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <ShieldAlert className="h-3.5 w-3.5" /> {testResult.reason}
                </span>
              )}
            </div>
          </div>
        </GlassSurface>
      </div>

      {/* Website Blocklist, Allowlist & Short-Form Toggles */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GlassSurface variant="panel" accent="violet" className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#9E92FA]" />
            <h3 className="font-display text-base font-semibold text-[#F4F5FC]">
              Website Blocklist &amp; Categories
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = policy.blockedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium ${
                    active
                      ? 'glass-chip-active text-[#F4F5FC]'
                      : 'glass-chip text-[#A6AEC0]'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {cat.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={addBlockedDomain} className="flex gap-2">
            <input
              type="text"
              value={newBlocked}
              onChange={(e) => setNewBlocked(e.target.value)}
              placeholder="Block domain (e.g. twitch.tv)..."
              className="glass-input flex-1 rounded-xl px-3 py-2 text-xs text-[#F4F5FC]"
            />
            <GlassButton type="submit" variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" />
              <span>Block</span>
            </GlassButton>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {policy.blockedDomains.map((dom) => (
              <span
                key={dom}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-200"
              >
                {dom}
                <button
                  type="button"
                  onClick={() =>
                    updatePolicy({
                      ...policy,
                      blockedDomains: policy.blockedDomains.filter((d) => d !== dom),
                    })
                  }
                  aria-label={`Remove ${dom} from blocklist`}
                  className="hover:text-white"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="space-y-2 border-t border-white/10 pt-3">
            <span className="text-xs font-medium text-[#F4F5FC]">
              Short-Form Feed Filters
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(
                [
                  { key: 'youtubeShorts', label: 'YouTube Shorts' },
                  { key: 'instagramReels', label: 'Instagram Reels' },
                  { key: 'snapchatSpotlight', label: 'Snapchat Spotlight' },
                  { key: 'facebookReels', label: 'Facebook Reels' },
                ] as const
              ).map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080A12]/40 px-3 py-2"
                >
                  <span className="text-[#D2D7E8]">{item.label}</span>
                  <GlassSwitch
                    checked={policy.shortFormBlocks[item.key]}
                    ariaLabel={`Block ${item.label}`}
                    onChange={(v) =>
                      updatePolicy({
                        ...policy,
                        shortFormBlocks: {
                          ...policy.shortFormBlocks,
                          [item.key]: v,
                        },
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </GlassSurface>

        {/* Allowlist & App Limits */}
        <GlassSurface variant="panel" accent="blue" className="space-y-4 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <h3 className="font-display text-base font-semibold text-[#F4F5FC]">
              Productive Allowlist &amp; App Limits
            </h3>
          </div>

          <form onSubmit={addAllowedDomain} className="flex gap-2">
            <input
              type="text"
              value={newAllowed}
              onChange={(e) => setNewAllowed(e.target.value)}
              placeholder="Allow educational domain (e.g. coursera.org)..."
              className="glass-input flex-1 rounded-xl px-3 py-2 text-xs text-[#F4F5FC]"
            />
            <GlassButton type="submit" variant="blue" size="sm">
              <Plus className="h-3.5 w-3.5" />
              <span>Allow</span>
            </GlassButton>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {policy.allowlistedDomains.map((dom) => (
              <span
                key={dom}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-200"
              >
                {dom}
                <button
                  type="button"
                  onClick={() =>
                    updatePolicy({
                      ...policy,
                      allowlistedDomains: policy.allowlistedDomains.filter(
                        (d) => d !== dom
                      ),
                    })
                  }
                  aria-label={`Remove ${dom} from allowlist`}
                  className="hover:text-white"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="space-y-2.5 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F5FC]">
                <Smartphone className="h-3.5 w-3.5 text-[#77A8FF]" />
                App Limit Policies (OS Companion Sync)
              </span>
            </div>
            <form onSubmit={addAppLimit} className="flex gap-2">
              <input
                type="text"
                value={newAppName}
                onChange={(e) => setNewAppName(e.target.value)}
                placeholder="App name (e.g. YouTube, Steam)..."
                className="glass-input flex-1 rounded-xl px-3 py-1.5 text-xs text-[#F4F5FC]"
              />
              <GlassNumberInput
                min={5}
                max={240}
                value={newAppLimit}
                onChange={setNewAppLimit}
                ariaLabel="Daily app limit in minutes"
                className="w-24"
              />
              <GlassButton type="submit" variant="secondary" size="sm">
                <Plus className="h-3.5 w-3.5" />
              </GlassButton>
            </form>

            <div className="space-y-1.5">
              {policy.appLimits.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080A12]/40 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#F4F5FC]">{app.appName}</span>
                    <span className="ml-2 font-mono text-[#A6AEC0]">
                      {app.dailyLimitMinutes}m/day
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GlassSwitch
                      checked={app.blockDuringFocus}
                      ariaLabel={`Block ${app.appName} during focus`}
                      onChange={(v) =>
                        updatePolicy({
                          ...policy,
                          appLimits: policy.appLimits.map((a) =>
                            a.id === app.id ? { ...a, blockDuringFocus: v } : a
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updatePolicy({
                          ...policy,
                          appLimits: policy.appLimits.filter((a) => a.id !== app.id),
                        })
                      }
                      aria-label={`Remove ${app.appName} limit`}
                      className="text-[#A6AEC0] hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassSurface>
      </div>
    </div>
  );
};

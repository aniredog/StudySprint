import type {
  DistractionEvent,
  ShieldCategoryId,
  ShieldPolicy,
} from '../types/study';

export const CATEGORY_DOMAINS: Record<ShieldCategoryId, string[]> = {
  social: [
    'instagram.com',
    'facebook.com',
    'x.com',
    'twitter.com',
    'threads.net',
    'snapchat.com',
    'reddit.com',
  ],
  'short-video': ['tiktok.com', 'kwai.com'],
  gaming: ['twitch.tv', 'steampowered.com', 'roblox.com', 'chess.com', 'itch.io'],
  news: ['news.ycombinator.com', 'cnn.com', 'bbc.com', 'buzzfeed.com'],
};

export function normalizeDomain(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return '';
  try {
    const withProto = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const url = new URL(withProto);
    return url.hostname.replace(/^www\./, '');
  } catch {
    return trimmed
      .replace(/^https?:\/\//i, '')
      .replace(/^www\./, '')
      .split('/')[0];
  }
}

export function domainMatches(hostname: string, ruleDomain: string): boolean {
  const host = normalizeDomain(hostname);
  const rule = normalizeDomain(ruleDomain);
  if (!host || !rule) return false;
  return host === rule || host.endsWith(`.${rule}`);
}

function parseMinutes(hhmm: string): number | null {
  const parts = hhmm.split(':').map(Number);
  if (parts.length !== 2 || parts.some((n) => !Number.isFinite(n))) return null;
  return parts[0] * 60 + parts[1];
}

export function isShieldWindowActive(
  policy: ShieldPolicy,
  isFocusActive: boolean,
  now: Date = new Date()
): boolean {
  if (policy.studyOnlyMode) return true;
  if (policy.enabledDuringFocus && isFocusActive) return true;

  const dow = now.getDay();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return policy.schedules.some((win) => {
    if (!win.days.includes(dow)) return false;
    const start = parseMinutes(win.startTime);
    const end = parseMinutes(win.endTime);
    if (start === null || end === null) return false;
    if (start <= end) {
      return nowMins >= start && nowMins <= end;
    }
    return nowMins >= start || nowMins <= end;
  });
}

export interface UrlEvaluationResult {
  allowed: boolean;
  reason?: string;
  matchedRule?: string;
}

export function evaluateUrlAgainstPolicy(
  rawUrl: string,
  policy: ShieldPolicy,
  context: { isFocusActive: boolean; now?: Date }
): UrlEvaluationResult {
  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
  } catch {
    return { allowed: false, reason: 'Invalid URL' };
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const path = parsed.pathname.toLowerCase();

  // Short-form feed path rules apply whenever shield is active or study-only
  const active = isShieldWindowActive(policy, context.isFocusActive, context.now);
  if (!active) {
    return { allowed: true };
  }

  if (
    policy.shortFormBlocks.youtubeShorts &&
    domainMatches(host, 'youtube.com') &&
    path.startsWith('/shorts')
  ) {
    return {
      allowed: false,
      reason: 'Blocked by YouTube Shorts filter',
      matchedRule: 'youtubeShorts',
    };
  }
  if (
    policy.shortFormBlocks.instagramReels &&
    domainMatches(host, 'instagram.com') &&
    path.startsWith('/reels')
  ) {
    return {
      allowed: false,
      reason: 'Blocked by Instagram Reels filter',
      matchedRule: 'instagramReels',
    };
  }
  if (
    policy.shortFormBlocks.facebookReels &&
    domainMatches(host, 'facebook.com') &&
    path.startsWith('/reel')
  ) {
    return {
      allowed: false,
      reason: 'Blocked by Facebook Reels filter',
      matchedRule: 'facebookReels',
    };
  }
  if (
    policy.shortFormBlocks.snapchatSpotlight &&
    domainMatches(host, 'snapchat.com') &&
    path.startsWith('/spotlight')
  ) {
    return {
      allowed: false,
      reason: 'Blocked by Snapchat Spotlight filter',
      matchedRule: 'snapchatSpotlight',
    };
  }

  // Study-only mode: only allowlisted domains pass
  if (policy.studyOnlyMode) {
    const isAllowlisted = policy.allowlistedDomains.some((d) =>
      domainMatches(host, d)
    );
    if (!isAllowlisted) {
      return {
        allowed: false,
        reason: 'Study-Only Mode restricts browsing to allowlisted domains',
        matchedRule: 'studyOnlyMode',
      };
    }
    return { allowed: true };
  }

  // Explicit allowlist overrides blocklist
  if (policy.allowlistedDomains.some((d) => domainMatches(host, d))) {
    return { allowed: true };
  }

  // Explicit domain blocklist
  const matchedDomain = policy.blockedDomains.find((d) =>
    domainMatches(host, d)
  );
  if (matchedDomain) {
    return {
      allowed: false,
      reason: `Blocked by domain rule (${matchedDomain})`,
      matchedRule: matchedDomain,
    };
  }

  // Category blocklist
  for (const cat of policy.blockedCategories) {
    const catHit = CATEGORY_DOMAINS[cat]?.find((d) => domainMatches(host, d));
    if (catHit) {
      return {
        allowed: false,
        reason: `Blocked by ${cat} category (${catHit})`,
        matchedRule: cat,
      };
    }
  }

  return { allowed: true };
}

export function parseYouTubeInput(
  input: string
): { kind: 'video' | 'playlist' | 'channel'; youtubeId: string } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Bare 11-char video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return { kind: 'video', youtubeId: trimmed };
  }

  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      if (id) return { kind: 'video', youtubeId: id };
    }
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const listId = url.searchParams.get('list');
      if (listId && url.pathname === '/playlist') {
        return { kind: 'playlist', youtubeId: listId };
      }
      const v = url.searchParams.get('v');
      if (v) return { kind: 'video', youtubeId: v };
      if (url.pathname.startsWith('/embed/')) {
        const id = url.pathname.split('/')[2];
        if (id) return { kind: 'video', youtubeId: id };
      }
      if (url.pathname.startsWith('/channel/')) {
        const id = url.pathname.split('/')[2];
        if (id) return { kind: 'channel', youtubeId: id };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export interface ShieldEffectivenessReport {
  totalBlocks: number;
  guardSaves: number;
  emergencyExits: number;
  estimatedMinutesSaved: number;
  topBlockedTargets: Array<{ target: string; count: number }>;
}

export function getShieldEffectivenessReport(
  distractions: DistractionEvent[]
): ShieldEffectivenessReport {
  let totalBlocks = 0;
  let guardSaves = 0;
  let emergencyExits = 0;
  const targetCounts = new Map<string, number>();

  for (const ev of distractions) {
    if (ev.source === 'shield-block') {
      totalBlocks += 1;
      targetCounts.set(ev.target, (targetCounts.get(ev.target) ?? 0) + 1);
    } else if (ev.source === 'focus-guard-accidental') {
      guardSaves += 1;
    } else if (ev.source === 'emergency-exit') {
      emergencyExits += 1;
    }
  }

  const topBlockedTargets = Array.from(targetCounts.entries())
    .map(([target, count]) => ({ target, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Estimate ~6 minutes saved per blocked distraction
  const estimatedMinutesSaved = totalBlocks * 6 + guardSaves * 3;

  return {
    totalBlocks,
    guardSaves,
    emergencyExits,
    estimatedMinutesSaved,
    topBlockedTargets,
  };
}

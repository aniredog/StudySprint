import { describe, expect, it } from 'vitest';
import {
  evaluateUrlAgainstPolicy,
  getShieldEffectivenessReport,
  normalizeDomain,
  parseYouTubeInput,
} from '../services/shieldEngine';
import { DEFAULT_SHIELD_POLICY } from '../services/storage';
import type { DistractionEvent } from '../types/study';

describe('shieldEngine', () => {
  it('normalizes domains and blocks subdomains during focus', () => {
    expect(normalizeDomain('https://www.Reddit.com/r/all')).toBe('reddit.com');
    const res = evaluateUrlAgainstPolicy(
      'https://old.reddit.com/r/programming',
      DEFAULT_SHIELD_POLICY,
      { isFocusActive: true }
    );
    expect(res.allowed).toBe(false);
    expect(res.matchedRule).toBe('reddit.com');
  });

  it('blocks short-form video feeds during focus', () => {
    const shorts = evaluateUrlAgainstPolicy(
      'https://www.youtube.com/shorts/abc123',
      DEFAULT_SHIELD_POLICY,
      { isFocusActive: true }
    );
    expect(shorts.allowed).toBe(false);
    expect(shorts.matchedRule).toBe('youtubeShorts');

    const reels = evaluateUrlAgainstPolicy(
      'https://instagram.com/reels/xyz',
      DEFAULT_SHIELD_POLICY,
      { isFocusActive: true }
    );
    expect(reels.allowed).toBe(false);
  });

  it('enforces study-only mode using allowlisted domains', () => {
    const policy = { ...DEFAULT_SHIELD_POLICY, studyOnlyMode: true };
    expect(
      evaluateUrlAgainstPolicy('https://en.wikipedia.org/wiki/Calculus', policy, {
        isFocusActive: false,
      }).allowed
    ).toBe(true);

    const blocked = evaluateUrlAgainstPolicy('https://example.com', policy, {
      isFocusActive: false,
    });
    expect(blocked.allowed).toBe(false);
    expect(blocked.matchedRule).toBe('studyOnlyMode');
  });

  it('parses YouTube video, shortlink, and playlist URLs', () => {
    expect(parseYouTubeInput('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toEqual({
      kind: 'video',
      youtubeId: 'dQw4w9WgXcQ',
    });
    expect(parseYouTubeInput('https://youtu.be/dQw4w9WgXcQ')).toEqual({
      kind: 'video',
      youtubeId: 'dQw4w9WgXcQ',
    });
    expect(
      parseYouTubeInput('https://www.youtube.com/playlist?list=PL1234567890')
    ).toEqual({
      kind: 'playlist',
      youtubeId: 'PL1234567890',
    });
  });

  it('aggregates Shield Effectiveness Report', () => {
    const events: DistractionEvent[] = [
      { id: '1', timestamp: '2026-12-19T10:00:00Z', source: 'shield-block', target: 'reddit.com' },
      { id: '2', timestamp: '2026-12-19T10:05:00Z', source: 'shield-block', target: 'reddit.com' },
      { id: '3', timestamp: '2026-12-19T10:10:00Z', source: 'focus-guard-accidental', target: 'tab' },
    ];
    const report = getShieldEffectivenessReport(events);
    expect(report.totalBlocks).toBe(2);
    expect(report.guardSaves).toBe(1);
    expect(report.estimatedMinutesSaved).toBe(15);
    expect(report.topBlockedTargets[0]).toEqual({ target: 'reddit.com', count: 2 });
  });
});

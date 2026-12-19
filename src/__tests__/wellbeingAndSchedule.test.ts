import { describe, expect, it } from 'vitest';
import {
  getFocusHeatmapData,
  getPlannedVsActual,
  getTagDistribution,
  getWellbeingSummary,
  toLocalDateString,
} from '../utils/studyStats';
import { mergeEntitiesByRevision } from '../services/storage';
import { evaluateDueScheduleBlocks } from '../hooks/useScheduleAutomation';
import type {
  DistractionEvent,
  ScheduleBlock,
  StudySession,
} from '../types/study';

function makeSession(overrides: Partial<StudySession>): StudySession {
  const now = '2026-12-19T12:00:00.000Z';
  return {
    id: 's1',
    date: '2026-12-19',
    subject: 'Mathematics',
    durationMinutes: 60,
    confidence: 4,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('wellbeing & heatmap stats', () => {
  it('computes planned vs actual minutes for recurring blocks', () => {
    const ref = new Date(2026, 11, 19); // Saturday
    const schedule: ScheduleBlock[] = [
      {
        id: 'b1',
        dayOfWeek: 6,
        startTime: '17:00',
        durationMinutes: 45,
        subject: 'Physics',
        recurrence: 'daily',
      },
    ];
    const sessions = [makeSession({ date: toLocalDateString(ref), durationMinutes: 60 })];
    const points = getPlannedVsActual(sessions, schedule, 3, ref);
    expect(points).toHaveLength(3);
    expect(points[2].plannedMinutes).toBe(45);
    expect(points[2].actualMinutes).toBe(60);
  });

  it('aggregates tag distribution and heatmap levels', () => {
    const ref = new Date(2026, 11, 19);
    const sessions = [
      makeSession({ id: 'a', durationMinutes: 50, tags: ['revision', 'practice'] }),
      makeSession({ id: 'b', durationMinutes: 80, tags: ['revision'] }),
    ];
    const tags = getTagDistribution(sessions);
    expect(tags[0]).toEqual({ tag: 'revision', totalMinutes: 130, sessionCount: 2 });

    const heatmap = getFocusHeatmapData(sessions, 2, ref);
    expect(heatmap).toHaveLength(14);
    expect(heatmap[heatmap.length - 1].level).toBe(4); // 130m >= 120m -> level 4
  });

  it('computes focus quality score with distraction & exit penalties', () => {
    const ref = new Date(2026, 11, 19);
    const sessions = [makeSession({ durationMinutes: 100 })];
    const distractions: DistractionEvent[] = [
      {
        id: 'd1',
        timestamp: '2026-12-19T10:00:00.000Z',
        source: 'focus-guard-accidental',
        target: 'tab-switch',
        durationSeconds: 120,
      },
      {
        id: 'd2',
        timestamp: '2026-12-19T11:00:00.000Z',
        source: 'emergency-exit',
        target: 'Mathematics',
        reason: 'break-needed',
      },
    ];
    const summary = getWellbeingSummary(sessions, distractions, 7, ref);
    expect(summary.productiveMinutes).toBe(100);
    expect(summary.emergencyExitCount).toBe(1);
    expect(summary.focusQualityScore).toBeLessThan(100);
    expect(summary.focusQualityScore).toBeGreaterThan(70);
  });
});

describe('Cross-device conflict resolution & offline scheduler', () => {
  it('merges entities by updatedAt and revision without losing newer edits', () => {
    const local = [
      { id: '1', updatedAt: '2026-12-19T10:00:00.000Z', revision: 2, val: 'local-newer' },
      { id: '2', updatedAt: '2026-12-19T08:00:00.000Z', revision: 1, val: 'local-older' },
    ];
    const incoming = [
      { id: '1', updatedAt: '2026-12-19T09:00:00.000Z', revision: 5, val: 'inc-older' },
      { id: '2', updatedAt: '2026-12-19T11:00:00.000Z', revision: 1, val: 'inc-newer' },
      { id: '3', updatedAt: '2026-12-19T11:00:00.000Z', revision: 1, val: 'inc-new' },
    ];
    const merged = mergeEntitiesByRevision(local, incoming);
    expect(merged.find((x) => x.id === '1')?.val).toBe('local-newer');
    expect(merged.find((x) => x.id === '2')?.val).toBe('inc-newer');
    expect(merged.find((x) => x.id === '3')?.val).toBe('inc-new');
  });

  it('catches up due schedule blocks once per day', () => {
    const now = new Date(2026, 11, 19, 17, 10); // 17:10 on Sat
    const blocks: ScheduleBlock[] = [
      {
        id: 'b1',
        dayOfWeek: 6,
        startTime: '17:00',
        durationMinutes: 45,
        subject: 'Physics',
        recurrence: 'weekly',
      },
    ];
    const first = evaluateDueScheduleBlocks(blocks, now);
    expect(first.due).toHaveLength(1);
    expect(first.updatedBlocks[0].lastTriggeredDate).toBe(toLocalDateString(now));

    const second = evaluateDueScheduleBlocks(first.updatedBlocks, now);
    expect(second.due).toHaveLength(0);
  });
});

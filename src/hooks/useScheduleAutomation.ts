import { useCallback, useEffect, useState } from 'react';
import { loadSchedule, persistSchedule } from '../services/storage';
import { playReminderChime } from '../utils/soundEngine';
import { doesBlockOccurOnDate, toLocalDateString } from '../utils/studyStats';
import type { ScheduleBlock } from '../types/study';

function parseStartTimeMinutes(startTime: string): number | null {
  const parts = startTime.split(':').map(Number);
  if (parts.length !== 2 || parts.some((n) => !Number.isFinite(n))) return null;
  return parts[0] * 60 + parts[1];
}

export function evaluateDueScheduleBlocks(
  blocks: ScheduleBlock[],
  now: Date = new Date()
): { due: ScheduleBlock[]; updatedBlocks: ScheduleBlock[] } {
  const todayStr = toLocalDateString(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const due: ScheduleBlock[] = [];

  const updatedBlocks = blocks.map((block) => {
    if (block.lastTriggeredDate === todayStr) return block;
    if (!doesBlockOccurOnDate(block, todayStr)) return block;

    const startMins = parseStartTimeMinutes(block.startTime);
    if (startMins === null) return block;

    const lead = block.reminderMinutesBefore ?? 5;
    // Catch-up window: from [start - lead] up to 30m after scheduled start
    if (nowMinutes >= startMins - lead && nowMinutes <= startMins + 30) {
      due.push(block);
      return { ...block, lastTriggeredDate: todayStr };
    }
    return block;
  });

  return { due, updatedBlocks };
}

interface UseScheduleAutomationOptions {
  soundEnabled: boolean;
  onNotify: (msg: string) => void;
}

export function useScheduleAutomation({
  soundEnabled,
  onNotify,
}: UseScheduleAutomationOptions) {
  const [dueBlock, setDueBlock] = useState<ScheduleBlock | null>(null);

  const checkSchedule = useCallback(() => {
    const blocks = loadSchedule();
    if (blocks.length === 0) return;

    const { due, updatedBlocks } = evaluateDueScheduleBlocks(blocks, new Date());
    if (due.length === 0) return;

    persistSchedule(updatedBlocks);
    const first = due[0];
    setDueBlock(first);
    if (soundEnabled) playReminderChime(true);
    onNotify(
      `Scheduled study: ${first.subject} at ${first.startTime} (${first.durationMinutes}m).`
    );

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      window.Notification.permission === 'granted'
    ) {
      try {
        new window.Notification(`StudySprint: ${first.subject}`, {
          body: `${first.durationMinutes}m session scheduled at ${first.startTime}${first.topic ? ` — ${first.topic}` : ''}`,
        });
      } catch {
        // Ignore Notification API errors in restricted contexts
      }
    }
  }, [soundEnabled, onNotify]);

  useEffect(() => {
    const onMount = window.setTimeout(checkSchedule, 0);
    const onVisibility = () => {
      if (!document.hidden) checkSchedule();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', checkSchedule);
    const id = window.setInterval(checkSchedule, 30_000);
    return () => {
      window.clearTimeout(onMount);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', checkSchedule);
      window.clearInterval(id);
    };
  }, [checkSchedule]);

  const dismissDueBlock = useCallback(() => setDueBlock(null), []);

  return { dueBlock, dismissDueBlock, checkSchedule };
}

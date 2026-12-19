import React, { useCallback, useEffect, useState } from 'react';
import { KeyRound, Puzzle, RefreshCw } from 'lucide-react';
import { GlassSurface } from '../glass/GlassSurface';
import { GlassButton } from '../glass/GlassButton';
import {
  getOrCreatePairingToken,
  isTrustedWindowMessageEvent,
  pingExtensionHealth,
  regeneratePairingToken,
  syncPolicyToExtension,
  validateInboundExtensionMessage,
  type ExtensionHealthState,
} from '../../services/extensionBridge';
import { appendDistractionEvent, loadTimerState } from '../../services/storage';
import type { ShieldPolicy } from '../../types/study';

interface ExtensionHealthCardProps {
  policy: ShieldPolicy;
  reducedMotion: boolean;
  onNotify: (msg: string) => void;
}

export const ExtensionHealthCard: React.FC<ExtensionHealthCardProps> = ({
  policy,
  reducedMotion,
  onNotify,
}) => {
  const [token, setToken] = useState(() => getOrCreatePairingToken());
  const [health, setHealth] = useState<ExtensionHealthState>({
    status: 'not-installed',
  });

  const checkAndSync = useCallback(() => {
    const timer = loadTimerState();
    const isFocusActive = Boolean(timer?.isRunning && timer.mode === 'focus');
    pingExtensionHealth();
    syncPolicyToExtension(policy, isFocusActive);
  }, [policy]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!isTrustedWindowMessageEvent(event)) return;
      const msg = validateInboundExtensionMessage(event.data, token);
      if (!msg) return;

      if (msg.type === 'HEALTH_PONG') {
        setHealth({
          status: 'connected',
          extensionVersion: msg.extensionVersion,
          activeRuleCount: msg.activeRuleCount,
          lastSyncAt: msg.lastSyncAt,
          lastPongAt: new Date().toISOString(),
        });
      } else if (msg.type === 'SYNC_ACK') {
        setHealth((prev) => ({
          ...prev,
          status: 'connected',
          activeRuleCount: msg.activeRuleCount,
          lastSyncAt: msg.syncedAt,
        }));
      } else if (msg.type === 'SHIELD_BLOCK_EVENT') {
        appendDistractionEvent({
          source: 'shield-block',
          target: msg.target,
          reason: msg.reason,
        });
      }
    };

    window.addEventListener('message', onMessage);
    const t = window.setTimeout(checkAndSync, 150);
    return () => {
      window.removeEventListener('message', onMessage);
      window.clearTimeout(t);
    };
  }, [token, checkAndSync]);

  const statusBadge =
    health.status === 'connected'
      ? { label: 'Connected', cls: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200' }
      : { label: 'Not Detected', cls: 'border-white/15 bg-white/[0.05] text-[#A6AEC0]' };

  return (
    <GlassSurface
      variant="panel"
      accent="blue"
      interactiveHighlight={!reducedMotion}
      className="p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Puzzle className="h-5 w-5 text-[#77A8FF]" />
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#A6AEC0]">
              Companion Ecosystem
            </p>
            <h3 className="font-display text-base font-semibold text-[#F4F5FC]">
              Extension Health Monitor
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-[11px] font-medium ${statusBadge.cls}`}
          >
            {statusBadge.label}
            {health.extensionVersion ? ` · v${health.extensionVersion}` : ''}
          </span>
          <GlassButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              checkAndSync();
              onNotify('Synced Focus Shield policy to companion bridge.');
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync &amp; Check Health</span>
          </GlassButton>
          <GlassButton
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              const next = regeneratePairingToken();
              setToken(next);
              onNotify('Regenerated extension pairing token.');
            }}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Rotate Token</span>
          </GlassButton>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3">
          <p className="text-[10px] uppercase text-[#A6AEC0]">Active Browser Rules</p>
          <p className="mt-1 font-mono text-sm font-semibold text-[#F4F5FC]">
            {health.activeRuleCount ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3">
          <p className="text-[10px] uppercase text-[#A6AEC0]">Last Policy Sync</p>
          <p className="mt-1 font-mono text-xs text-[#F4F5FC]">
            {health.lastSyncAt
              ? new Date(health.lastSyncAt).toLocaleTimeString()
              : 'Not synced yet'}
          </p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#080A12]/40 p-3">
          <p className="text-[10px] uppercase text-[#A6AEC0]">Bridge Auth Token</p>
          <p className="mt-1 truncate font-mono text-[11px] text-[#77A8FF]">
            {token.slice(0, 14)}…
          </p>
        </div>
      </div>
    </GlassSurface>
  );
};

import { createUniqueId } from './storage';
import type { ShieldPolicy } from '../types/study';

const PAIRING_TOKEN_KEY = 'studysprint.ext.pairingToken.v1';

export const APP_CHANNEL = 'studysprint-app';
export const EXT_CHANNEL = 'studysprint-extension';
export const PROTOCOL_VERSION = 1;

export type ExtensionStatus =
  | 'not-installed'
  | 'connected'
  | 'disconnected'
  | 'outdated';

export interface ExtensionHealthState {
  status: ExtensionStatus;
  extensionVersion?: string;
  activeRuleCount?: number;
  lastSyncAt?: string;
  lastPongAt?: string;
}

export type InboundExtensionMessage =
  | {
      channel: typeof EXT_CHANNEL;
      version: number;
      token: string;
      type: 'HEALTH_PONG';
      extensionVersion: string;
      activeRuleCount: number;
      lastSyncAt?: string;
    }
  | {
      channel: typeof EXT_CHANNEL;
      version: number;
      token: string;
      type: 'SYNC_ACK';
      activeRuleCount: number;
      syncedAt: string;
    }
  | {
      channel: typeof EXT_CHANNEL;
      version: number;
      token: string;
      type: 'SHIELD_BLOCK_EVENT';
      target: string;
      reason?: string;
    };

export function getOrCreatePairingToken(): string {
  if (typeof window === 'undefined') return 'server-token';
  try {
    const existing = window.localStorage.getItem(PAIRING_TOKEN_KEY);
    if (existing && existing.length >= 12) return existing;
    const token = `${createUniqueId('ss-pair')}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(PAIRING_TOKEN_KEY, token);
    return token;
  } catch {
    return 'ephemeral-pair-token';
  }
}

export function regeneratePairingToken(): string {
  if (typeof window === 'undefined') return 'server-token';
  const token = `${createUniqueId('ss-pair')}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    window.localStorage.setItem(PAIRING_TOKEN_KEY, token);
  } catch {
    // Ignore storage errors
  }
  return token;
}

export function validateInboundExtensionMessage(
  data: unknown,
  expectedToken: string
): InboundExtensionMessage | null {
  if (!data || typeof data !== 'object') return null;
  const msg = data as Record<string, unknown>;

  if (msg.channel !== EXT_CHANNEL) return null;
  if (msg.version !== PROTOCOL_VERSION) return null;
  if (typeof msg.token !== 'string' || msg.token !== expectedToken) return null;

  if (msg.type === 'HEALTH_PONG') {
    if (
      typeof msg.extensionVersion !== 'string' ||
      typeof msg.activeRuleCount !== 'number' ||
      !Number.isFinite(msg.activeRuleCount)
    ) {
      return null;
    }
    return {
      channel: EXT_CHANNEL,
      version: PROTOCOL_VERSION,
      token: msg.token,
      type: 'HEALTH_PONG',
      extensionVersion: msg.extensionVersion,
      activeRuleCount: msg.activeRuleCount,
      lastSyncAt: typeof msg.lastSyncAt === 'string' ? msg.lastSyncAt : undefined,
    };
  }

  if (msg.type === 'SYNC_ACK') {
    if (
      typeof msg.activeRuleCount !== 'number' ||
      !Number.isFinite(msg.activeRuleCount) ||
      typeof msg.syncedAt !== 'string'
    ) {
      return null;
    }
    return {
      channel: EXT_CHANNEL,
      version: PROTOCOL_VERSION,
      token: msg.token,
      type: 'SYNC_ACK',
      activeRuleCount: msg.activeRuleCount,
      syncedAt: msg.syncedAt,
    };
  }

  if (msg.type === 'SHIELD_BLOCK_EVENT') {
    if (typeof msg.target !== 'string' || msg.target.length === 0) return null;
    return {
      channel: EXT_CHANNEL,
      version: PROTOCOL_VERSION,
      token: msg.token,
      type: 'SHIELD_BLOCK_EVENT',
      target: msg.target,
      reason: typeof msg.reason === 'string' ? msg.reason : undefined,
    };
  }

  return null;
}

export function isTrustedWindowMessageEvent(event: MessageEvent): boolean {
  if (typeof window === 'undefined') return false;
  return event.source === window && event.origin === window.location.origin;
}

export function postToExtension(payload: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  const token = getOrCreatePairingToken();
  window.postMessage(
    {
      channel: APP_CHANNEL,
      version: PROTOCOL_VERSION,
      token,
      ...payload,
    },
    window.location.origin
  );
}

export function pingExtensionHealth(): void {
  postToExtension({ type: 'HEALTH_PING' });
}

export function syncPolicyToExtension(
  policy: ShieldPolicy,
  isFocusActive: boolean
): void {
  postToExtension({
    type: 'SYNC_POLICY',
    policy,
    isFocusActive,
  });
}

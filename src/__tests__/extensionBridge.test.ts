import { describe, expect, it } from 'vitest';
import {
  EXT_CHANNEL,
  PROTOCOL_VERSION,
  validateInboundExtensionMessage,
} from '../services/extensionBridge';

describe('extensionBridge validation', () => {
  const validToken = 'ss-pair-1234567890';

  it('rejects messages with wrong channel, version, or token', () => {
    expect(
      validateInboundExtensionMessage(
        {
          channel: 'evil-channel',
          version: PROTOCOL_VERSION,
          token: validToken,
          type: 'HEALTH_PONG',
          extensionVersion: '1.0.0',
          activeRuleCount: 3,
        },
        validToken
      )
    ).toBeNull();

    expect(
      validateInboundExtensionMessage(
        {
          channel: EXT_CHANNEL,
          version: 99,
          token: validToken,
          type: 'HEALTH_PONG',
          extensionVersion: '1.0.0',
          activeRuleCount: 3,
        },
        validToken
      )
    ).toBeNull();

    expect(
      validateInboundExtensionMessage(
        {
          channel: EXT_CHANNEL,
          version: PROTOCOL_VERSION,
          token: 'wrong-token',
          type: 'HEALTH_PONG',
          extensionVersion: '1.0.0',
          activeRuleCount: 3,
        },
        validToken
      )
    ).toBeNull();
  });

  it('accepts valid HEALTH_PONG and SYNC_ACK messages', () => {
    const pong = validateInboundExtensionMessage(
      {
        channel: EXT_CHANNEL,
        version: PROTOCOL_VERSION,
        token: validToken,
        type: 'HEALTH_PONG',
        extensionVersion: '1.0.0',
        activeRuleCount: 5,
      },
      validToken
    );
    expect(pong).toEqual({
      channel: EXT_CHANNEL,
      version: PROTOCOL_VERSION,
      token: validToken,
      type: 'HEALTH_PONG',
      extensionVersion: '1.0.0',
      activeRuleCount: 5,
      lastSyncAt: undefined,
    });

    const ack = validateInboundExtensionMessage(
      {
        channel: EXT_CHANNEL,
        version: PROTOCOL_VERSION,
        token: validToken,
        type: 'SYNC_ACK',
        activeRuleCount: 7,
        syncedAt: '2026-12-19T14:00:00Z',
      },
      validToken
    );
    expect(ack?.type).toBe('SYNC_ACK');
  });

  it('rejects malformed payloads', () => {
    expect(
      validateInboundExtensionMessage(
        {
          channel: EXT_CHANNEL,
          version: PROTOCOL_VERSION,
          token: validToken,
          type: 'SHIELD_BLOCK_EVENT',
          target: '',
        },
        validToken
      )
    ).toBeNull();
  });
});

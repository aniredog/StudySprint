const EXT_VERSION = '1.0.0';

const CATEGORY_DOMAINS = {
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

function buildDynamicRules(policy, isFocusActive) {
  const shouldEnforce = Boolean(policy?.studyOnlyMode || (policy?.enabledDuringFocus && isFocusActive));
  if (!shouldEnforce || !policy) return [];

  const rules = [];
  let nextId = 1;

  const allowDomains = Array.isArray(policy.allowlistedDomains)
    ? policy.allowlistedDomains
    : [];

  // Allowlist rules get priority 2
  for (const dom of allowDomains) {
    if (!dom) continue;
    rules.push({
      id: nextId++,
      priority: 2,
      action: { type: 'allow' },
      condition: {
        urlFilter: `||${dom}`,
        resourceTypes: ['main_frame'],
      },
    });
  }

  const blockSet = new Set(Array.isArray(policy.blockedDomains) ? policy.blockedDomains : []);
  if (Array.isArray(policy.blockedCategories)) {
    for (const cat of policy.blockedCategories) {
      for (const dom of CATEGORY_DOMAINS[cat] || []) {
        blockSet.add(dom);
      }
    }
  }

  for (const dom of blockSet) {
    if (!dom) continue;
    rules.push({
      id: nextId++,
      priority: 1,
      action: { type: 'block' },
      condition: {
        urlFilter: `||${dom}`,
        resourceTypes: ['main_frame'],
      },
    });
  }

  if (policy.shortFormBlocks?.youtubeShorts) {
    rules.push({
      id: nextId++,
      priority: 3,
      action: { type: 'block' },
      condition: {
        urlFilter: '||youtube.com/shorts',
        resourceTypes: ['main_frame'],
      },
    });
  }

  return rules;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message !== 'object') return false;

  if (message.type === 'HEALTH_PING') {
    chrome.storage.local.get(['pairedToken', 'activeRuleCount', 'lastSyncAt'], (data) => {
      if (data.pairedToken && message.token && data.pairedToken !== message.token) {
        sendResponse({ ok: false, error: 'Token mismatch' });
        return;
      }
      sendResponse({
        ok: true,
        type: 'HEALTH_PONG',
        extensionVersion: EXT_VERSION,
        activeRuleCount: data.activeRuleCount || 0,
        lastSyncAt: data.lastSyncAt,
      });
    });
    return true;
  }

  if (message.type === 'SYNC_POLICY') {
    const rules = buildDynamicRules(message.policy, message.isFocusActive);
    const syncedAt = new Date().toISOString();

    chrome.declarativeNetRequest.getDynamicRules((existing) => {
      const removeRuleIds = existing.map((r) => r.id);
      chrome.declarativeNetRequest.updateDynamicRules(
        { removeRuleIds, addRules: rules },
        () => {
          chrome.storage.local.set(
            {
              pairedToken: message.token,
              shieldPolicy: message.policy,
              isFocusActive: Boolean(message.isFocusActive),
              activeRuleCount: rules.length,
              lastSyncAt: syncedAt,
            },
            () => {
              sendResponse({
                ok: true,
                type: 'SYNC_ACK',
                activeRuleCount: rules.length,
                syncedAt,
              });
            }
          );
        }
      );
    });
    return true;
  }

  return false;
});

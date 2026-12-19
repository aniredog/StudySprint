const APP_CHANNEL = 'studysprint-app';
const EXT_CHANNEL = 'studysprint-extension';
const PROTOCOL_VERSION = 1;

window.addEventListener('message', (event) => {
  if (event.source !== window || event.origin !== window.location.origin) return;
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.channel !== APP_CHANNEL || data.version !== PROTOCOL_VERSION) return;
  if (typeof data.token !== 'string' || data.token.length < 12) return;

  chrome.runtime.sendMessage(data, (response) => {
    if (chrome.runtime.lastError || !response || !response.ok) return;
    window.postMessage(
      {
        channel: EXT_CHANNEL,
        version: PROTOCOL_VERSION,
        token: data.token,
        ...response,
      },
      window.location.origin
    );
  });
});

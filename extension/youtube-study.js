function applyYouTubeStudyMode(policy, isFocusActive) {
  const active = Boolean(policy?.studyOnlyMode || (policy?.enabledDuringFocus && isFocusActive));
  const hideShorts = Boolean(active && policy?.shortFormBlocks?.youtubeShorts);

  let style = document.getElementById('studysprint-yt-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'studysprint-yt-style';
    document.head.appendChild(style);
  }

  const rules = [];
  if (hideShorts) {
    rules.push(
      'ytd-reel-shelf-renderer, ytd-rich-shelf-renderer[is-shorts], a[title="Shorts"] { display: none !important; }'
    );
  }
  if (active && policy?.studyOnlyMode) {
    rules.push('#secondary, ytd-browse[page-subtype="home"] #contents { display: none !important; }');
  }
  style.textContent = rules.join('\n');
}

chrome.storage.local.get(['shieldPolicy', 'isFocusActive'], (data) => {
  if (data.shieldPolicy) {
    applyYouTubeStudyMode(data.shieldPolicy, data.isFocusActive);
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (changes.shieldPolicy || changes.isFocusActive) {
    chrome.storage.local.get(['shieldPolicy', 'isFocusActive'], (data) => {
      applyYouTubeStudyMode(data.shieldPolicy, data.isFocusActive);
    });
  }
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    monkeyEnabled: false,
    monkeyUsageTimerState: { elapsedSeconds: 0, isPlaying: false, lastTickTs: 0 },
  });
});
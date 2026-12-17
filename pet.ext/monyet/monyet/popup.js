const USAGE_KEY = "monkeyUsageTimerState";
const ALWAYS_ON_KEY = "monkeyAlwaysOn";
const OVERRIDE_KEY = "monkeyOverride";

function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function renderTimer() {
  chrome.storage.local.get(USAGE_KEY, (res) => {
    const state = res[USAGE_KEY];
    const seconds = state?.isPlaying ? (Date.now() - state.lastTickTs) / 1000 : 0;
    document.getElementById("usage-timer").textContent = formatDuration(seconds);
  });
}

function backToWeb() {
  chrome.storage.local.get("monkeyWebUrl", ({ monkeyWebUrl }) => {
    if (!monkeyWebUrl) return;
    chrome.tabs.query({}, (tabs) => {
      const tab = tabs.find((t) => t.url?.split("#")[0] === monkeyWebUrl);
      if (!tab) return chrome.tabs.create({ url: monkeyWebUrl });
      chrome.windows.update(tab.windowId, { focused: true });
      chrome.tabs.update(tab.id, { active: true }, () => window.close());
    });
  });
}

function renderControls() {
  chrome.storage.local.get([OVERRIDE_KEY, ALWAYS_ON_KEY, "monkeyEnabled"], (res) => {
    const override = res[OVERRIDE_KEY];
    const on =
      override === "on" ||
      (override !== "off" && (res[ALWAYS_ON_KEY] === true || res.monkeyEnabled === true));
    const status = document.getElementById("status-text");
    document.getElementById("btn-turn-on").classList.toggle("is-active", on);
    document.getElementById("btn-turn-off").classList.toggle("is-active", !on);
    if (override === "on") status.textContent = "Monyet tampil di semua website";
    else if (override === "off") status.textContent = "Monyet disembunyikan";
    else status.textContent = on ? "Monyet tampil di semua website" : "Aktif saat sesi fokus dimulai";
    status.classList.toggle("is-on", on);
  });
}

function turnOn() {
  chrome.storage.local.set({
    [OVERRIDE_KEY]: "on",
    [ALWAYS_ON_KEY]: true,
    [USAGE_KEY]: {
      elapsedSeconds: 0,
      isPlaying: true,
      lastTickTs: Date.now(),
    },
  });
}

function turnOff() {
  chrome.storage.local.set({
    [OVERRIDE_KEY]: "off",
    [ALWAYS_ON_KEY]: false,
    [USAGE_KEY]: {
      elapsedSeconds: 0,
      isPlaying: false,
      lastTickTs: 0,
    },
  });
}

document.getElementById("btn-turn-on").addEventListener("click", turnOn);
document.getElementById("btn-turn-off").addEventListener("click", turnOff);
document.getElementById("btn-back-web").addEventListener("click", backToWeb);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes[OVERRIDE_KEY] || changes[ALWAYS_ON_KEY] || changes.monkeyEnabled)) {
    renderControls();
  }
});
renderTimer();
renderControls();
setInterval(renderTimer, 250);
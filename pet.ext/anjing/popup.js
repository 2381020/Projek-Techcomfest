const USAGE_KEY = "dogUsageTimerState";
const WEB_URL_KEY = "pawfocusWebUrl";
const OVERRIDE_KEY = "dogOverride";

let currentState = { elapsedSeconds: 0, isPlaying: false, lastTickTs: Date.now() };

function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function getElapsedSeconds(state) {
  const base = Number(state?.elapsedSeconds) || 0;
  if (state?.isPlaying && state?.lastTickTs) {
    return base + Math.max(0, (Date.now() - Number(state.lastTickTs)) / 1000);
  }
  return base;
}

function renderPopup() {
  document.getElementById("usage-timer").textContent = formatDuration(getElapsedSeconds(currentState));
}

function applySaved(saved) {
  if (saved && typeof saved === "object") {
    currentState = {
      elapsedSeconds: Number(saved.elapsedSeconds) || 0,
      isPlaying: Boolean(saved.isPlaying),
      lastTickTs: Number(saved.lastTickTs) || Date.now(),
    };
  } else {
    currentState = { elapsedSeconds: 0, isPlaying: false, lastTickTs: Date.now() };
  }
  renderPopup();
}

// Popup hanya MEMBACA status. Start/Stop dikendalikan sepenuhnya dari web.
function loadInitialState() {
  chrome.storage.local.get([USAGE_KEY], (res) => applySaved(res && res[USAGE_KEY]));
}

function backToWeb() {
  chrome.storage.local.get([WEB_URL_KEY], (res) => {
    const webUrl = res && res[WEB_URL_KEY];
    if (!webUrl) {
      window.close();
      return;
    }

    chrome.tabs.query({}, (tabs) => {
      const target = (tabs || []).find((t) => t.url && t.url.split("#")[0] === webUrl);
      if (target && target.id) {
        chrome.tabs.update(target.id, { active: true }, () => {
          void chrome.runtime.lastError;
          if (target.windowId != null) chrome.windows.update(target.windowId, { focused: true }, () => void chrome.runtime.lastError);
          window.close();
        });
      } else {
        // Tab web sudah tertutup -> buka lagi
        chrome.tabs.create({ url: webUrl }, () => {
          void chrome.runtime.lastError;
          window.close();
        });
      }
    });
  });
}

function renderControls() {
  chrome.storage.local.get([USAGE_KEY, OVERRIDE_KEY, "dog_selected_pet"], (res) => {
    const state = res[USAGE_KEY] || {};
    const override = res[OVERRIDE_KEY];
    const selected = String(res.dog_selected_pet || "").toLowerCase();
    const speciesOk = !selected || selected === "anjing";
    const on = override === "on" || (override !== "off" && state.isPlaying === true && speciesOk);
    const status = document.getElementById("status-text");
    document.getElementById("btn-turn-on").classList.toggle("is-active", on);
    document.getElementById("btn-turn-off").classList.toggle("is-active", !on);
    if (override === "on") status.textContent = "Anjing tampil di semua website";
    else if (override === "off") status.textContent = "Anjing disembunyikan";
    else status.textContent = on ? "Anjing tampil di semua website" : "Aktif saat sesi fokus dimulai";
    status.classList.toggle("is-on", on);
  });
}

function turnOn() {
  chrome.storage.local.set({
    [OVERRIDE_KEY]: "on",
    dog_selected_pet: "anjing",
    [USAGE_KEY]: {
      elapsedSeconds: getElapsedSeconds(currentState),
      isPlaying: true,
      lastTickTs: Date.now(),
    },
  });
}

function turnOff() {
  chrome.storage.local.set({
    [OVERRIDE_KEY]: "off",
    [USAGE_KEY]: {
      elapsedSeconds: getElapsedSeconds(currentState),
      isPlaying: false,
      lastTickTs: Date.now(),
    },
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadInitialState();
  renderControls();
  document.getElementById("btn-back-web").addEventListener("click", backToWeb);
  document.getElementById("btn-turn-on").addEventListener("click", turnOn);
  document.getElementById("btn-turn-off").addEventListener("click", turnOff);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes[USAGE_KEY]) applySaved(changes[USAGE_KEY].newValue);
    if (changes[USAGE_KEY] || changes[OVERRIDE_KEY] || changes.dog_selected_pet) renderControls();
  });
  setInterval(renderPopup, 500);
});
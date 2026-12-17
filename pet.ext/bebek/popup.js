const STORAGE_KEY = "bebekUsageState";
const OVERRIDE_KEY = "bebekOverride";

function formatDuration(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

async function loadState() {
  const res = await chrome.storage.local.get(STORAGE_KEY);
  return res[STORAGE_KEY] || { enabled: false, sessionStartTs: 0, controlUrl: "" };
}

document.addEventListener("DOMContentLoaded", async () => {
  let state = await loadState();
  const timerEl = document.getElementById("usageTimer");

  const render = () => {
    const running = state.enabled && state.sessionStartTs > 0;
    const sec = running ? (Date.now() - state.sessionStartTs) / 1000 : 0;
    timerEl.textContent = formatDuration(sec);
  };

  render();
  setInterval(render, 1000);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[STORAGE_KEY]) {
      state = changes[STORAGE_KEY].newValue || state;
      render();
    }
    if (area === "local" && (changes[STORAGE_KEY] || changes[OVERRIDE_KEY])) renderControls();
  });

  const statusEl = document.getElementById("status-text");
  const renderControls = () => {
    chrome.storage.local.get([STORAGE_KEY, OVERRIDE_KEY], (res) => {
      const stateNow = res[STORAGE_KEY] || {};
      const override = res[OVERRIDE_KEY];
      const on = override === "on" || (override !== "off" && Boolean(stateNow.enabled));
      document.getElementById("btn-turn-on").classList.toggle("is-active", on);
      document.getElementById("btn-turn-off").classList.toggle("is-active", !on);
      if (override === "on") statusEl.textContent = "Bebek tampil di semua website";
      else if (override === "off") statusEl.textContent = "Bebek disembunyikan";
      else statusEl.textContent = on ? "Bebek tampil di semua website" : "Aktif saat sesi fokus dimulai";
      statusEl.classList.toggle("is-on", on);
    });
  };
  renderControls();

  document.getElementById("btn-turn-on").addEventListener("click", () => {
    chrome.storage.local.get(STORAGE_KEY, (res) => {
      const prev = res[STORAGE_KEY] || {};
      chrome.storage.local.set({
        [OVERRIDE_KEY]: "on",
        [STORAGE_KEY]: {
          ...prev,
          enabled: true,
          sessionStartTs: prev.sessionStartTs || Date.now(),
          controlUrl: prev.controlUrl || "",
        },
      });
    });
  });

  document.getElementById("btn-turn-off").addEventListener("click", () => {
    chrome.storage.local.get(STORAGE_KEY, (res) => {
      const prev = res[STORAGE_KEY] || {};
      chrome.storage.local.set({
        [OVERRIDE_KEY]: "off",
        [STORAGE_KEY]: { ...prev, enabled: false, sessionStartTs: 0 },
      });
    });
  });

  document.getElementById("btnBackToWeb").addEventListener("click", async () => {
    const url = (await loadState()).controlUrl;
    if (!url) { window.close(); return; }

    const tabs = await chrome.tabs.query({});
    const target = tabs.find((t) => t.url && t.url.split("#")[0] === url);

    if (target) {
      await chrome.tabs.update(target.id, { active: true });
      await chrome.windows.update(target.windowId, { focused: true });
    } else {
      await chrome.tabs.create({ url });
    }
    window.close();
  });
});
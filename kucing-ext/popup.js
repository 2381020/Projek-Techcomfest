function sendCmd(type) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tabId = tabs?.[0]?.id;
    if (!tabId) return;
    chrome.tabs.sendMessage(tabId, { type }, () => {
      void chrome.runtime.lastError;
    });
  });
}

document.getElementById("btnFish").onclick = () => sendCmd("DROP_FISH");
document.getElementById("btnFeather").onclick = () => sendCmd("DROP_FEATHER");
document.getElementById("btnCatnip").onclick = () => sendCmd("CATNIP");
document.getElementById("btnFight").onclick = () => sendCmd("FIGHT");
document.getElementById("btnNextPhase").onclick = () => sendCmd("NEXT_PHASE");
document.getElementById("btnCalm").onclick = () => sendCmd("CALM");
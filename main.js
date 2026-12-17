const { app, BrowserWindow, screen } = require("electron");
const { startServer } = require("./server");

let hubWindow = null;
let petWindow = null;

function createHubWindow() {
  hubWindow = new BrowserWindow({
    width: 1120,
    height: 740,
    title: "Anti-Doomscrolling Desktop Pet Hub",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  hubWindow.setMenuBarVisibility(false);
  hubWindow.loadURL("http://127.0.0.1:5000");

  hubWindow.on("closed", () => {
    hubWindow = null;
    if (petWindow && !petWindow.isDestroyed()) {
      petWindow.close();
    }
  });
}

function munculkanPetOverlay(data) {
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.close();
  }

  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  petWindow = new BrowserWindow({
    width: 220,
    height: 220,
    x: width - 250,
    y: height - 250,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  petWindow.loadURL(
    `http://127.0.0.1:5000/pet-overlay.html?pet=${encodeURIComponent(data.pet)}&petName=${encodeURIComponent(data.petName)}`
  );
}

function tutupPetOverlay() {
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.close();
    petWindow = null;
  }
}

app.whenReady().then(async () => {
  await startServer({
    onAktifkanPet: (data) => munculkanPetOverlay(data),
    onTutupPet: () => tutupPetOverlay(),
  });
  createHubWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
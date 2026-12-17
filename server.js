const express = require("express");
const fs = require("fs");
const path = require("path");

const BASE_DIR = __dirname;
const DATA_FILE = path.join(BASE_DIR, "data_pengguna.json");
const PORT = 5000;

const VALID_PETS = new Set(["monyet", "kucing", "anjing", "bebek"]);

function bacaDataPengguna() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    const isi = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
    return Array.isArray(isi) ? isi : [isi];
  } catch {
    return [];
  }
}

function simpanProfilKeJson(dataBaru) {
  const riwayat = bacaDataPengguna();
  const emailBaru = String(dataBaru.email || "").trim().toLowerCase();
  const waktuSekarang = new Date().toISOString();

  if (emailBaru) {
    const idx = riwayat.findIndex(
      (item) => item && String(item.email || "").trim().toLowerCase() === emailBaru
    );
    if (idx !== -1) {
      riwayat[idx] = {
        ...riwayat[idx],
        ...dataBaru,
        updatedAt: waktuSekarang,
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(riwayat, null, 2), "utf-8");
      return;
    }
  }

  riwayat.push({
    ...dataBaru,
    createdAt: dataBaru.createdAt || waktuSekarang,
  });
  fs.writeFileSync(DATA_FILE, JSON.stringify(riwayat, null, 2), "utf-8");
}

function normalisasiPet(rawPet, fallback = "monyet") {
  const kode = String(rawPet || "").toLowerCase().trim();
  return VALID_PETS.has(kode) ? kode : fallback;
}

function startServer(callbacks = {}) {
  const app = express();

  const petState = {
    aktif: false,
    pet: "monyet",
    petName: "Pendamping",
    username: "Teman",
    strictness: "seimbang",
  };

  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });

  app.use(express.json({ limit: "2mb" }));
  app.use(express.static(BASE_DIR));

  function perbaruiStatePet(data = {}) {
    if (data.pet || data.selectedPet || data.selected_pet) {
      petState.pet = normalisasiPet(
        data.pet || data.selectedPet || data.selected_pet,
        petState.pet
      );
    }
    const namaPetBaru = String(data.petName || data.pet_name || "").trim();
    if (namaPetBaru) {
      petState.petName = namaPetBaru.slice(0, 24);
    }
    const namaUserBaru = String(data.username || data.userName || "").trim();
    if (namaUserBaru) {
      petState.username = namaUserBaru.slice(0, 32);
    }
    if (data.strictness) {
      petState.strictness = String(data.strictness).trim();
    }
  }

  // Halaman pembuka
  app.get("/", (req, res) => {
    if (fs.existsSync(path.join(BASE_DIR, "Halaman0.html"))) {
      return res.redirect("/Halaman0.html");
    }
    return res.redirect("/Halaman1.html");
  });

  // Cek status & hewan desktop pet aktif saat ini
  app.get("/pet-status", (req, res) => {
    res.json({
      status: "ok",
      desktop_pet_aktif: petState.aktif,
      pet: petState.pet,
      petName: petState.petName,
      username: petState.username,
      strictness: petState.strictness,
    });
  });

  // Simpan profil dari survei/akun ke data_pengguna.json & aktifkan desktop pet
  app.post(["/simpan", "/save", "/simpan-profil"], (req, res) => {
    const data = req.body || {};
    if (Object.keys(data).length > 0) {
      simpanProfilKeJson(data);
    }

    perbaruiStatePet(data);

    if (data.enabled === false) {
      petState.aktif = false;
      if (typeof callbacks.onTutupPet === "function") {
        callbacks.onTutupPet();
      }
    } else {
      petState.aktif = true;
      if (typeof callbacks.onAktifkanPet === "function") {
        callbacks.onAktifkanPet({ ...petState });
      }
    }

    res.json({
      status: "ok",
      desktop_pet_aktif: petState.aktif,
      pet: petState.pet,
      petName: petState.petName,
    });
  });

  // Sinkronisasi real-time dari Halaman3.html (ganti hewan, nama, atau tampil/sembunyi)
  app.post(["/aktifkan-pet", "/sync-pet"], (req, res) => {
    const data = req.body || {};
    perbaruiStatePet(data);

    if (data.enabled === false) {
      petState.aktif = false;
      if (typeof callbacks.onTutupPet === "function") {
        callbacks.onTutupPet();
      }
    } else {
      petState.aktif = true;
      if (typeof callbacks.onAktifkanPet === "function") {
        callbacks.onAktifkanPet({ ...petState });
      }
    }

    res.json({
      status: "ok",
      desktop_pet_aktif: petState.aktif,
      pet: petState.pet,
      petName: petState.petName,
    });
  });

  // Tutup desktop pet dari Hub
  app.post("/tutup-pet", (req, res) => {
    petState.aktif = false;
    if (typeof callbacks.onTutupPet === "function") {
      callbacks.onTutupPet();
    }
    res.json({ status: "ok", desktop_pet_aktif: false });
  });

  // Personal AI Chat
  app.post("/chat-pet", (req, res) => {
    const data = req.body || {};
    const pesan = String(data.pesan || "").toLowerCase().trim();
    const username = data.username || petState.username;
    const petName = data.petName || petState.petName;
    const pet = normalisasiPet(data.pet, petState.pet);

    const suaraKhas = {
      kucing: "Meow~",
      anjing: "Guk!",
      bebek: "Kwek~",
      monyet: "Uh-ah!",
    }[pet] || "Halo!";

    let ekspresi = "cool";
    let balasan = "";

    if (["capek", "lelah", "bosan", "ngantuk", "penat"].some((k) => pesan.includes(k))) {
      ekspresi = "info1";
      balasan = `${suaraKhas} Kalau mata sudah lelah ${username}, istirahat 5 menit dari layar dulu ya. ${petName} jagain di sini!`;
    } else if (["scroll", "tiktok", "reels", "shorts", "ig", "youtube", "godaan"].some((k) => pesan.includes(k))) {
      ekspresi = "marah";
      balasan = `${suaraKhas} Eits, tahan dulu jarinya ${username}! Ingat target fokusmu hari ini bersama ${petName}.`;
    } else if (["semangat", "berhasil", "selesai", "fokus", "mantap"].some((k) => pesan.includes(k))) {
      ekspresi = "senang";
      balasan = `${suaraKhas} Keren banget ${username}! ${petName} bangga kamu bisa pegang kendali layarmu sendiri.`;
    } else {
      const pilihan = [
        `${suaraKhas} ${petName} siap menemani! Fokus satu hal dulu ya ${username}.`,
        `${suaraKhas} Tarik napas sebentar ${username}, kamu pasti bisa menuntaskan targetmu hari ini.`,
        `${suaraKhas} Jangan sampai waktu terbuang buat scroll tanpa arah ya ${username}!`,
      ];
      balasan = pilihan[Math.floor(Math.random() * pilihan.length)];
    }

    res.json({ balasan, ekspresi });
  });

  return new Promise((resolve) => {
    const server = app.listen(PORT, "127.0.0.1", () => {
      console.log(`Server JS aktif di http://127.0.0.1:${PORT}`);
      resolve(server);
    });
  });
}

if (require.main === module) {
  startServer().then(() => {
    const url = `http://127.0.0.1:${PORT}`;
    console.log(`Buka di browser (Chrome dengan ekstensi terpasang): ${url}`);
    const { exec } = require("child_process");
    const cmd =
      process.platform === "win32"
        ? `start "" "${url}"`
        : process.platform === "darwin"
          ? `open "${url}"`
          : `xdg-open "${url}"`;
    exec(cmd, () => {});
  });
}

module.exports = { startServer };
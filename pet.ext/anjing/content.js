(() => {
  if (window.__DOG_SWARM_INITIALIZED__) return;
  window.__DOG_SWARM_INITIALIZED__ = true;

  // ===========================================================================
  // KONFIGURASI OTOMATIS SEIRING WAKTU (BISA DIUBAH SESUAI KEBUTUHAN)
  // ===========================================================================
  const AUTO_PHASE_INTERVAL_SECONDS = 35; // Naik fase (+1 anjing) tiap 35 detik (maks 5 anjing)
  const AUTO_PULL_INTERVAL_SECONDS = 20;  // Otomatis munculkan soal / gambar / note tiap 20 detik
  const MAX_AUTO_PHASE_LEVEL = 5;         // Sesuai 5 tipe anjing di DOG_PROFILES

  // ===========================================================================
  // 5 TIPE & WARNA ANJING (ANJING 1 - 5 BEDA TIPE, WARNA, KECEPATAN & GERAK)
  // ===========================================================================
  const DOG_PROFILES = [
    {
      slot: 1,
      breed: "Golden Retriever",
      default_name: "Bruno",
      coat_main: "#eab308",
      coat_dark: "#ca8a04",
      coat_light: "#fef08a",
      ear_color: "#b45309",
      collar_color: "#ef4444",
      base_speed: 2.65,
      move_style: "lope_trotting",
      weights: { sit: 0.24, run: 0.26, hop: 0.28, fly: 0.22 },
      pull_styles: ["walk", "hop", "fly"],
      base_prank: 0.05,
      throw_accuracy: 0.62,
    },
    {
      slot: 2,
      breed: "Husky",
      default_name: "Koda",
      coat_main: "#64748b",
      coat_dark: "#334155",
      coat_light: "#f8fafc",
      ear_color: "#1e293b",
      collar_color: "#38bdf8",
      base_speed: 3.65,
      move_style: "sprint_zigzag",
      weights: { sit: 0.08, run: 0.48, hop: 0.24, fly: 0.20 },
      pull_styles: ["run", "hop", "fly"],
      base_prank: 0.10,
      throw_accuracy: 0.55,
    },
    {
      slot: 3,
      breed: "Corgi",
      default_name: "Mochi",
      coat_main: "#f97316",
      coat_dark: "#c2410c",
      coat_light: "#fff7ed",
      ear_color: "#ea580c",
      collar_color: "#22c55e",
      base_speed: 2.15,
      move_style: "waddle_hop",
      weights: { sit: 0.22, run: 0.16, hop: 0.46, fly: 0.16 },
      pull_styles: ["hop", "walk", "run"],
      base_prank: 0.06,
      throw_accuracy: 0.48,
    },
    {
      slot: 4,
      breed: "Doberman",
      default_name: "Rex",
      coat_main: "#1e293b",
      coat_dark: "#0f172a",
      coat_light: "#d97706",
      ear_color: "#090d16",
      collar_color: "#f59e0b",
      base_speed: 4.15,
      move_style: "stalk_pounce",
      weights: { sit: 0.10, run: 0.46, hop: 0.20, fly: 0.24 },
      pull_styles: ["run", "fly", "walk"],
      base_prank: 0.13,
      throw_accuracy: 0.72,
    },
    {
      slot: 5,
      breed: "Poodle Putih",
      default_name: "Boba",
      coat_main: "#f1f5f9",
      coat_dark: "#cbd5e1",
      coat_light: "#ffffff",
      ear_color: "#e2e8f0",
      collar_color: "#a855f7",
      base_speed: 3.05,
      move_style: "prance_glide",
      weights: { sit: 0.16, run: 0.22, hop: 0.22, fly: 0.40 },
      pull_styles: ["fly", "hop", "walk"],
      base_prank: 0.07,
      throw_accuracy: 0.58,
    },
  ];

  const ANGRY_PHOTOS = ["Anjing1.png", "Anjing3.png", "Anjing8.png"];
  const CHILL_PHOTOS = ["Anjing2.png", "Anjing4.png", "Anjing5.png", "Anjing6.png", "Anjing7.png"];

  const SURVEY_REMINDERS = {
    "Focus on Work / Tasks": [
      {
        title: "Goal Reminder - Focus",
        w: 268,
        h: 152,
        text: "🎯 YOUR GOAL: STAY FOCUSED\n--------------------------\nTake a deep breath and\nfinish one key task first!",
      },
      {
        title: "Priority Check - Dog",
        w: 264,
        h: 148,
        text: "🐾 QUICK CHECK-IN\n--------------------------\nStay hydrated and keep\nyour focus sharp!",
      },
    ],
    "Studying / Exams": [
      {
        title: "Goal Reminder - Study",
        w: 266,
        h: 152,
        text: "📚 YOUR GOAL: STUDY TIME\n--------------------------\nOpen your notes and knock\nout one topic at a time!",
      },
    ],
    "Protect Eye Health": [
      {
        title: "Goal Reminder - Eye Care",
        w: 268,
        h: 152,
        text: "👀 YOUR GOAL: EYE HEALTH\n--------------------------\nFollow the 20-20-20 rule:\nLook 20 ft away for 20 sec\nand blink your eyes now!",
      },
    ],
    "Sleep Earlier": [
      {
        title: "Goal Reminder - Sleep",
        w: 266,
        h: 152,
        text: "🌙 YOUR GOAL: SLEEP EARLY\n--------------------------\nDon't stay up too late!\nStart winding down so you\nwake up refreshed tomorrow.",
      },
    ],
  };

  const QUIZ_SUBJECT_STYLES = {
    Math: { border: "#4f46e5", header: "#eef2ff", title: "#1e1b4b", accent: "#4f46e5", icon: "🧮" },
    Science: { border: "#059669", header: "#ecfdf5", title: "#064e3b", accent: "#059669", icon: "🔬" },
    Geography: { border: "#0284c7", header: "#e0f2fe", title: "#0c4a6e", accent: "#0284c7", icon: "🌍" },
    English: { border: "#9333ea", header: "#faf5ff", title: "#581c87", accent: "#9333ea", icon: "📖" },
    History: { border: "#d97706", header: "#fffbeb", title: "#78350f", accent: "#d97706", icon: "🏛️" },
    Logic: { border: "#0d9488", header: "#f0fdfa", title: "#134e4a", accent: "#0d9488", icon: "🧩" },
  };

  const AGE_QUIZ_BANKS = {
    Science: {
      7: [["Which star gives Earth\nlight and warmth?", "The Sun", "The Moon"], ["Which animal is a\nloyal pet?", "Dog", "Shark"]],
      9: [["What gas do dogs & humans\nbreathe in to live?", "Oxygen", "Helium"], ["How many legs does\na dog have?", "4 legs", "6 legs"]],
      12: [["Which planet is known\nas the Red Planet?", "Mars", "Venus"], ["What force pulls a thrown\nball back down?", "Gravity", "Magnetism"]],
      15: [["What is the chemical\nsymbol for Gold?", "Au", "Ag"], ["What is the pH value\nof pure neutral water?", "7", "2"]],
      18: [["Which subatomic particle\nhas a negative charge?", "Electron", "Proton"], ["In DNA, Adenine (A)\nalways pairs with?", "Thymine (T)", "Guanine (G)"]],
      99: [["Speed of light in vacuum\nis approximately?", "3 × 10⁸ m/s", "3 × 10⁵ m/s"], ["Which lobe of the brain\nprocesses vision?", "Occipital", "Temporal"]],
    },
    Geography: {
      7: [["What color is most of\nEarth seen from space?", "Blue", "Purple"], ["Where does the Sun\nrise every morning?", "East", "North"]],
      9: [["What is the largest\nocean on Earth?", "Pacific Ocean", "Indian Ocean"], ["How many continents\nare there on Earth?", "7", "12"]],
      12: [["What is the capital\ncity of Indonesia?", "Jakarta", "Surabaya"], ["Which is the longest\nriver in Africa?", "Nile River", "Amazon River"]],
      15: [["Which country has the\nlargest land area?", "Russia", "Canada"], ["What imaginary line sits\nat 0° latitude?", "Equator", "Prime Meridian"]],
      18: [["Which strait separates\nSumatra and Java?", "Sunda Strait", "Malacca Strait"], ["The Andes mountain range\nis on which continent?", "South America", "Europe"]],
      99: [["Which tectonic boundary\nforms mid-ocean ridges?", "Divergent", "Transform"], ["Which atmospheric layer\ncontains the ozone layer?", "Stratosphere", "Troposphere"]],
    },
    English: {
      7: [["What is the opposite\nof 'FAST'?", "Slow", "Loud"], ["One bone, two ...?", "Bones", "Boneses"]],
      9: [["What is a synonym\nof 'HAPPY'?", "Glad", "Angry"], ["Past tense of the verb\n'RUN' is?", "Ran", "Runned"]],
      12: [["Which word is a VERB?", "Fetch", "Bright"], ["Antonym of 'ANCIENT'\nis?", "Modern", "Old"]],
      15: [["Synonym of 'ABUNDANT'\nis?", "Plentiful", "Scarce"], ["Antonym of 'TRANSPARENT'\nis?", "Opaque", "Clear"]],
      18: [["Meaning of the idiom\n'Break the ice'?", "Start a chat", "Freeze water"], ["Synonym of 'EPHEMERAL'\nis?", "Short-lived", "Permanent"]],
      99: [["Meaning of 'UBIQUITOUS'?", "Everywhere", "Very rare"], ["Synonym of 'EQUIVOCAL'?", "Ambiguous", "Certain"]],
    },
    History: {
      7: [["Who were the giant\nreptiles from long ago?", "Dinosaurs", "Robots"], ["Where did kings and\nqueens often live?", "Castles", "Airports"]],
      9: [["Who invented the light\nbulb widely used in homes?", "Thomas Edison", "Isaac Newton"], ["In which country were\nthe Great Pyramids built?", "Egypt", "Italy"]],
      12: [["Indonesia declared\nindependence in what year?", "1945", "1950"], ["Who was Indonesia's\nfirst president?", "Soekarno", "Habibie"]],
      15: [["In what year did World\nWar II officially end?", "1945", "1939"], ["Sumpah Pemuda (Youth\nPledge) happened in?", "1928", "1945"]],
      18: [["The Berlin Wall fell in\nwhich year?", "1989", "1975"], ["Which ancient kingdom\nwas led by Hayam Wuruk?", "Majapahit", "Sriwijaya"]],
      99: [["The Bretton Woods system\nwas established in?", "1944", "1919"], ["The Meiji Restoration in\nJapan began in?", "1868", "1815"]],
    },
    Logic: {
      7: [["Which one does NOT\nbelong: Dog, Cat, Car?", "Car", "Cat"], ["What comes next:\n2, 4, 6, ...?", "8", "7"]],
      9: [["Which weighs more:\n1 kg iron or 1 kg cotton?", "Same weight", "1 kg iron"], ["What comes next:\n5, 10, 15, 20, ...?", "25", "30"]],
      12: [["Next in Fibonacci:\n1, 1, 2, 3, 5, ...?", "8", "7"], ["What has keys that\ncan't open any lock?", "A keyboard", "A padlock"]],
      15: [["Next in pattern:\n3, 6, 12, 24, ...?", "48", "36"], ["Which month of the year\nhas 28 days?", "All of them", "Only February"]],
      18: [["Binary 1010 in decimal\nequals?", "10", "12"], ["In a race you pass 2nd\nplace. What place are you?", "2nd place", "1st place"]],
      99: [["Time complexity of\nbinary search is?", "O(log n)", "O(n²)"], ["Which data structure\nis FIFO (First-In First-Out)?", "Queue", "Stack"]],
    },
  };

  const ENGLISH_JOKES = [
    {
      title: "Dog Joke - Notepad",
      w: 225,
      h: 185,
      text: "WHAT DO YOU CALL\nA COLD DOG?\n--------------\n\nA chili dog!\n\nWoof! Time for\na quick stretch.",
    },
    {
      title: "Riddle - Notepad",
      w: 225,
      h: 175,
      text: "WHAT HAS FOUR LEGS\nAND NEVER BARKS?\n--------------\nA desk chair!\nTake a short break.",
    },
    {
      title: "Ball Dodge - Notepad",
      w: 244,
      h: 172,
      text: "BALL TOSS GAME!\n-----------------\nGrab & throw the mini ball!\nDogs will bite it & throw\nit back at your cursor!",
    },
    {
      title: "Bone Fetch - Notepad",
      w: 240,
      h: 165,
      text: "FETCH THE BONE!\n-----------------\nGrab & throw the bone\nanywhere with your cursor\nand watch dogs chase it!",
    },
    {
      title: "Focus Paw - Notepad",
      w: 236,
      h: 168,
      text: "PAWS FOR FOCUS\n-----------------\nFinish one small task\nbefore scrolling again.\nYou got this!",
    },
  ];

  const COMPANION_GREETINGS = [
    {
      title: "Hi Friend! - Dog",
      w: 274,
      h: 166,
      text: "Woof! 🐶 Grab & throw the\nmini balls or bone! Dogs will\nbite the ball & throw it back\nat your cursor (Hit or Miss!)",
    },
    {
      title: "Desktop Buddy - Dog",
      w: 268,
      h: 158,
      text: "Hey there! 5 unique dog\nbreeds & speeds await.\nRight-click any dog to\nrename it anytime!",
    },
  ];

  function getAssetUrl(filename) {
    try {
      if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.getURL) {
        return chrome.runtime.getURL(`img/${filename}`);
      }
    } catch (_) {}
    return `img/${filename}`;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function randUniform(min, max) {
    return Math.random() * (max - min) + min;
  }

  function randChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function weightedChoice(items, weights) {
    const total = weights.reduce((s, w) => s + Math.max(0, w), 0);
    if (total <= 0) return randChoice(items);
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i++) {
      r -= Math.max(0, weights[i]);
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getMoodTier(mood) {
    if (mood <= -51.0) return "angry";
    if (mood <= -1.0) return "grumpy";
    if (mood <= 50.0) return "neutral";
    return "happy";
  }

  function getAgeLevelLabel(age) {
    if (age <= 7) return "Grade 1 Elementary";
    if (age <= 9) return "Grade 2-3 Elementary";
    if (age <= 12) return "Grade 4-6 Elementary";
    if (age <= 15) return "Middle School";
    if (age <= 18) return "High School";
    return "University";
  }

  function getUserProfile(age) {
    const a = Math.max(6, Math.min(99, parseInt(age, 10) || 15));
    if (a < 12) {
      return { age: a, category: "Kids (< 12 yrs)", grayscale_enabled: false, chaos_enabled: false };
    }
    if (a <= 20) {
      return { age: a, category: "Teens (12 - 20 yrs)", grayscale_enabled: true, chaos_enabled: true };
    }
    return { age: a, category: "Adults (> 20 yrs)", grayscale_enabled: true, chaos_enabled: true };
  }

  function makeWrongInt(correct, minVal = null, offsets = [-4, -3, -2, -1, 1, 2, 3, 4]) {
    const cands = [];
    for (const off of offsets) {
      const val = correct + off;
      if (val !== correct && (minVal === null || val >= minVal)) cands.push(val);
    }
    return cands.length > 0 ? randChoice(cands) : correct + 1;
  }

  function generateMathOnly(age) {
    let q = "";
    let ans = 0;
    let wrong = 1;
    if (age <= 7) {
      const a = randInt(1, 10);
      const b = randInt(1, 9);
      ans = a + b;
      q = `What is:\n${a} + ${b} = ?`;
      wrong = makeWrongInt(ans, 0, [-3, -2, -1, 1, 2, 3]);
    } else if (age <= 9) {
      const a = randInt(2, 9);
      const b = randInt(2, 9);
      ans = a * b;
      q = `Multiply:\n${a} × ${b} = ?`;
      wrong = makeWrongInt(ans, 2, [-a, -2, 2, a]);
    } else if (age <= 12) {
      const a = randInt(4, 14);
      const b = randInt(2, 7);
      const c = randInt(2, 6);
      ans = a + b * c;
      q = `Order of operations:\n${a} + ${b} × ${c} = ?`;
      const alt = (a + b) * c;
      wrong = alt !== ans ? alt : ans + b;
    } else if (age <= 15) {
      const a = randInt(2, 7);
      ans = randInt(2, 12);
      const b = randInt(3, 15);
      q = `Solve for x:\n${a}x + ${b} = ${a * ans + b}`;
      wrong = makeWrongInt(ans, null, [-3, -2, -1, 1, 2, 3]);
    } else if (age <= 18) {
      const [base, exp] = randChoice([[2, 3], [2, 4], [3, 2], [3, 3], [5, 2]]);
      ans = exp;
      q = `Evaluate logarithm:\nlog_${base}(${Math.pow(base, exp)}) = ?`;
      wrong = makeWrongInt(ans, 1, [-2, -1, 1, 2]);
    } else {
      const b = randInt(2, 4);
      ans = Math.pow(b, 3);
      q = `Definite integral:\n∫[0 to ${b}] 3x² dx = ?`;
      wrong = 3 * b * b !== ans ? 3 * b * b : ans + b;
    }
    const ansStr = String(ans);
    let wrongStr = String(wrong);
    if (wrongStr === ansStr) wrongStr = String(ans + 1);
    return [q, ansStr, wrongStr];
  }

  function generateQuizQuestion(rawAge, excludeQuestion = null) {
    const age = Math.max(6, Math.min(99, parseInt(rawAge, 10) || 15));
    const level = getAgeLevelLabel(age);
    const tierKey = age <= 7 ? 7 : age <= 9 ? 9 : age <= 12 ? 12 : age <= 15 ? 15 : age <= 18 ? 18 : 99;
    const subjects = ["Math", "Science", "Geography", "English", "History", "Logic"];

    let q = "";
    let ansStr = "";
    let wrongStr = "";
    let subject = "Math";

    for (let i = 0; i < 8; i++) {
      subject = randChoice(subjects);
      if (subject === "Math") {
        [q, ansStr, wrongStr] = generateMathOnly(age);
      } else {
        [q, ansStr, wrongStr] = randChoice(AGE_QUIZ_BANKS[subject][tierKey]);
      }
      if (q !== excludeQuestion) break;
    }

    let optA, optB, correctKey;
    if (Math.random() < 0.5) {
      optA = ansStr;
      optB = wrongStr;
      correctKey = "A";
    } else {
      optA = wrongStr;
      optB = ansStr;
      correctKey = "B";
    }

    return { subject, level, age, question: q, A: optA, B: optB, correct: correctKey };
  }

  // ===========================================================================
  // OVERLAY & KURSOR PALSU
  // ===========================================================================
  const rootOverlay = document.createElement("div");
  rootOverlay.id = "anjing-swarm-overlay";
  Object.assign(rootOverlay.style, {
    position: "fixed",
    inset: "0",
    pointerEvents: "none",
    zIndex: "2147483645",
    overflow: "visible",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  });
  document.documentElement.appendChild(rootOverlay);

  const styleTag = document.createElement("style");
  styleTag.textContent = `
    html.anjing-cursor-hijacked, html.anjing-cursor-hijacked * {
      cursor: none !important;
      user-select: none !important;
    }
    #anjing-swarm-overlay.anjing-grayscale-active {
      filter: grayscale(var(--anjing-gray, 0));
    }
    #anjing-swarm-overlay * {
      box-sizing: border-box;
    }
  `;
  document.head.appendChild(styleTag);

  const fakeCursorEl = document.createElement("div");
  Object.assign(fakeCursorEl.style, {
    position: "fixed",
    left: "0px",
    top: "0px",
    width: "22px",
    height: "22px",
    pointerEvents: "none",
    zIndex: "2147483647",
    display: "none",
    filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.45))",
  });
  fakeCursorEl.innerHTML = `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M4 2L4 19L8.5 14.8L11.8 21.5L14.3 20.3L11 13.5L17.5 13.5L4 2Z"
            fill="#ffffff" stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>
  `;
  rootOverlay.appendChild(fakeCursorEl);

  function enableDraggableWindow(el, handleEl, getPos, setPos) {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    handleEl.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      if (e.target.closest("[data-no-drag='1']")) return;
      dragging = true;
      const pos = getPos();
      offsetX = e.clientX - pos.x;
      offsetY = e.clientY - pos.y;
      el.style.zIndex = String((Date.now() % 100000) + 120);
      e.preventDefault();
    });

    const onMove = (e) => {
      if (!dragging) return;
      setPos(e.clientX - offsetX, e.clientY - offsetY);
    };

    const onUp = () => {
      dragging = false;
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }

  // ===========================================================================
  // POP-UP CARDS: NOTEPAD, QUIZ MULTI-MAPEL, & PHOTO CARD
  // ===========================================================================
  class NotepadNote {
    constructor(parent, x, y, noteIdx, spec, onClose, accent = "#64748b", header = "#f1f5f9") {
      this.noteIdx = noteIdx;
      this.w = Math.round(spec.w);
      this.h = Math.round(spec.h);
      this.x = Number(x);
      this.y = Number(y);
      this.onClose = onClose;

      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        width: `${this.w}px`,
        height: `${this.h}px`,
        background: "#ffffff",
        border: `1px solid ${accent}`,
        boxShadow: "0 8px 20px rgba(15,23,42,0.22)",
        pointerEvents: "auto",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        userSelect: "none",
      });

      const topBar = document.createElement("div");
      Object.assign(topBar.style, {
        height: "28px",
        background: header,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 8px",
        cursor: "move",
        flexShrink: "0",
      });

      const leftWrap = document.createElement("div");
      Object.assign(leftWrap.style, { display: "flex", alignItems: "center", gap: "6px", overflow: "hidden" });

      const badge = document.createElement("span");
      Object.assign(badge.style, {
        width: "12px",
        height: "14px",
        background: "#38bdf8",
        border: "1px solid #0284c7",
        display: "inline-block",
        flexShrink: "0",
      });

      const titleEl = document.createElement("span");
      titleEl.textContent = spec.title;
      Object.assign(titleEl.style, {
        fontSize: "12px",
        fontWeight: "700",
        color: "#0f172a",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      });

      leftWrap.append(badge, titleEl);

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.textContent = "✕";
      closeBtn.setAttribute("data-no-drag", "1");
      Object.assign(closeBtn.style, {
        border: "none",
        background: "transparent",
        color: "#334155",
        fontSize: "12px",
        fontWeight: "bold",
        cursor: "pointer",
        padding: "2px 5px",
      });
      closeBtn.addEventListener("click", () => this.close());

      topBar.append(leftWrap, closeBtn);

      const menuBar = document.createElement("div");
      menuBar.textContent = "File    Edit    Format    View";
      Object.assign(menuBar.style, {
        height: "20px",
        lineHeight: "20px",
        padding: "0 10px",
        fontSize: "11px",
        color: "#475569",
        borderBottom: "1px solid #e2e8f0",
        whiteSpace: "pre",
        flexShrink: "0",
      });

      const body = document.createElement("div");
      body.textContent = spec.text;
      Object.assign(body.style, {
        padding: "8px 12px",
        fontFamily: "Consolas, 'Courier New', monospace",
        fontSize: "12px",
        lineHeight: "1.35",
        color: "#1e293b",
        whiteSpace: "pre-wrap",
        overflowY: "auto",
        flex: "1",
      });

      this.el.append(topBar, menuBar, body);
      parent.appendChild(this.el);

      this._cleanupDrag = enableDraggableWindow(
        this.el,
        topBar,
        () => ({ x: this.x, y: this.y }),
        (nx, ny) => this.setPos(nx, ny)
      );

      this.setPos(this.x, this.y);
    }

    getRect(pad = 0) {
      return [this.x - pad, this.y - pad, this.x + this.w + pad, this.y + this.h + pad];
    }

    setPos(x, y) {
      this.x = Number(x);
      this.y = Number(y);
      this.el.style.transform = `translate3d(${Math.round(this.x)}px, ${Math.round(this.y)}px, 0)`;
    }

    close() {
      if (this.onClose) this.onClose(this);
      if (this._cleanupDrag) this._cleanupDrag();
      this.el.remove();
    }
  }

  class MathNotepad {
    constructor(parent, x, y, age, ownerDog, onClose, onWrong) {
      this.w = 292;
      this.h = 212;
      this.x = Number(x);
      this.y = Number(y);
      this.age = age;
      this.ownerDog = ownerDog;
      this.onClose = onClose;
      this.onWrong = onWrong;
      this.lockedInput = false;
      this.feedbackText = "";
      this.feedbackColor = "#64748b";
      this.qData = generateQuizQuestion(this.age);

      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        width: `${this.w}px`,
        height: `${this.h}px`,
        background: "#ffffff",
        border: "2px solid #4f46e5",
        boxShadow: "0 10px 24px rgba(79,70,229,0.28)",
        pointerEvents: "auto",
        display: "flex",
        flexDirection: "column",
        userSelect: "none",
      });

      this.headerEl = document.createElement("div");
      Object.assign(this.headerEl.style, {
        height: "28px",
        background: "#eef2ff",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 10px",
        cursor: "move",
        flexShrink: "0",
      });

      this.titleEl = document.createElement("span");
      Object.assign(this.titleEl.style, { fontSize: "12px", fontWeight: "bold", color: "#1e1b4b" });

      this.lockEl = document.createElement("span");
      this.lockEl.textContent = "🔒";
      this.lockEl.setAttribute("data-no-drag", "1");
      this.lockEl.style.cursor = "pointer";
      this.lockEl.addEventListener("click", () => this.onBlockedClose());

      this.headerEl.append(this.titleEl, this.lockEl);

      this.subEl = document.createElement("div");
      Object.assign(this.subEl.style, {
        height: "22px",
        lineHeight: "22px",
        padding: "0 10px",
        fontSize: "11px",
        fontWeight: "bold",
        borderBottom: "1px solid #e2e8f0",
        flexShrink: "0",
      });

      this.qEl = document.createElement("div");
      Object.assign(this.qEl.style, {
        flex: "1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "6px 12px",
        fontFamily: "Consolas, 'Courier New', monospace",
        fontSize: "13px",
        fontWeight: "bold",
        color: "#0f172a",
        whiteSpace: "pre-wrap",
      });

      const btnRow = document.createElement("div");
      Object.assign(btnRow.style, { display: "flex", gap: "12px", padding: "0 14px 6px 14px", height: "46px" });

      this.btnA = this._createBtn("A");
      this.btnB = this._createBtn("B");
      btnRow.append(this.btnA, this.btnB);

      this.footEl = document.createElement("div");
      Object.assign(this.footEl.style, { height: "22px", lineHeight: "20px", textAlign: "center", fontSize: "11px", fontWeight: "bold" });

      this.el.append(this.headerEl, this.subEl, this.qEl, btnRow, this.footEl);
      this.el.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        this.onBlockedClose();
      });

      parent.appendChild(this.el);

      this._cleanupDrag = enableDraggableWindow(
        this.el,
        this.headerEl,
        () => ({ x: this.x, y: this.y }),
        (nx, ny) => this.setPos(nx, ny)
      );

      this._render();
      this.setPos(this.x, this.y);
    }

    _createBtn(key) {
      const btn = document.createElement("button");
      btn.type = "button";
      Object.assign(btn.style, {
        flex: "1",
        height: "38px",
        border: "2px solid #94a3b8",
        background: "#f1f5f9",
        color: "#0f172a",
        fontSize: "12px",
        fontWeight: "bold",
        cursor: "pointer",
        transition: "all 0.12s ease",
      });
      btn.addEventListener("mouseenter", () => {
        if (!this.lockedInput) {
          const st = QUIZ_SUBJECT_STYLES[this.qData.subject] || QUIZ_SUBJECT_STYLES.Math;
          btn.style.background = st.accent;
          btn.style.color = "#ffffff";
          btn.style.borderColor = st.border;
        }
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.background = "#f1f5f9";
        btn.style.color = "#0f172a";
        btn.style.borderColor = "#94a3b8";
      });
      btn.addEventListener("click", () => {
        if (!this.lockedInput) this._checkAnswer(key);
      });
      return btn;
    }

    onBlockedClose() {
      if (this.lockedInput) return;
      this.feedbackText = "🔒 Solve A or B to close!";
      this.feedbackColor = "#ea580c";
      this._render();
    }

    _checkAnswer(choice) {
      this.lockedInput = true;
      if (choice === this.qData.correct) {
        this.feedbackText = "✅ Correct! Closing...";
        this.feedbackColor = "#16a34a";
        this.el.style.borderColor = "#16a34a";
        this._render();
        if (this.ownerDog) this.ownerDog.changeMood(+15.0);
        setTimeout(() => this.forceClose(), 400);
      } else {
        this.feedbackText = "❌ Wrong! Dog is growling!";
        this.feedbackColor = "#dc2626";
        this.el.style.borderColor = "#dc2626";
        this._render();
        if (this.onWrong) this.onWrong(this.ownerDog);
        setTimeout(() => {
          const prevQ = this.qData?.question || null;
          this.qData = generateQuizQuestion(this.age, prevQ);
          this.lockedInput = false;
          this.feedbackText = "Try this one! (A or B)";
          this.feedbackColor = "#dc2626";
          const st = QUIZ_SUBJECT_STYLES[this.qData.subject] || QUIZ_SUBJECT_STYLES.Math;
          this.el.style.borderColor = st.border;
          this._render();
        }, 800);
      }
    }

    _render() {
      const subj = this.qData.subject || "Math";
      const st = QUIZ_SUBJECT_STYLES[subj] || QUIZ_SUBJECT_STYLES.Math;
      if (!this.lockedInput) this.el.style.borderColor = st.border;
      this.headerEl.style.background = st.header;
      this.titleEl.style.color = st.title;
      this.titleEl.textContent = `${st.icon} ${subj} Quiz - Notepad (Age ${this.qData.age})`;
      this.lockEl.style.color = st.accent;
      this.subEl.style.color = st.accent;
      this.subEl.textContent = `${subj}  •  ${this.qData.level}  |  Pick A or B`;
      this.qEl.textContent = this.qData.question;
      this.btnA.textContent = `A. ${this.qData.A}`;
      this.btnB.textContent = `B. ${this.qData.B}`;
      this.footEl.textContent = this.feedbackText || "Wrong answer = Angry Dog!";
      this.footEl.style.color = this.feedbackColor;
    }

    getRect(pad = 0) {
      return [this.x - pad, this.y - pad, this.x + this.w + pad, this.y + this.h + pad];
    }

    setPos(x, y) {
      this.x = Number(x);
      this.y = Number(y);
      this.el.style.transform = `translate3d(${Math.round(this.x)}px, ${Math.round(this.y)}px, 0)`;
    }

    forceClose() {
      if (this.onClose) this.onClose(this);
      if (this._cleanupDrag) this._cleanupDrag();
      this.el.remove();
    }
  }

  class PhotoCard {
    constructor(parent, x, y, filename, isAngryPhoto, cardW, cardH, onClose) {
      this.filename = filename;
      this.w = Math.round(cardW);
      this.h = Math.round(cardH);
      this.x = Number(x);
      this.y = Number(y);
      this.onClose = onClose;

      const borderCol = isAngryPhoto ? "#ef4444" : "#38bdf8";
      const headerBg = isAngryPhoto ? "#fee2e2" : "#e0f2fe";
      const titleFg = isAngryPhoto ? "#991b1b" : "#075985";
      const titleText = isAngryPhoto ? `💢 Angry Snap - ${filename}` : `🐶 Chill Snap - ${filename}`;

      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        width: `${this.w}px`,
        height: `${this.h}px`,
        background: "#ffffff",
        border: `2px solid ${borderCol}`,
        boxShadow: "0 8px 20px rgba(15,23,42,0.24)",
        pointerEvents: "auto",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        userSelect: "none",
      });

      const header = document.createElement("div");
      Object.assign(header.style, {
        height: "28px",
        background: headerBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 8px",
        cursor: "move",
        flexShrink: "0",
      });

      const titleSpan = document.createElement("span");
      titleSpan.textContent = titleText;
      Object.assign(titleSpan.style, {
        fontSize: "11px",
        fontWeight: "bold",
        color: titleFg,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      });

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.textContent = "✕";
      closeBtn.setAttribute("data-no-drag", "1");
      Object.assign(closeBtn.style, {
        border: "none",
        background: "transparent",
        color: titleFg,
        fontSize: "12px",
        fontWeight: "bold",
        cursor: "pointer",
        padding: "2px 5px",
      });
      closeBtn.addEventListener("click", () => this.close());

      header.append(titleSpan, closeBtn);

      const content = document.createElement("div");
      Object.assign(content.style, {
        flex: "1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "6px",
        overflow: "hidden",
      });

      const img = document.createElement("img");
      img.src = getAssetUrl(filename);
      img.alt = filename;
      img.draggable = false;
      Object.assign(img.style, {
        maxWidth: `${this.w - 16}px`,
        maxHeight: `${this.h - 44}px`,
        objectFit: "contain",
        display: "block",
      });

      img.onerror = () => {
        content.innerHTML = `<div style="color:#dc2626;font-size:12px;font-weight:bold;text-align:center;">Missing:<br>img/${filename}</div>`;
      };

      content.appendChild(img);
      this.el.append(header, content);
      parent.appendChild(this.el);

      this._cleanupDrag = enableDraggableWindow(
        this.el,
        header,
        () => ({ x: this.x, y: this.y }),
        (nx, ny) => this.setPos(nx, ny)
      );

      this.setPos(this.x, this.y);
    }

    getRect(pad = 0) {
      return [this.x - pad, this.y - pad, this.x + this.w + pad, this.y + this.h + pad];
    }

    setPos(x, y) {
      this.x = Number(x);
      this.y = Number(y);
      this.el.style.transform = `translate3d(${Math.round(this.x)}px, ${Math.round(this.y)}px, 0)`;
    }

    close() {
      if (this.onClose) this.onClose(this);
      if (this._cleanupDrag) this._cleanupDrag();
      this.el.remove();
    }
  }

  // ===========================================================================
  // TULANG PERMANEN
  // ===========================================================================
  class BoneItem {
    constructor(manager, spawnX = null, spawnY = null) {
      this.mgr = manager;
      this.sw = manager.sw;
      this.sh = manager.sh;
      this.w = 54;
      this.h = 42;
      this.cx = 27.0;
      this.cy = 21.0;

      this.x = Number(spawnX !== null ? spawnX : randInt(140, Math.max(200, this.sw - 200)));
      this.y = Number(spawnY !== null ? spawnY : randInt(140, Math.max(200, this.sh - 200)));
      this.vx = 0.0;
      this.vy = 0.0;
      this.spin = 0.0;
      this.angle = randUniform(-0.35, 0.35);
      this.dragHistory = [];

      this.state = "ground";
      this.takenBy = null;
      this.stealCooldown = 0.0;
      this.idleNudgeTimer = randUniform(180, 320);
      this.alive = true;

      this.canvas = document.createElement("canvas");
      this.canvas.width = this.w;
      this.canvas.height = this.h;
      Object.assign(this.canvas.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        width: `${this.w}px`,
        height: `${this.h}px`,
        pointerEvents: "auto",
        cursor: "grab",
        userSelect: "none",
      });
      this.ctx = this.canvas.getContext("2d");
      rootOverlay.appendChild(this.canvas);

      this._onMouseDown = (e) => {
        if (e.button !== 0 || !this.alive) return;
        if (this.takenBy !== null) {
          this.takenBy.releaseTakenBone();
          this.takenBy = null;
        }
        this.state = "held";
        this.vx = 0.0;
        this.vy = 0.0;
        this.canvas.style.cursor = "grabbing";
        this.canvas.style.zIndex = "520";
        this.dragHistory = [[e.clientX, e.clientY, performance.now() / 1000]];
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this._moveEl();
        this.mgr.alertDogsForBone(this);
        e.preventDefault();
      };

      this._onMouseMove = (e) => {
        if (!this.alive || this.state !== "held") return;
        this.dragHistory.push([e.clientX, e.clientY, performance.now() / 1000]);
        if (this.dragHistory.length > 6) this.dragHistory.shift();
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this.angle += 0.22;
        this._moveEl();
      };

      this._onMouseUp = () => {
        if (!this.alive || this.state !== "held") return;
        this.canvas.style.cursor = "grab";
        let vx = randUniform(-5.5, 5.5);
        let vy = randUniform(-5.5, -2.0);
        if (this.dragHistory.length >= 2) {
          const [x0, y0, t0] = this.dragHistory[0];
          const [x1, y1, t1] = this.dragHistory[this.dragHistory.length - 1];
          const dt = Math.max(0.016, t1 - t0);
          const cvx = ((x1 - x0) / dt) * 0.05;
          const cvy = ((y1 - y0) / dt) * 0.05;
          if (Math.hypot(cvx, cvy) > 1.2) {
            vx = cvx;
            vy = cvy;
          }
        }
        const spd = Math.hypot(vx, vy);
        if (spd > 24.0) {
          vx *= 24.0 / spd;
          vy *= 24.0 / spd;
        }
        this.vx = vx;
        this.vy = vy;
        this.spin = vx >= 0 ? 0.24 : -0.24;
        this.state = "thrown";
        this.mgr.alertDogsForBone(this);
      };

      this.canvas.addEventListener("mousedown", this._onMouseDown);
      window.addEventListener("mousemove", this._onMouseMove);
      window.addEventListener("mouseup", this._onMouseUp);

      this._moveEl();
      this.draw();
    }

    _moveEl() {
      this.canvas.style.transform = `translate3d(${Math.round(this.x)}px, ${Math.round(this.y)}px, 0)`;
    }

    centerWorld() {
      return [this.x + this.cx, this.y + this.cy];
    }

    attachToDogMouth(dog) {
      const prevDog = this.takenBy;
      if (prevDog !== null && prevDog !== dog) {
        prevDog.onBoneStolenBy(dog);
      }
      this.state = "taken";
      this.takenBy = dog;
      this.stealCooldown = 28.0;
      this.vx = 0.0;
      this.vy = 0.0;
      this.canvas.style.zIndex = "510";
    }

    dropToGround(tossVx = 0.0, tossVy = 0.0) {
      this.takenBy = null;
      this.vx = tossVx;
      this.vy = tossVy;
      if (Math.hypot(tossVx, tossVy) > 1.0) {
        this.state = "thrown";
        this.spin = tossVx >= 0 ? 0.18 : -0.18;
      } else {
        this.state = "ground";
      }
    }

    tossRandom() {
      if (this.takenBy !== null) {
        this.takenBy.releaseTakenBone();
        this.takenBy = null;
      }
      const ang = randUniform(0, Math.PI * 2);
      const spd = randUniform(9.5, 14.5);
      this.vx = Math.cos(ang) * spd;
      this.vy = Math.sin(ang) * spd;
      this.spin = this.vx >= 0 ? 0.22 : -0.22;
      this.state = "thrown";
      this.mgr.alertDogsForBone(this);
    }

    update(step) {
      if (!this.alive) return;
      this.sw = this.mgr.sw;
      this.sh = this.mgr.sh;
      if (this.stealCooldown > 0.0) {
        this.stealCooldown = Math.max(0.0, this.stealCooldown - step);
      }

      if (this.state === "ground") {
        this.idleNudgeTimer -= step;
        if (this.idleNudgeTimer <= 0) {
          this.idleNudgeTimer = randUniform(240, 420);
          const ang = randUniform(0, Math.PI * 2);
          const spd = randUniform(6.5, 10.5);
          this.vx = Math.cos(ang) * spd;
          this.vy = Math.sin(ang) * spd;
          this.spin = this.vx >= 0 ? 0.16 : -0.16;
          this.state = "thrown";
          this.mgr.alertDogsForBone(this);
        }
      }

      if (this.state === "thrown") {
        this.x += this.vx * step;
        this.y += this.vy * step;
        this.vx *= Math.pow(0.96, step);
        this.vy *= Math.pow(0.96, step);
        this.angle += this.spin * step;
        this.spin *= Math.pow(0.965, step);

        const mx = 24.0;
        const my = 32.0;
        if (this.x < mx) {
          this.x = mx;
          this.vx = Math.abs(this.vx) * 0.78;
        } else if (this.x > this.sw - this.w - mx) {
          this.x = this.sw - this.w - mx;
          this.vx = -Math.abs(this.vx) * 0.78;
        }
        if (this.y < my) {
          this.y = my;
          this.vy = Math.abs(this.vy) * 0.78;
        } else if (this.y > this.sh - this.h - my) {
          this.y = this.sh - this.h - my;
          this.vy = -Math.abs(this.vy) * 0.78;
        }

        if (Math.hypot(this.vx, this.vy) < 0.75) {
          this.vx = 0.0;
          this.vy = 0.0;
          this.state = "ground";
        }
        this._moveEl();
      } else if (this.state === "taken") {
        const dog = this.takenBy;
        if (!dog || !this.mgr.dogs.includes(dog) || dog.state !== "carry_bone") {
          this.takenBy = null;
          this.state = "ground";
          return;
        }
        const [mx, my] = dog.mouthWorld();
        this.x = mx - this.cx;
        this.y = my - this.cy + 2.0;
        this.angle = dog.angle + Math.PI * 0.5;
        this._moveEl();
      }
    }

    draw() {
      if (!this.alive) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      const cx = this.cx;
      const cy = this.cy;
      const ca = Math.cos(this.angle);
      const sa = Math.sin(this.angle);

      const rot = (px, py) => [cx + px * ca - py * sa, cy + px * sa + py * ca];

      if (this.state !== "taken") {
        ctx.beginPath();
        ctx.ellipse(cx, cy + 13.5, 12, 3.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
        ctx.fill();
      }

      const s1 = rot(-10, 0);
      const s2 = rot(10, 0);
      ctx.beginPath();
      ctx.moveTo(s1[0], s1[1]);
      ctx.lineTo(s2[0], s2[1]);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(s1[0], s1[1]);
      ctx.lineTo(s2[0], s2[1]);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.stroke();

      for (const [kx, ky] of [[-11, -4.0], [-11, 4.0], [11, -4.0], [11, 4.0]]) {
        const kp = rot(kx, ky);
        ctx.beginPath();
        ctx.arc(kp[0], kp[1], 3.8, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }

    destroy() {
      this.alive = false;
      window.removeEventListener("mousemove", this._onMouseMove);
      window.removeEventListener("mouseup", this._onMouseUp);
      const idx = this.mgr.bones.indexOf(this);
      if (idx !== -1) this.mgr.bones.splice(idx, 1);
      this.canvas.remove();
    }
  }

  // ===========================================================================
  // 2 BOLA MINI
  // ===========================================================================
  class BallItem {
    constructor(manager, ballId, color = "#ef4444", accent = "#fca5a5", startX = null, startY = null) {
      this.mgr = manager;
      this.ballId = ballId;
      this.color = color;
      this.accent = accent;
      this.sw = manager.sw;
      this.sh = manager.sh;
      this.w = 46;
      this.h = 46;
      this.cx = 23.0;
      this.cy = 25.0;

      this.x = Number(startX !== null ? startX : randInt(140, Math.max(220, this.sw - 200)));
      this.y = Number(startY !== null ? startY : randInt(140, Math.max(220, this.sh - 220)));
      this.vx = 0.0;
      this.vy = 0.0;
      this.spin = randUniform(0, Math.PI);
      this.dragHistory = [];

      this.state = "idle";
      this.takenBy = null;
      this.stealCooldown = 0.0;
      this.userThrown = false;
      this.idleNudgeTimer = randUniform(150, 290);

      this.aimAtCursor = false;
      this.targetCursorPos = [0.0, 0.0];
      this.shotBanner = "";
      this.shotBannerColor = "#ffffff";
      this.shotBannerTimer = 0.0;

      this.alive = true;

      this.canvas = document.createElement("canvas");
      this.canvas.width = this.w;
      this.canvas.height = this.h;
      Object.assign(this.canvas.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        width: `${this.w}px`,
        height: `${this.h}px`,
        pointerEvents: "auto",
        cursor: "grab",
        userSelect: "none",
      });
      this.ctx = this.canvas.getContext("2d");
      rootOverlay.appendChild(this.canvas);

      this._onMouseDown = (e) => {
        if (e.button !== 0 || !this.alive) return;
        if (this.takenBy !== null) {
          this.takenBy.releaseTakenBall();
          this.takenBy = null;
        }
        this.state = "held";
        this.aimAtCursor = false;
        this.userThrown = false;
        this.vx = 0.0;
        this.vy = 0.0;
        this.canvas.style.cursor = "grabbing";
        this.canvas.style.zIndex = "520";
        this.dragHistory = [[e.clientX, e.clientY, performance.now() / 1000]];
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this._moveEl();
        this.mgr.alertDogsForBall(this, true);
        e.preventDefault();
      };

      this._onMouseMove = (e) => {
        if (!this.alive || this.state !== "held") return;
        this.dragHistory.push([e.clientX, e.clientY, performance.now() / 1000]);
        if (this.dragHistory.length > 6) this.dragHistory.shift();
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this.spin += 0.25;
        this._moveEl();
        this.mgr.holdBackPopupsWithBall(this);
      };

      this._onMouseUp = () => {
        if (!this.alive || this.state !== "held") return;
        this.canvas.style.cursor = "grab";
        let vx = randUniform(-6.0, 6.0);
        let vy = randUniform(-6.0, -2.0);
        if (this.dragHistory.length >= 2) {
          const [x0, y0, t0] = this.dragHistory[0];
          const [x1, y1, t1] = this.dragHistory[this.dragHistory.length - 1];
          const dt = Math.max(0.016, t1 - t0);
          const cvx = ((x1 - x0) / dt) * 0.052;
          const cvy = ((y1 - y0) / dt) * 0.052;
          if (Math.hypot(cvx, cvy) > 1.0) {
            vx = cvx;
            vy = cvy;
          }
        }
        const spd = Math.hypot(vx, vy);
        if (spd > 24.0) {
          vx *= 24.0 / spd;
          vy *= 24.0 / spd;
        }
        this.vx = vx;
        this.vy = vy;
        this.state = "rolling";
        this.userThrown = true;
        this.aimAtCursor = false;
        this.mgr.alertDogsForBall(this, true);
      };

      this.canvas.addEventListener("mousedown", this._onMouseDown);
      window.addEventListener("mousemove", this._onMouseMove);
      window.addEventListener("mouseup", this._onMouseUp);

      this._moveEl();
      this.draw();
    }

    _moveEl() {
      this.canvas.style.transform = `translate3d(${Math.round(this.x)}px, ${Math.round(this.y)}px, 0)`;
    }

    centerWorld() {
      return [this.x + this.cx, this.y + this.cy];
    }

    attachToDogMouth(dog) {
      const prevDog = this.takenBy;
      if (prevDog !== null && prevDog !== dog) {
        prevDog.onBallStolenBy(dog);
      }
      this.state = "taken";
      this.takenBy = dog;
      this.stealCooldown = 28.0;
      this.aimAtCursor = false;
      this.userThrown = false;
      this.vx = 0.0;
      this.vy = 0.0;
      this.canvas.style.zIndex = "510";
    }

    dropToGround(tossVx = 0.0, tossVy = 0.0) {
      this.takenBy = null;
      this.aimAtCursor = false;
      this.vx = tossVx;
      this.vy = tossVy;
      this.state = Math.hypot(tossVx, tossVy) > 0.8 ? "rolling" : "idle";
    }

    throwAtCursor(dog, cursorX, cursorY) {
      this.takenBy = null;
      this.userThrown = false;
      const [bx, by] = this.centerWorld();
      const dx = cursorX - bx;
      const dy = cursorY - by;
      const baseAngle = Math.atan2(dy, dx);

      const acc = dog.profile.throw_accuracy ?? 0.58;
      const willAimTrue = Math.random() < acc;
      const angle = willAimTrue
        ? baseAngle + randUniform(-0.04, 0.04)
        : baseAngle + randChoice([-1.0, 1.0]) * randUniform(0.35, 0.72);

      const spd = randUniform(13.5, 18.0);
      this.vx = Math.cos(angle) * spd;
      this.vy = Math.sin(angle) * spd;
      this.state = "rolling";
      this.aimAtCursor = true;
      this.targetCursorPos = [Number(cursorX), Number(cursorY)];
      this.canvas.style.zIndex = "520";
    }

    tossRandom() {
      if (this.takenBy !== null) {
        this.takenBy.releaseTakenBall();
        this.takenBy = null;
      }
      const ang = randUniform(0, Math.PI * 2);
      const spd = randUniform(9.0, 14.0);
      this.vx = Math.cos(ang) * spd;
      this.vy = Math.sin(ang) * spd;
      this.state = "rolling";
      this.userThrown = true;
      this.aimAtCursor = false;
      this.mgr.alertDogsForBall(this, true);
    }

    _triggerShotBanner(text, color) {
      this.shotBanner = text;
      this.shotBannerColor = color;
      this.shotBannerTimer = 38.0;
    }

    update(step) {
      if (!this.alive) return;
      this.sw = this.mgr.sw;
      this.sh = this.mgr.sh;
      if (this.stealCooldown > 0.0) {
        this.stealCooldown = Math.max(0.0, this.stealCooldown - step);
      }
      if (this.shotBannerTimer > 0.0) {
        this.shotBannerTimer = Math.max(0.0, this.shotBannerTimer - step);
        if (this.shotBannerTimer <= 0.0) this.shotBanner = "";
      }

      if (this.state === "idle") {
        this.idleNudgeTimer -= step;
        if (this.idleNudgeTimer <= 0) {
          this.idleNudgeTimer = randUniform(200, 360);
          const ang = randUniform(0, Math.PI * 2);
          const spd = randUniform(7.5, 12.0);
          this.vx = Math.cos(ang) * spd;
          this.vy = Math.sin(ang) * spd;
          this.state = "rolling";
          this.userThrown = true;
          this.aimAtCursor = false;
          this.mgr.alertDogsForBall(this, false);
        }
      }

      if (this.state === "rolling") {
        this.x += this.vx * step;
        this.y += this.vy * step;
        const friction = this.aimAtCursor ? 0.968 : 0.945;
        this.vx *= Math.pow(friction, step);
        this.vy *= Math.pow(friction, step);
        this.spin += Math.hypot(this.vx, this.vy) * 0.07 * step;

        if (this.aimAtCursor) {
          const px = this.mgr.mouseX;
          const py = this.mgr.mouseY;
          const [bx, by] = this.centerWorld();
          const distNow = Math.hypot(px - bx, py - by);

          if (distNow <= 28.0) {
            this.aimAtCursor = false;
            this._triggerShotBanner("HIT!", "#ef4444");
            const spd = Math.max(6.0, Math.hypot(this.vx, this.vy));
            const nx = this.vx / spd;
            const ny = this.vy / spd;
            const knockX = Math.max(12, Math.min(this.sw - 12, px + nx * 42.0));
            const knockY = Math.max(12, Math.min(this.sh - 12, py + ny * 42.0));
            this.mgr.notifyCursorKnockback(knockX, knockY);
            this.vx = -this.vx * 0.52 + randUniform(-2.0, 2.0);
            this.vy = -this.vy * 0.52 + randUniform(-2.0, 2.0);
          } else {
            const [tx, ty] = this.targetCursorPos;
            const toTargetX = tx - bx;
            const toTargetY = ty - by;
            const dot = toTargetX * this.vx + toTargetY * this.vy;
            if (dot < 0 && Math.hypot(toTargetX, toTargetY) > 48.0) {
              this.aimAtCursor = false;
              this._triggerShotBanner("MISS!", "#38bdf8");
            }
          }
        }

        const mx = 20.0;
        const my = 28.0;
        let bouncedWall = false;
        if (this.x < mx) {
          this.x = mx;
          this.vx = Math.abs(this.vx) * 0.78;
          bouncedWall = true;
        } else if (this.x > this.sw - this.w - mx) {
          this.x = this.sw - this.w - mx;
          this.vx = -Math.abs(this.vx) * 0.78;
          bouncedWall = true;
        }
        if (this.y < my) {
          this.y = my;
          this.vy = Math.abs(this.vy) * 0.78;
          bouncedWall = true;
        } else if (this.y > this.sh - this.h - my) {
          this.y = this.sh - this.h - my;
          this.vy = -Math.abs(this.vy) * 0.78;
          bouncedWall = true;
        }

        if (bouncedWall && this.aimAtCursor) {
          this.aimAtCursor = false;
          this._triggerShotBanner("MISS!", "#38bdf8");
        }

        if (Math.hypot(this.vx, this.vy) < 0.45) {
          if (this.aimAtCursor) {
            this.aimAtCursor = false;
            this._triggerShotBanner("MISS!", "#38bdf8");
          }
          this.vx = 0.0;
          this.vy = 0.0;
          this.userThrown = false;
          this.state = "idle";
        }

        this.mgr.holdBackPopupsWithBall(this);
        this._moveEl();
      } else if (this.state === "taken") {
        const dog = this.takenBy;
        if (!dog || !this.mgr.dogs.includes(dog) || dog.state !== "carry_ball") {
          this.takenBy = null;
          this.state = "idle";
          return;
        }
        const [mx, my] = dog.mouthWorld();
        this.x = mx - this.cx;
        this.y = my - this.cy + 1.0;
        this._moveEl();
      }
    }

    draw() {
      if (!this.alive) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      const cx = this.cx;
      const cy = this.cy;
      const r = 10.5;

      if (this.state !== "taken") {
        ctx.beginPath();
        ctx.ellipse(cx, cy + 10, 8, 3, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
        ctx.fill();
      }

      if (this.state === "held" || this.aimAtCursor || Math.hypot(this.vx, this.vy) > 6.5) {
        ctx.beginPath();
        ctx.arc(cx, cy, r + 3.5, 0, Math.PI * 2);
        ctx.strokeStyle = this.aimAtCursor ? "#ef4444" : "#38bdf8";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const sx = Math.cos(this.spin) * (r * 0.62);
      const sy = Math.sin(this.spin) * (r * 0.62);
      ctx.beginPath();
      ctx.moveTo(cx - sx, cy - sy);
      ctx.lineTo(cx + sx, cy + sy);
      ctx.strokeStyle = this.accent;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx - 3, cy - 4.5, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      if (this.shotBanner) {
        ctx.font = "bold 8px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#0f172a";
        ctx.fillText(this.shotBanner, cx, 7.5);
        ctx.fillStyle = this.shotBannerColor;
        ctx.fillText(this.shotBanner, cx - 0.8, 6.8);
      }
    }

    destroy() {
      this.alive = false;
      window.removeEventListener("mousemove", this._onMouseMove);
      window.removeEventListener("mouseup", this._onMouseUp);
      const idx = this.mgr.balls.indexOf(this);
      if (idx !== -1) this.mgr.balls.splice(idx, 1);
      this.canvas.remove();
    }
  }

  // ===========================================================================
  // DOG AGENT
  // ===========================================================================
  class DogAgent {
    constructor(manager, profile, name = null, isPrimary = false, spawnSide = "left", startState = "enter", initialMood = null) {
      this.mgr = manager;
      this.profile = profile;
      this.slot = profile.slot;
      this.breed = profile.breed;
      this.moveStyle = profile.move_style;
      this.name = (name || profile.default_name).trim().slice(0, 14);
      this.isPrimary = isPrimary;
      this.sw = manager.sw;
      this.sh = manager.sh;

      this.winW = 152;
      this.winH = 158;
      this.cx = 76.0;
      this.cy = 116.0;

      this.speedFactor = profile.base_speed * randUniform(0.96, 1.04);
      this._placeAtEdge(spawnSide);

      this.canvas = document.createElement("canvas");
      this.canvas.width = this.winW;
      this.canvas.height = this.winH;
      Object.assign(this.canvas.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        width: `${this.winW}px`,
        height: `${this.winH}px`,
        pointerEvents: "none",
        userSelect: "none",
      });
      this.ctx = this.canvas.getContext("2d");
      rootOverlay.appendChild(this.canvas);

      this.walkPhase = randUniform(0, Math.PI * 2);
      this.pullPhase = 0.0;
      this.wigglePhase = 0.0;
      this.tailPhase = randUniform(0, Math.PI * 2);
      this.sitAmount = 0.0;
      this.liftZ = 0.0;
      this.swayX = 0.0;
      this.swayVel = 0.0;
      this.mouthOpen = 0.0;
      this.happyTimer = 0.0;
      this.petSquish = 0.0;
      this.petRubAccum = 0.0;
      this.lastHoverPos = null;
      this.fxParticles = [];

      this.state = startState;
      this.pauseFrames = 0.0;
      this.activityTimer = 0.0;
      this.hopProgress = 0.0;
      this.hopVx = 0.0;
      this.hopVy = 0.0;
      this.paused = false;

      this.peekSide = spawnSide === "left" || spawnSide === "right" ? spawnSide : "left";
      this.peekStartX = this.x;
      this.peekProgress = 0.0;
      this.peekTimer = 0.0;

      this.reenterWait = 0.0;
      this.reenterSide = "left";

      this.mood = initialMood === null ? Number(randInt(-30, 85)) : Math.max(-100.0, Math.min(100.0, Number(initialMood)));
      this.angryPulse = 0.0;

      this.throwVx = 0.0;
      this.throwVy = 0.0;
      this.throwVz = 0.0;
      this.throwBounces = 0;
      this.dragHistory = [];
      this.lastMouseX = 0;

      this.hijackTimer = 0.0;
      this.hijackVx = 0.0;
      this.hijackVy = 0.0;
      this.hijackPauseTimer = 0.0;
      this.hijackCooldown = randUniform(140, 260);

      this.targetBone = null;
      this.targetBall = null;
      this.carryTimer = 0.0;
      this.boneStolenCooldown = 0.0;
      this.ballThrowCooldown = 0.0;

      this.pullKind = "note";
      this.edgeSide = "left";
      this.pullStyle = "walk";
      this.dropX = 140.0;
      this.dropY = 140;
      this.pendingSpec = null;
      this.pendingIdx = -1;
      this.pendingPhoto = null;
      this.pendingPhotoAngry = false;
      this.reservedRect = null;
      this.activeItem = null;
      this.offscreenGrabWait = 0.0;
      this.nextPullTimer = randUniform(120, 240);

      this._onHoverCheck = (e) => {
        if (this.paused || this.state === "grabbed") return;
        const lx = Math.floor(e.clientX - this.x);
        const ly = Math.floor(e.clientY - this.y);
        if (lx < 0 || ly < 0 || lx >= this.winW || ly >= this.winH) {
          this.canvas.style.pointerEvents = "none";
          this.lastHoverPos = null;
          return;
        }
        try {
          const alpha = this.ctx.getImageData(lx, ly, 1, 1).data[3];
          const hit = alpha > 15;
          this.canvas.style.pointerEvents = hit ? "auto" : "none";
          this.canvas.style.cursor = hit ? "grab" : "default";
          if (hit) this.onHoverPet(lx, ly);
          else this.lastHoverPos = null;
        } catch (_) {
          this.canvas.style.pointerEvents = "auto";
        }
      };

      this._onMouseDown = (e) => {
        if (e.button !== 0 || this.paused) return;
        this.onGrabStart(e);
        e.preventDefault();
      };

      this._onMouseMove = (e) => {
        if (this.state === "grabbed" && !this.paused) this.onGrabMove(e);
      };

      this._onMouseUp = () => {
        if (this.state === "grabbed") this.onGrabEnd();
      };

      this._onContextMenu = (e) => {
        e.preventDefault();
        if (!this.paused) this.mgr.showMenu(e, this);
      };

      window.addEventListener("mousemove", this._onHoverCheck, { passive: true });
      this.canvas.addEventListener("mousedown", this._onMouseDown);
      window.addEventListener("mousemove", this._onMouseMove);
      window.addEventListener("mouseup", this._onMouseUp);
      this.canvas.addEventListener("contextmenu", this._onContextMenu);

      this._moveEl();
      this.draw();
    }

    _moveEl() {
      this.canvas.style.transform = `translate3d(${Math.round(this.x)}px, ${Math.round(this.y)}px, 0)`;
    }

    _liftEl() {
      this.canvas.style.zIndex = String((Date.now() % 100000) + 220);
    }

    _placeAtEdge(side) {
      if (side === "left") {
        this.x = -152.0;
        this.y = randUniform(110, Math.max(180, this.sh - 230));
        this.targetX = randUniform(90, Math.max(160, this.sw * 0.34));
        this.targetY = this.y + randUniform(-35, 35);
        this.angle = 0.0;
      } else if (side === "right") {
        this.x = this.sw + 14;
        this.y = randUniform(110, Math.max(180, this.sh - 230));
        this.targetX = randUniform(Math.min(this.sw * 0.62, this.sw - 240), this.sw - 190);
        this.targetY = this.y + randUniform(-35, 35);
        this.angle = Math.PI;
      } else if (side === "top") {
        this.x = randUniform(110, Math.max(180, this.sw - 240));
        this.y = -156.0;
        this.targetX = this.x + randUniform(-45, 45);
        this.targetY = randUniform(85, Math.max(150, this.sh * 0.34));
        this.angle = Math.PI * 0.5;
      } else {
        this.x = randUniform(110, Math.max(180, this.sw - 240));
        this.y = this.sh + 14;
        this.targetX = this.x + randUniform(-45, 45);
        this.targetY = randUniform(Math.min(this.sh * 0.58, this.sh - 240), this.sh - 195);
        this.angle = -Math.PI * 0.5;
      }
    }

    get moodTier() {
      return getMoodTier(this.mood);
    }

    get isAngry() {
      return this.mood <= -51.0;
    }

    get isGrumpy() {
      return -51.0 < this.mood && this.mood <= -1.0;
    }

    get isAnnoyed() {
      return this.mood <= -1.0;
    }

    get isHappy() {
      return this.mood >= 51.0;
    }

    get angerIntensity() {
      return Math.max(0.0, Math.min(1.0, -this.mood / 100.0));
    }

    moodLabel() {
      return { angry: "Menggeram", grumpy: "Kesal", neutral: "Santai", happy: "Ceria" }[this.moodTier];
    }

    changeMood(delta) {
      let d = Number(delta);
      if (this.mgr.isKidsMode && d < 0) d *= 0.25;
      this.mood = Math.max(-100.0, Math.min(100.0, this.mood + d));
      if (d < -10.0) this.mouthOpen = 3.2;
    }

    mouthWorld() {
      const bodyLenScale = this.slot === 3 ? 1.2 : this.slot === 4 ? 1.08 : 1.0;
      const headFwd = 15.5 * bodyLenScale + 12.0;
      return [
        this.x + this.cx + Math.cos(this.angle) * headFwd,
        this.y + this.cy - 20.0 + Math.sin(this.angle) * 8.0 - this.liftZ,
      ];
    }

    _pickWaypoint() {
      this.targetX = randUniform(55, Math.max(130, this.sw - this.winW - 55));
      this.targetY = randUniform(65, Math.max(155, this.sh - this.winH - 65));
    }

    _turnToward(targetAngle, maxStep = 0.16) {
      const diff = (((targetAngle - this.angle + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      this.angle = Math.abs(diff) <= maxStep ? targetAngle : this.angle + (diff > 0 ? maxStep : -maxStep);
    }

    releaseTakenBone() {
      if (this.targetBone !== null && this.targetBone.takenBy === this) {
        this.targetBone.dropToGround(randUniform(-2.0, 2.0), randUniform(-2.0, 2.0));
      }
      this.targetBone = null;
      if (this.state === "carry_bone") {
        this.state = "wander";
        this._pickWaypoint();
      }
    }

    releaseTakenBall() {
      if (this.targetBall !== null && this.targetBall.takenBy === this) {
        this.targetBall.dropToGround(randUniform(-1.5, 1.5), randUniform(-1.5, 1.5));
      }
      this.targetBall = null;
      if (this.state === "carry_ball") {
        this.state = "wander";
        this._pickWaypoint();
      }
    }

    onBoneStolenBy() {
      this.targetBone = null;
      this.boneStolenCooldown = 45.0;
      this.changeMood(-8.0);
      this.mouthOpen = 3.2;
      this.fxParticles.push({ kind: "dust", x: this.cx + 14, y: this.cy - 22, vx: randUniform(-1.5, 1.5), vy: -1.3, life: 16.0 });
      if (this.state === "carry_bone") {
        this.state = "wander";
        this._pickWaypoint();
      }
    }

    onBallStolenBy() {
      this.targetBall = null;
      this.ballThrowCooldown = 40.0;
      this.changeMood(-6.0);
      this.mouthOpen = 3.0;
      this.fxParticles.push({ kind: "dust", x: this.cx + 14, y: this.cy - 22, vx: randUniform(-1.5, 1.5), vy: -1.3, life: 16.0 });
      if (this.state === "carry_ball") {
        this.state = "wander";
        this._pickWaypoint();
      }
    }

    onHoverPet(lx, ly) {
      if (["grabbed", "thrown", "thrown_out_reenter", "leave_screen"].includes(this.state)) return;
      if (this.lastHoverPos === null) {
        this.lastHoverPos = [lx, ly];
        return;
      }
      const dist = Math.hypot(lx - this.lastHoverPos[0], ly - this.lastHoverPos[1]);
      this.lastHoverPos = [lx, ly];
      if (dist > 1.5 && dist < 38.0) {
        this.petRubAccum += dist;
        if (this.petRubAccum >= 24.0) {
          this.petRubAccum = 0.0;
          this.happyTimer = 55.0;
          this.petSquish = 1.0;
          this.changeMood(+8.0);
          if (this.state === "wander" || this.state === "peek_hold") {
            this.pauseFrames = Math.max(this.pauseFrames, 24.0);
          }
        }
      }
    }

    startPeekCompanion() {
      const side = randChoice(["left", "right"]);
      this.peekSide = side;
      this.y = Number(randInt(150, Math.max(220, this.sh - 270)));
      if (side === "left") {
        this.x = -136.0;
        this.targetX = -24.0;
        this.angle = 0.0;
      } else {
        this.x = this.sw + 10;
        this.targetX = this.sw - 118;
        this.angle = Math.PI;
      }
      this.peekStartX = this.x;
      this.peekProgress = 0.0;
      this.targetY = this.y;
      this.state = "peek_in";
      this._liftEl();
      this._moveEl();
    }

    startLeaveScreen() {
      this.releasePullTask();
      this.releaseTakenBone();
      this.releaseTakenBall();
      const side = randChoice(["left", "right", "top", "bottom"]);
      if (side === "left") {
        this.targetX = -165.0;
        this.targetY = this.y;
      } else if (side === "right") {
        this.targetX = this.sw + 35;
        this.targetY = this.y;
      } else if (side === "top") {
        this.targetX = this.x;
        this.targetY = -165.0;
      } else {
        this.targetX = this.x;
        this.targetY = this.sh + 35;
      }
      this.state = "leave_screen";
    }

    noticeBone(bone) {
      if (this.boneStolenCooldown > 0.0) return;
      if (["grabbed", "thrown", "thrown_out_reenter", "carry_bone", "carry_ball", "leave_screen"].includes(this.state)) return;
      if (bone.state === "taken" && bone.takenBy === this) return;
      this.releasePullTask();
      this.targetBall = null;
      this.targetBone = bone;
      this.state = "chase_bone";
      this.mouthOpen = 2.6;
      this._liftEl();
    }

    noticeBall(ball, urgent = false) {
      if (!urgent && this.ballThrowCooldown > 0.0) return;
      if (["grabbed", "thrown", "thrown_out_reenter", "carry_bone", "carry_ball", "leave_screen"].includes(this.state)) return;
      if (ball.state === "taken" && ball.takenBy === this) return;
      this.releasePullTask();
      this.targetBone = null;
      this.targetBall = ball;
      this.state = "chase_ball";
      this.mouthOpen = 2.8;
      this._liftEl();
    }

    _isBusy() {
      return [
        "peek_in", "peek_hold", "grabbed", "thrown", "thrown_out_reenter",
        "go_to_edge", "grab_offscreen", "drag_in", "steal_cursor",
        "chase_bone", "carry_bone", "chase_ball", "carry_ball", "leave_screen",
      ].includes(this.state);
    }

    _pickActivity() {
      for (const bone of this.mgr.bones) {
        if (bone.alive && this.boneStolenCooldown <= 0.0) {
          if (["ground", "thrown", "held"].includes(bone.state) && Math.random() < 0.7) {
            this.noticeBone(bone);
            return;
          }
          if (bone.state === "taken" && bone.takenBy !== this && bone.stealCooldown <= 0.0 && Math.random() < 0.65) {
            this.noticeBone(bone);
            return;
          }
        }
      }

      if (this.ballThrowCooldown <= 0.0) {
        for (const ball of this.mgr.balls) {
          if (!ball.alive || ball.aimAtCursor) continue;
          if (ball.userThrown || ball.state === "held") {
            this.noticeBall(ball, true);
            return;
          }
          if (ball.state === "idle" && Math.random() < 0.42) {
            this.noticeBall(ball, false);
            return;
          }
          if (ball.state === "taken" && ball.takenBy !== this && ball.stealCooldown <= 0.0 && Math.random() < 0.5) {
            this.noticeBall(ball, false);
            return;
          }
        }
      }

      if (!this.mgr.isKidsMode && this.mgr.phaseLevel >= 2) {
        const prankProb = Math.min(0.85, this.profile.base_prank + 0.14 + this.angerIntensity * 0.65);
        if (this.hijackCooldown <= 0 && !this.mgr.isCursorHijacked() && Math.random() < prankProb) {
          this.startCursorChase();
          return;
        }
      }

      const weights = { ...this.profile.weights };
      if (this.isAngry) {
        weights.sit = 0.02;
        weights.run += 0.35;
      } else if (this.isGrumpy) {
        weights.sit *= 0.45;
        weights.run += 0.16;
      } else if (this.isHappy) {
        weights.hop += 0.2;
      } else {
        weights.sit += 0.12;
      }

      const choice = weightedChoice(Object.keys(weights), Object.values(weights));
      if (choice === "sit") this.startSit();
      else if (choice === "run") this.startRun();
      else if (choice === "hop") this.startHop();
      else this.startFly();
    }

    startSit() {
      if (!this._isBusy()) {
        this.state = "sit";
        this.activityTimer = randUniform(70, 140);
      }
    }

    startRun() {
      if (!this._isBusy()) {
        this.state = "run";
        this.activityTimer = randUniform(55, 110);
        this._pickWaypoint();
      }
    }

    startHop() {
      if (!this._isBusy() && this.state !== "hop") {
        this.state = "hop";
        this.hopProgress = 0.0;
        this._pickWaypoint();
        const ang = Math.atan2(this.targetY - this.y, this.targetX - this.x);
        const hopSpd = 3.0 + this.speedFactor * 0.45;
        this.angle = ang;
        this.hopVx = Math.cos(ang) * hopSpd;
        this.hopVy = Math.sin(ang) * hopSpd;
        this.mouthOpen = 2.2;
      }
    }

    startFly() {
      if (!this._isBusy()) {
        this.state = "fly";
        this.activityTimer = randUniform(85, 160);
        this._pickWaypoint();
      }
    }

    startCursorChase() {
      if (!this._isBusy()) {
        this.state = "chase_cursor";
        this.activityTimer = 180.0;
      }
    }

    releasePullTask() {
      this.activeItem = null;
      this.reservedRect = null;
      this.pendingSpec = null;
      this.pendingPhoto = null;
    }

    startPullSequence(kind = null, forceSide = null, immediateOffscreen = false) {
      if (!immediateOffscreen && this.mgr.isPopupHeldByBalls()) return;
      if (this._isBusy() && !immediateOffscreen) return;

      if (kind === null) {
        kind =
          this.mgr.phaseLevel <= 2
            ? weightedChoice(["note", "photo", "math", "survey"], [0.36, 0.28, 0.20, 0.16])
            : weightedChoice(["math", "photo", "note", "survey"], [0.34, 0.26, 0.26, 0.14]);
      }

      let dropX, dropY, side;
      if (kind === "photo") {
        const isAngryPic = this.isAnnoyed && !this.mgr.isKidsMode;
        const filename = this.mgr.pickMoodPhoto(isAngryPic);
        const [w, h] = this.mgr.getPhotoCardSize(filename);
        const slot = this.mgr.findScreenSlot(w, h);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "photo";
        this.pendingPhoto = filename;
        this.pendingPhotoAngry = isAngryPic;
        this.pendingIdx = -1;
        this.pendingSpec = { w, h };
      } else if (kind === "math") {
        const w = 292;
        const h = 212;
        const slot = this.mgr.findScreenSlot(w, h);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "math";
        this.pendingPhoto = null;
        this.pendingIdx = -1;
        this.pendingSpec = { w, h };
      } else if (kind === "survey") {
        const spec = randChoice(SURVEY_REMINDERS[this.mgr.surveyGoal] || SURVEY_REMINDERS["Focus on Work / Tasks"]);
        const slot = this.mgr.findScreenSlot(spec.w, spec.h);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "survey";
        this.pendingPhoto = null;
        this.pendingIdx = -2;
        this.pendingSpec = spec;
      } else {
        const [idx, spec] = this.mgr.pickUniqueJoke();
        const slot = this.mgr.findScreenSlot(spec.w, spec.h);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "note";
        this.pendingPhoto = null;
        this.pendingIdx = idx;
        this.pendingSpec = spec;
      }

      if (["left", "right", "top", "bottom"].includes(forceSide)) side = forceSide;

      this.dropX = Number(dropX);
      this.dropY = Math.round(dropY);
      this.edgeSide = side;
      this.pullStyle =
        this.isAngry || immediateOffscreen
          ? "run"
          : this.isGrumpy
          ? randChoice(["run", "hop"])
          : randChoice(this.profile.pull_styles);
      this.reservedRect = [Number(dropX), Number(dropY), Number(dropX + this.pendingSpec.w), Number(dropY + this.pendingSpec.h)];

      if (side === "left") {
        this.targetX = -136.0;
        this.targetY = Number(dropY - 24);
      } else if (side === "right") {
        this.targetX = Number(this.sw + 10);
        this.targetY = Number(dropY - 24);
      } else if (side === "top") {
        this.targetX = Number(dropX + this.pendingSpec.w * 0.5 - this.cx);
        this.targetY = -140.0;
      } else {
        this.targetX = Number(dropX + this.pendingSpec.w * 0.5 - this.cx);
        this.targetY = Number(this.sh + 10);
      }

      if (immediateOffscreen) {
        this.x = this.targetX;
        this.y = this.targetY;
        this._moveEl();
        this.offscreenGrabWait = 4.0;
        this.state = "grab_offscreen";
      } else {
        this.state = "go_to_edge";
        this.pauseFrames = 0.0;
      }
    }

    onGrabStart(event) {
      if (this.state === "leave_screen") return;
      this.releasePullTask();
      this.releaseTakenBone();
      this.releaseTakenBall();
      this.state = "grabbed";
      this.lastMouseX = event.clientX;
      this.swayVel = 0.0;
      this.changeMood(-12.0);
      this.dragHistory = [[event.clientX, event.clientY, performance.now() / 1000]];
      this._liftEl();
      this.x = event.clientX - this.cx;
      this.y = event.clientY - 74;
      this._moveEl();
    }

    onGrabMove(event) {
      if (this.state !== "grabbed") return;
      const dx = event.clientX - this.lastMouseX;
      this.lastMouseX = event.clientX;
      if (Math.abs(dx) > 6) this.changeMood(-0.85);
      this.dragHistory.push([event.clientX, event.clientY, performance.now() / 1000]);
      if (this.dragHistory.length > 6) this.dragHistory.shift();
      this.swayVel = Math.max(-14.0, Math.min(14.0, this.swayVel - dx * 0.45));
      if (Math.abs(dx) > 1.5) this._turnToward(dx > 0 ? 0.0 : Math.PI, 0.14);
      this.x = event.clientX - this.cx;
      this.y = event.clientY - 74;
      this._moveEl();
    }

    onGrabEnd() {
      if (this.state !== "grabbed") return;
      let vx = 0.0;
      let vy = 0.0;
      if (this.dragHistory.length >= 2) {
        const [x0, y0, t0] = this.dragHistory[0];
        const [x1, y1, t1] = this.dragHistory[this.dragHistory.length - 1];
        const dt = Math.max(0.016, t1 - t0);
        vx = ((x1 - x0) / dt) * 0.04;
        vy = ((y1 - y0) / dt) * 0.04;
      }
      const speed = Math.hypot(vx, vy);
      if (speed > 6.0) {
        if (speed > 36.0) {
          vx *= 36.0 / speed;
          vy *= 36.0 / speed;
        }
        this.throwVx = vx;
        this.throwVy = vy;
        this.throwVz = Math.min(12.0, speed * 0.35);
        this.throwBounces = 0;
        this.state = "thrown";
        this.mouthOpen = 3.8;
        this.changeMood(-(22.0 + Math.min(24.0, speed * 0.8)));
      } else {
        this.state = "landing";
        this._pickWaypoint();
      }
    }

    _styleStepOffset(step) {
      if (this.moveStyle === "sprint_zigzag") {
        const perp = Math.sin(this.walkPhase * 1.45) * 2.25 * step;
        return [-Math.sin(this.angle) * perp, Math.cos(this.angle) * perp];
      }
      if (this.moveStyle === "waddle_hop") {
        const perp = Math.cos(this.walkPhase * 1.15) * 1.15 * step;
        const hopZ = Math.abs(Math.sin(this.walkPhase * 1.15)) * 7.5;
        this.liftZ = Math.max(this.liftZ, hopZ);
        return [-Math.sin(this.angle) * perp, Math.cos(this.angle) * perp];
      }
      if (this.moveStyle === "stalk_pounce") {
        const cycle = this.walkPhase % (Math.PI * 2);
        if (cycle > Math.PI * 1.25) {
          const pounce = Math.sin(((cycle - Math.PI * 1.25) / (Math.PI * 0.75)) * Math.PI) * 11.5;
          this.liftZ = Math.max(this.liftZ, pounce);
          return [Math.cos(this.angle) * 1.5 * step, Math.sin(this.angle) * 1.5 * step];
        }
        this.liftZ *= Math.pow(0.65, step);
        return [0.0, 0.0];
      }
      if (this.moveStyle === "prance_glide") {
        const glide = Math.sin(this.walkPhase * 0.7) * 7.5 + 5.0;
        this.liftZ = Math.max(this.liftZ, Math.max(0.0, glide));
        return [0.0, 0.0];
      }
      const lope = Math.abs(Math.sin(this.walkPhase * 0.85)) * 4.5;
      this.liftZ = Math.max(this.liftZ, lope);
      return [0.0, 0.0];
    }

    update(step) {
      if (this.paused) return;
      this.sw = this.mgr.sw;
      this.sh = this.mgr.sh;

      if (this.hijackCooldown > 0) this.hijackCooldown = Math.max(0.0, this.hijackCooldown - step);
      if (this.boneStolenCooldown > 0) this.boneStolenCooldown = Math.max(0.0, this.boneStolenCooldown - step);
      if (this.ballThrowCooldown > 0) this.ballThrowCooldown = Math.max(0.0, this.ballThrowCooldown - step);
      this.tailPhase += (0.45 + this.speedFactor * 0.12 + (this.isHappy ? 0.2 : 0.0)) * step;
      if (this.happyTimer > 0) this.happyTimer = Math.max(0.0, this.happyTimer - step);
      this.petSquish = this.petSquish > 0.01 ? this.petSquish * Math.pow(0.8, step) : 0.0;

      this.fxParticles = this.fxParticles
        .map((p) => ({ ...p, x: p.x + p.vx * step, y: p.y + p.vy * step, life: p.life - step }))
        .filter((p) => p.life > 0);

      if (this.isAnnoyed) {
        this.angryPulse += (0.24 + this.angerIntensity * 0.2) * step;
      }

      if (this.mgr.phase !== "chaos" && this.mood < 0.0) {
        if (this.state === "sit") this.mood = Math.min(0.0, this.mood + 0.09 * step);
        else if (["wander", "hop", "fly", "enter", "peek_hold"].includes(this.state)) {
          this.mood = Math.min(0.0, this.mood + 0.025 * step);
        }
      }

      this.sitAmount += ((this.state === "sit" ? 1.0 : 0.0) - this.sitAmount) * (1.0 - Math.pow(0.82, step));

      if (this.state === "peek_in") {
        this.liftZ *= Math.pow(0.75, step);
        this.peekProgress = Math.min(1.0, this.peekProgress + 0.032 * step);
        const ease = 1.0 - Math.pow(1.0 - this.peekProgress, 3);
        this.x = this.peekStartX + (this.targetX - this.peekStartX) * ease;
        this.walkPhase += 0.25 * step;
        this._moveEl();
        if (this.peekProgress >= 1.0) {
          this.state = "peek_hold";
          this.peekTimer = 40.0;
          this.mgr.spawnCompanionGreeting(this.peekSide, this.y);
        }
        return;
      }

      if (this.state === "peek_hold") {
        this.peekTimer -= step;
        if (this.peekTimer <= 0) {
          this.state = "enter";
          this.targetX = this.peekSide === "left" ? 120.0 : Number(this.sw - 250);
          this.targetY = this.y;
        }
        return;
      }

      if (this.state === "leave_screen") {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 12.0) {
          this.mgr.removeExtraDog(this);
          return;
        }
        this._turnToward(Math.atan2(dy, dx), 0.22 * step);
        this.liftZ += (24.0 - this.liftZ) * (1.0 - Math.pow(0.85, step));
        this.x += (dx / dist) * this.speedFactor * 1.8 * step;
        this.y += (dy / dist) * this.speedFactor * 1.8 * step;
        this._moveEl();
        return;
      }

      if (this.state === "thrown_out_reenter") {
        this.reenterWait -= step;
        if (this.reenterWait <= 0) {
          this.startPullSequence(null, this.reenterSide, true);
        }
        return;
      }

      if (this.state === "chase_bone") {
        const bone = this.targetBone;
        if (!bone || !bone.alive) {
          this.targetBone = null;
          this.state = "wander";
          this._pickWaypoint();
          return;
        }
        const [bx, by] = bone.centerWorld();
        const [mx, my] = this.mouthWorld();
        const dx = bx - mx;
        const dy = by - my;
        const dist = Math.hypot(dx, dy);
        this._turnToward(Math.atan2(dy, dx), 0.28 * step);
        this.mouthOpen = 2.6;

        if (bone.state === "held") {
          if (dist > 42.0) {
            const spd = this.speedFactor * 1.65 * step;
            this.x += (dx / dist) * spd;
            this.y += (dy / dist) * spd;
            this.walkPhase += 0.75 * step;
          } else {
            this.liftZ = Math.abs(Math.sin(this.walkPhase)) * 12.0;
            this.walkPhase += 0.9 * step;
          }
          this._moveEl();
          return;
        }

        const canGrab =
          ["ground", "thrown"].includes(bone.state) ||
          (bone.state === "taken" && bone.takenBy !== this && bone.stealCooldown <= 0.0);
        if (dist < 34.0 && canGrab) {
          bone.attachToDogMouth(this);
          this.state = "carry_bone";
          this.carryTimer = randUniform(130.0, 240.0);
          this._pickWaypoint();
          this.changeMood(+20.0);
          this.happyTimer = 70.0;
          this.fxParticles.push({ kind: "spark", x: this.cx + 18, y: this.cy - 28, vx: 0.0, vy: -1.4, life: 20.0 });
          this.mgr.alertDogsForBoneSteal(bone, this);
          return;
        }

        const spd = this.speedFactor * 1.8 * step;
        const [ox, oy] = this._styleStepOffset(step);
        this.x = Math.max(12.0, Math.min(this.sw - this.winW - 12, this.x + (dx / Math.max(1.0, dist)) * spd + ox));
        this.y = Math.max(12.0, Math.min(this.sh - this.winH - 12, this.y + (dy / Math.max(1.0, dist)) * spd + oy));
        this.walkPhase += 0.8 * step;
        this._moveEl();
        return;
      }

      if (this.state === "carry_bone") {
        const bone = this.targetBone;
        if (!bone || !bone.alive || bone.takenBy !== this) {
          this.targetBone = null;
          this.state = "wander";
          this._pickWaypoint();
          return;
        }
        this.carryTimer -= step;
        this.mouthOpen = 1.5;
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 24.0) {
          this._pickWaypoint();
        } else {
          this._turnToward(Math.atan2(dy, dx), 0.22 * step);
          const spd = this.speedFactor * 1.35 * step;
          const [ox, oy] = this._styleStepOffset(step);
          this.x = Math.max(12.0, Math.min(this.sw - this.winW - 12, this.x + (dx / dist) * spd + ox));
          this.y = Math.max(12.0, Math.min(this.sh - this.winH - 12, this.y + (dy / dist) * spd + oy));
          this.walkPhase += 0.65 * step;
          this._moveEl();
        }
        if (this.carryTimer <= 0.0) {
          this.releaseTakenBone();
          this.pauseFrames = 20.0;
        }
        return;
      }

      if (this.state === "chase_ball") {
        const ball = this.targetBall;
        if (!ball || !ball.alive || ball.aimAtCursor) {
          this.targetBall = null;
          this.state = "wander";
          this._pickWaypoint();
          return;
        }
        const [bx, by] = ball.centerWorld();
        const [mx, my] = this.mouthWorld();
        const dx = bx - mx;
        const dy = by - my;
        const dist = Math.hypot(dx, dy);
        this._turnToward(Math.atan2(dy, dx), 0.3 * step);
        this.mouthOpen = 2.8;

        if (ball.state === "held") {
          if (dist > 42.0) {
            const spd = this.speedFactor * 1.75 * step;
            this.x += (dx / dist) * spd;
            this.y += (dy / dist) * spd;
            this.walkPhase += 0.75 * step;
          } else {
            this.liftZ = Math.abs(Math.sin(this.walkPhase)) * 12.0;
            this.walkPhase += 0.9 * step;
          }
          this._moveEl();
          return;
        }

        const canBite =
          ["idle", "rolling"].includes(ball.state) ||
          (ball.state === "taken" && ball.takenBy !== this && ball.stealCooldown <= 0.0);
        if (dist < 34.0 && canBite) {
          ball.attachToDogMouth(this);
          this.state = "carry_ball";
          this.carryTimer = randUniform(70.0, 135.0);
          this._pickWaypoint();
          this.changeMood(+15.0);
          this.happyTimer = 55.0;
          this.fxParticles.push({ kind: "spark", x: this.cx + 18, y: this.cy - 28, vx: 0.0, vy: -1.4, life: 18.0 });
          return;
        }

        const spd = this.speedFactor * 1.85 * step;
        const [ox, oy] = this._styleStepOffset(step);
        this.x = Math.max(12.0, Math.min(this.sw - this.winW - 12, this.x + (dx / Math.max(1.0, dist)) * spd + ox));
        this.y = Math.max(12.0, Math.min(this.sh - this.winH - 12, this.y + (dy / Math.max(1.0, dist)) * spd + oy));
        this.walkPhase += 0.82 * step;
        this._moveEl();
        return;
      }

      if (this.state === "carry_ball") {
        const ball = this.targetBall;
        if (!ball || !ball.alive || ball.takenBy !== this) {
          this.targetBall = null;
          this.state = "wander";
          this._pickWaypoint();
          return;
        }
        this.carryTimer -= step;
        this.mouthOpen = 1.6;
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 24.0) {
          this._pickWaypoint();
        } else {
          this._turnToward(Math.atan2(dy, dx), 0.22 * step);
          const spd = this.speedFactor * 1.4 * step;
          const [ox, oy] = this._styleStepOffset(step);
          this.x = Math.max(12.0, Math.min(this.sw - this.winW - 12, this.x + (dx / dist) * spd + ox));
          this.y = Math.max(12.0, Math.min(this.sh - this.winH - 12, this.y + (dy / dist) * spd + oy));
          this.walkPhase += 0.68 * step;
          this._moveEl();
        }

        if (this.carryTimer <= 0.0) {
          const px = this.mgr.mouseX;
          const py = this.mgr.mouseY;
          const [mx, my] = this.mouthWorld();
          this.angle = Math.atan2(py - my, px - mx);
          this.mouthOpen = 3.6;
          ball.throwAtCursor(this, px, py);
          this.targetBall = null;
          this.ballThrowCooldown = 80.0;
          this.state = "wander";
          this.pauseFrames = 22.0;
          this._pickWaypoint();
          this.fxParticles.push({ kind: "dust", x: this.cx + 16, y: this.cy - 22, vx: Math.cos(this.angle) * 1.8, vy: -1.2, life: 16.0 });
          this._moveEl();
        }
        return;
      }

      if (this.state === "grabbed") {
        this.changeMood(-0.22 * step);
        this.liftZ += (22.0 - this.liftZ) * (1.0 - Math.pow(0.7, step));
        this.wigglePhase += 0.6 * step;
        this.swayVel = (this.swayVel - this.swayX * 0.24 * step) * Math.pow(0.8, step);
        this.swayX += this.swayVel * step;
        this.mouthOpen = 2.4 + Math.abs(Math.sin(this.wigglePhase * 0.6)) * 1.4;
        return;
      }

      if (this.state === "thrown") {
        this.wigglePhase += 0.75 * step;
        this.angle += (this.throwVx >= 0 ? 0.3 : -0.3) * step;
        this.x += this.throwVx * step;
        this.y += this.throwVy * step;
        this.throwVx *= Math.pow(0.97, step);
        this.throwVy = this.throwVy * Math.pow(0.97, step) + 0.55 * step;
        this.liftZ = Math.max(0.0, this.liftZ + this.throwVz * step);
        this.throwVz -= 0.85 * step;
        if (this.liftZ <= 0.0 && this.throwVz < 0) {
          this.liftZ = 0.0;
          this.throwVz = Math.abs(this.throwVz) > 2.5 ? -this.throwVz * 0.45 : 0.0;
        }

        if (this.mgr.phase === "chaos") {
          const outSide =
            this.x < -this.winW + 15
              ? "left"
              : this.x > this.sw - 15
              ? "right"
              : this.y < -this.winH + 15
              ? "top"
              : this.y > this.sh - 15
              ? "bottom"
              : null;
          if (outSide !== null) {
            this.reenterSide = outSide;
            this.reenterWait = 18.0;
            this.state = "thrown_out_reenter";
            this.liftZ = 0.0;
            this._moveEl();
            return;
          }
        } else {
          let bounced = false;
          if (this.x < 4.0) {
            this.x = 4.0;
            this.throwVx = Math.abs(this.throwVx) * 0.72;
            bounced = true;
          } else if (this.x > this.sw - this.winW - 4) {
            this.x = this.sw - this.winW - 4;
            this.throwVx = -Math.abs(this.throwVx) * 0.72;
            bounced = true;
          }
          if (this.y < 4.0) {
            this.y = 4.0;
            this.throwVy = Math.abs(this.throwVy) * 0.72;
            bounced = true;
          } else if (this.y > this.sh - this.winH - 4) {
            this.y = this.sh - this.winH - 4;
            this.throwVy = -Math.abs(this.throwVy) * 0.65;
            this.throwVx *= 0.85;
            bounced = true;
          }
          if (bounced) {
            this.throwBounces += 1;
            this.changeMood(-7.0);
            this.mouthOpen = 3.8;
          }
        }

        this._moveEl();
        if ((Math.hypot(this.throwVx, this.throwVy) < 2.2 && this.liftZ <= 0.5) || this.throwBounces >= 5) {
          this.state = "landing";
          this._pickWaypoint();
        }
        return;
      }

      if (this.state === "landing") {
        this.liftZ *= Math.pow(0.72, step);
        this.swayX *= Math.pow(0.7, step);
        this.mouthOpen *= Math.pow(0.75, step);
        if (this.liftZ < 0.8) {
          this.liftZ = 0.0;
          this.swayX = 0.0;
          this.mouthOpen = 0.0;
          this.x = Math.max(10.0, Math.min(this.sw - this.winW - 10, this.x));
          this.y = Math.max(10.0, Math.min(this.sh - this.winH - 10, this.y));
          this.state = "wander";
          if (!this.mgr.isKidsMode && this.isAngry && !this.mgr.isCursorHijacked() && Math.random() < 0.6) {
            this.startCursorChase();
          }
        }
        this._moveEl();
        return;
      }

      if (this.state === "chase_cursor") {
        const px = this.mgr.mouseX;
        const py = this.mgr.mouseY;
        const dx = px - (this.x + this.cx + Math.cos(this.angle) * 24);
        const dy = py - (this.y + this.cy - 28 - this.liftZ);
        const dist = Math.hypot(dx, dy);
        this.liftZ *= Math.pow(0.75, step);

        if (dist < 26) {
          this.state = "steal_cursor";
          const ar = this.angerIntensity;
          this.hijackTimer = randUniform(70 + ar * 120, 170 + ar * 240);
          this.hijackPauseTimer = 0.0;
          this.hijackCooldown = randUniform(240, 420) * (1.1 - ar * 0.55);
          this.mouthOpen = 1.6;
          const ang = randUniform(0, Math.PI * 2);
          const spd = (1.8 + ar * 1.4) * this.speedFactor;
          this.hijackVx = Math.cos(ang) * spd;
          this.hijackVy = Math.sin(ang) * spd;
          this._liftEl();
          return;
        }

        this._turnToward(Math.atan2(dy, dx), 0.24 * step);
        const spd = (1.7 + this.angerIntensity * 1.0) * this.speedFactor * step;
        this.x += (dx / Math.max(1.0, dist)) * spd;
        this.y += (dy / Math.max(1.0, dist)) * spd;
        this.walkPhase += 0.75 * step;
        this.mouthOpen = 3.2;
        this.activityTimer -= step;
        if (this.activityTimer <= 0) {
          this.hijackCooldown = 160.0;
          this.state = "wander";
          this._pickWaypoint();
        }
        this._moveEl();
        return;
      }

      if (this.state === "steal_cursor") {
        this.liftZ *= Math.pow(0.75, step);
        if (this.hijackPauseTimer > 0) {
          this.hijackPauseTimer -= step;
        } else {
          this.walkPhase += 0.68 * step;
          this.x += this.hijackVx * step;
          this.y += this.hijackVy * step;
          if (this.x < 45 || this.x > this.sw - this.winW - 45) this.hijackVx = -this.hijackVx;
          if (this.y < 45 || this.y > this.sh - this.winH - 45) this.hijackVy = -this.hijackVy;
          if (Math.random() < 0.025 * step) {
            const ang = randUniform(0, Math.PI * 2);
            const spd = (1.7 + this.angerIntensity * 1.2) * this.speedFactor;
            this.hijackVx = Math.cos(ang) * spd;
            this.hijackVy = Math.sin(ang) * spd;
          } else if (Math.random() < 0.015 * step) {
            this.hijackPauseTimer = randUniform(25, 65);
          }
          this._turnToward(Math.atan2(this.hijackVy, this.hijackVx), 0.22 * step);
        }

        this._moveEl();
        const hx = Math.max(15, Math.min(this.sw - 15, this.x + this.cx + Math.cos(this.angle) * 25));
        const hy = Math.max(15, Math.min(this.sh - 15, this.y + this.cy - 28 - this.liftZ));
        this.mgr.setCursorHijackedVisual(true, hx, hy);

        this.hijackTimer -= step;
        if (this.hijackTimer <= 0) {
          if (this.mgr.phase !== "chaos") this.changeMood(+12.0);
          this.mouthOpen = 3.5;
          this.state = "wander";
          this.mgr.setCursorHijackedVisual(false, hx, hy);
          this._pickWaypoint();
        }
        return;
      }

      if (this.state === "enter") {
        this.liftZ *= Math.pow(0.75, step);
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          this.state = "wander";
          this.pauseFrames = randUniform(10, 24);
          this._pickWaypoint();
          return;
        }
        this._turnToward(Math.atan2(dy, dx), 0.16 * step);
        const spd = this.speedFactor * 0.95 * step;
        this.x += (dx / dist) * spd;
        this.y += (dy / dist) * spd;
        this.walkPhase += 0.34 * step;
      } else if (this.state === "wander") {
        this.liftZ *= Math.pow(0.72, step);
        this.swayX *= Math.pow(0.75, step);
        this.mouthOpen *= Math.pow(0.82, step);

        const totalWindows = this.mgr.notes.length + this.mgr.photos.length + this.mgr.mathNotes.length;
        if (totalWindows < this.mgr.maxItemsOnScreen && !this.mgr.isPopupHeldByBalls()) {
          if (this.nextPullTimer > 0) {
            this.nextPullTimer -= step;
          } else {
            const scale = Math.max(0.5, 1.0 - (this.mgr.phaseLevel - 1) * 0.12);
            this.nextPullTimer = randUniform(160, 310) * scale;
            this.startPullSequence(null);
            return;
          }
        }

        if (this.pauseFrames > 0) {
          this.pauseFrames -= step;
          if (this.pauseFrames <= 0) {
            if (Math.random() < 0.72) {
              this._pickActivity();
              return;
            }
            this._pickWaypoint();
          }
          return;
        }

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 12) {
          this.pauseFrames = randUniform(16, 42);
          return;
        }
        this._turnToward(Math.atan2(dy, dx), 0.16 * step);
        const moodBoost = this.angerIntensity * 1.1 + (this.isHappy ? 0.25 : 0.0);
        const spd = (this.speedFactor * 0.95 + moodBoost) * step;
        const [ox, oy] = this._styleStepOffset(step);
        this.x = Math.max(12.0, Math.min(this.sw - this.winW - 12, this.x + Math.cos(this.angle) * spd + ox));
        this.y = Math.max(12.0, Math.min(this.sh - this.winH - 12, this.y + Math.sin(this.angle) * spd + oy));
        this.walkPhase += (0.34 + this.speedFactor * 0.06) * step;
      } else if (this.state === "sit") {
        this.liftZ *= Math.pow(0.75, step);
        this.mouthOpen *= Math.pow(0.8, step);
        if (Math.random() < 0.03 * step) this._turnToward(this.angle + randUniform(-0.8, 0.8), 0.12);
        this.activityTimer -= step;
        if (this.activityTimer <= 0 || this.isAngry) {
          this.state = "wander";
          this._pickWaypoint();
        }
      } else if (this.state === "run") {
        this.liftZ *= Math.pow(0.75, step);
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        if (Math.hypot(dx, dy) < 16) {
          this._pickWaypoint();
        } else {
          this._turnToward(Math.atan2(dy, dx), 0.22 * step);
          const spd = this.speedFactor * 1.55 * step;
          const [ox, oy] = this._styleStepOffset(step);
          this.x = Math.max(12.0, Math.min(this.sw - this.winW - 12, this.x + Math.cos(this.angle) * spd + ox));
          this.y = Math.max(12.0, Math.min(this.sh - this.winH - 12, this.y + Math.sin(this.angle) * spd + oy));
          this.walkPhase += 0.72 * step;
        }
        this.activityTimer -= step;
        if (this.activityTimer <= 0) {
          this.state = "wander";
          this.pauseFrames = 16.0;
        }
      } else if (this.state === "hop") {
        this.hopProgress += 0.055 * step;
        if (this.hopProgress >= 1.0) {
          this.hopProgress = 0.0;
          this.liftZ = 0.0;
          this.mouthOpen = 0.0;
          this.state = "wander";
          this.pauseFrames = 14.0;
          return;
        }
        const arc = Math.sin(this.hopProgress * Math.PI);
        this.liftZ = arc * 24.0;
        this.x = Math.max(10.0, Math.min(this.sw - this.winW - 10, this.x + this.hopVx * step));
        this.y = Math.max(10.0, Math.min(this.sh - this.winH - 10, this.y + this.hopVy * step));
      } else if (this.state === "fly") {
        this.liftZ += (34.0 - this.liftZ) * (1.0 - Math.pow(0.85, step));
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        if (Math.hypot(dx, dy) < 24) {
          this._pickWaypoint();
        } else {
          this._turnToward(Math.atan2(dy, dx), 0.13 * step);
          const spd = this.speedFactor * 1.35 * step;
          this.x = Math.max(10.0, Math.min(this.sw - this.winW - 10, this.x + Math.cos(this.angle) * spd));
          this.y = Math.max(10.0, Math.min(this.sh - this.winH - 10, this.y + Math.sin(this.angle) * spd));
        }
        this.activityTimer -= step;
        if (this.activityTimer <= 0) {
          this.state = "landing";
          this._pickWaypoint();
        }
      } else if (this.state === "go_to_edge") {
        const spd = this.speedFactor * 1.25 * step;
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 8) {
          this.x = this.targetX;
          this.y = this.targetY;
          this._moveEl();
          this.offscreenGrabWait = 5.0;
          this.state = "grab_offscreen";
          return;
        }
        this._turnToward(Math.atan2(dy, dx), 0.22 * step);
        this.x += (dx / dist) * spd;
        this.y += (dy / dist) * spd;
        this.walkPhase += 0.45 * step;
      } else if (this.state === "grab_offscreen") {
        if (this.mgr.isPopupHeldByBalls()) {
          this.releasePullTask();
          this.state = "wander";
          return;
        }
        this.offscreenGrabWait -= step;
        if (this.offscreenGrabWait > 0) return;
        const spec = this.pendingSpec;
        if (!spec) {
          this.releasePullTask();
          this.state = "wander";
          return;
        }
        const objW = spec.w;
        const objH = spec.h;
        let startX, startY;
        if (this.edgeSide === "left") {
          this.angle = Math.PI;
          startX = this.x + 42 - objW;
          startY = this.dropY;
        } else if (this.edgeSide === "right") {
          this.angle = 0.0;
          startX = this.x + 102;
          startY = this.dropY;
        } else if (this.edgeSide === "top") {
          this.angle = -Math.PI * 0.5;
          startX = this.dropX;
          startY = this.y + 66 - objH;
        } else {
          this.angle = Math.PI * 0.5;
          startX = this.dropX;
          startY = this.y + 104;
        }

        let item;
        if (this.pullKind === "photo") {
          item = new PhotoCard(rootOverlay, startX, startY, this.pendingPhoto, this.pendingPhotoAngry, objW, objH, (p) => this.mgr.onPhotoClosed(p));
          this.mgr.photos.push(item);
        } else if (this.pullKind === "math") {
          item = new MathNotepad(rootOverlay, startX, startY, this.mgr.userAge, this, (m) => this.mgr.onMathClosed(m), (o) => this.mgr.onMathWrong(o));
          this.mgr.mathNotes.push(item);
        } else if (this.pullKind === "survey") {
          item = new NotepadNote(rootOverlay, startX, startY, -2, spec, (n) => this.mgr.onNoteClosed(n), "#f59e0b", "#fef3c7");
          this.mgr.notes.push(item);
        } else {
          item = new NotepadNote(rootOverlay, startX, startY, this.pendingIdx, spec, (n) => this.mgr.onNoteClosed(n));
          this.mgr.notes.push(item);
        }

        this.activeItem = item;
        this.pullPhase = 0.0;
        this.state = "drag_in";
        this._liftEl();
        return;
      } else if (this.state === "drag_in") {
        this.pullPhase += 0.25 * step;
        const tug = (2.4 + this.speedFactor * 0.45) * step;
        const obj = this.activeItem;
        let reached = true;
        if (this.edgeSide === "left") {
          this.angle = Math.PI;
          this.x += tug;
          if (obj) {
            obj.setPos(this.x + 42 - obj.w, obj.y);
            reached = obj.x >= this.dropX;
          }
        } else if (this.edgeSide === "right") {
          this.angle = 0.0;
          this.x -= tug;
          if (obj) {
            obj.setPos(this.x + 102, obj.y);
            reached = obj.x <= this.dropX;
          }
        } else if (this.edgeSide === "top") {
          this.angle = -Math.PI * 0.5;
          this.y += tug;
          if (obj) {
            obj.setPos(obj.x, this.y + 66 - obj.h);
            reached = obj.y >= this.dropY;
          }
        } else {
          this.angle = Math.PI * 0.5;
          this.y -= tug;
          if (obj) {
            obj.setPos(obj.x, this.y + 104);
            reached = obj.y <= this.dropY;
          }
        }

        if (reached) {
          const wasFlying = this.liftZ > 4.0;
          this.releasePullTask();
          this.state = wasFlying ? "landing" : "wander";
          this._pickWaypoint();
        }
      }

      this._moveEl();
    }

    _proj(fwd, right, z, fx, fy, rx, ry, bodySway) {
      return [this.cx + fwd * fx + right * rx + bodySway, this.cy + (fwd * fy + right * ry) * 0.58 - z];
    }

    _oval(x, y, rx, ry, fill, outline = "", width = 0) {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (outline && width > 0) {
        ctx.strokeStyle = outline;
        ctx.lineWidth = width;
        ctx.stroke();
      }
    }

    _line(x1, y1, x2, y2, color, width) {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    _arc(cx, cy, rx, ry, startDeg, extentDeg, color, width) {
      const ctx = this.ctx;
      const startRad = (-startDeg * Math.PI) / 180;
      const endRad = (-(startDeg + extentDeg) * Math.PI) / 180;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), 0, startRad, endRad, extentDeg > 0);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    _drawNametag(headX, headY) {
      const tier = this.moodTier;
      const borderMap = { angry: "#ef4444", grumpy: "#f97316", neutral: "#475569", happy: "#22c55e" };
      const label = `${this.name} #${this.slot}`.slice(0, 14);
      const tagX = Math.max(32.0, Math.min(this.winW - 32.0, headX));
      const extraUp = this.isAngry ? 29.0 : 25.0;
      const tagY = Math.max(10.0, headY - extraUp);

      const ctx = this.ctx;
      ctx.save();
      ctx.font = "bold 9px 'Segoe UI', sans-serif";
      const tw = ctx.measureText(label).width;
      const padX = 5;
      const boxW = tw + padX * 2;
      const boxH = 14;
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = borderMap[tier];
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(tagX - boxW * 0.5, tagY - boxH * 0.5, boxW, boxH, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, tagX, tagY + 0.5);
      ctx.restore();
    }

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.winW, this.winH);
      const fx = Math.cos(this.angle);
      const fy = Math.sin(this.angle);
      const rx = -fy;
      const ry = fx;

      const tier = this.moodTier;
      const p = this.profile;
      const coat = p.coat_main;
      const coatDark = p.coat_dark;
      const coatLight = p.coat_light;
      const earCol = p.ear_color;
      const collarCol = p.collar_color;

      const isGrabbed = this.state === "grabbed" || this.state === "thrown";
      const isChasing = ["chase_bone", "chase_ball", "chase_cursor"].includes(this.state);
      const isMoving = !this.paused && !["sit", "peek_hold", "grabbed"].includes(this.state);

      const wiggle = isGrabbed
        ? Math.sin(this.wigglePhase) * 5.0 + this.swayX * 0.5
        : this.moveStyle === "waddle_hop" && isMoving
        ? Math.sin(this.walkPhase) * 2.8
        : 0.0;
      const bob = isMoving ? Math.abs(Math.sin(this.walkPhase)) * 2.0 : 0.0;
      const zBase = Math.max(0.0, this.liftZ + bob - (this.sitAmount * 6.0 + this.petSquish * 3.5));

      const legH = this.slot === 3 ? 5.5 : this.slot === 4 ? 9.0 : 7.5;
      const bodyLenScale = this.slot === 3 ? 1.2 : this.slot === 4 ? 1.08 : 1.0;

      const shScale = Math.max(0.45, 1.0 - this.liftZ / 65.0);
      this._oval(this.cx, this.cy + 6, 18 * shScale, 8 * shScale, "rgba(148, 163, 184, 0.72)");

      if (this.sitAmount < 0.75) {
        const maxStride = legH * 0.72;
        const footBaseZ = Math.max(0.0, this.liftZ - this.petSquish * 2.5);
        const footSway = isGrabbed ? wiggle * 0.55 : 0.0;
        const legCoords = [
          [-7 * bodyLenScale, -5.5, 0.0, coatDark],
          [-7 * bodyLenScale, 5.5, Math.PI, coat],
          [7 * bodyLenScale, -5.5, Math.PI, coatDark],
          [7 * bodyLenScale, 5.5, 0.0, coat],
        ];
        for (const [lx, ly, ph, lcol] of legCoords) {
          const [hipX, hipY] = this._proj(lx, ly, zBase + legH, fx, fy, rx, ry, wiggle * 0.7);
          const stride = Math.sin(this.walkPhase + ph) * (isMoving ? maxStride : 0.0);
          const stepZ = Math.max(0.0, Math.cos(this.walkPhase + ph)) * (isMoving ? Math.min(3.5, legH * 0.45) : 0.0);
          const [footX, footY] = this._proj(lx + stride, ly, footBaseZ + stepZ, fx, fy, rx, ry, footSway);
          this._line(hipX, hipY, footX, footY, lcol, 3.5);
          this._oval(footX, footY, 3.6, 2.5, [2, 3].includes(this.slot) ? coatLight : lcol);
        }
      }

      const tailWag = Math.sin(this.tailPhase) * (tier === "happy" || this.happyTimer > 0 ? 9.5 : 6.5);
      const tailBase = this._proj(-14 * bodyLenScale, 0, zBase + legH + 7, fx, fy, rx, ry, wiggle);
      if (this.slot === 3) {
        const tailTip = this._proj(-17.5 * bodyLenScale, tailWag * 0.25, zBase + legH + 10, fx, fy, rx, ry, wiggle);
        this._line(tailBase[0], tailBase[1], tailTip[0], tailTip[1], coat, 5);
      } else {
        const tailTip = this._proj(
          -23 * bodyLenScale,
          tailWag * 0.45,
          zBase + legH + 14 + Math.abs(Math.sin(this.tailPhase)) * 3.0,
          fx,
          fy,
          rx,
          ry,
          wiggle
        );
        this._line(tailBase[0], tailBase[1], tailTip[0], tailTip[1], coatDark, 4);
        if (this.slot === 5) {
          this._oval(tailTip[0], tailTip[1], 4.8, 4.8, coatLight, coatDark, 1);
        }
      }

      const bodyZ = zBase + legH + 5.5;
      const rearPt = this._proj(-8 * bodyLenScale, 0, bodyZ, fx, fy, rx, ry, wiggle);
      const midPt = this._proj(0, 0, bodyZ + 0.5, fx, fy, rx, ry, wiggle * 0.8);
      const chestPt = this._proj(8 * bodyLenScale, 0, bodyZ + 1.8, fx, fy, rx, ry, wiggle * 0.6);
      const neckPt = this._proj(11 * bodyLenScale, 0, bodyZ + 6.0, fx, fy, rx, ry, wiggle * 0.4);
      const headFwd = 15.5 * bodyLenScale;
      const headZ = bodyZ + 16.5 - this.petSquish * 2.0;
      const headSway = isGrabbed ? wiggle * 0.25 : 0.0;
      const headPt = this._proj(headFwd, 0, headZ, fx, fy, rx, ry, headSway);

      const outCol = tier === "angry" ? "#dc2626" : tier === "grumpy" ? "#f97316" : coatDark;
      this._oval(rearPt[0], rearPt[1], 11.5, 9.5, coat, outCol, 1.5);
      this._oval(midPt[0], midPt[1], 12.5, 10.0, coat, outCol, 1.5);
      this._oval(chestPt[0], chestPt[1], 10.5, 9.0, [2, 3, 4].includes(this.slot) ? coatLight : coat, outCol, 1.5);

      const collarPt = this._proj(10.5 * bodyLenScale, 0, bodyZ + 5.5, fx, fy, rx, ry, wiggle * 0.4);
      this._oval(collarPt[0], collarPt[1], 8.5, 4.2, collarCol, "#0f172a", 1);

      this._line(neckPt[0], neckPt[1], headPt[0], headPt[1], coat, 12);
      this._oval(headPt[0], headPt[1], 9.2, 8.6, coat, outCol, 1.5);

      if (this.slot === 5) {
        const puffPt = this._proj(headFwd - 0.5, 0, headZ + 7.5, fx, fy, rx, ry, headSway);
        this._oval(puffPt[0], puffPt[1], 6.5, 4.5, coatLight, coatDark, 1);
      }

      for (const side of [-1, 1]) {
        const earBase = this._proj(headFwd - 1.0, side * 6.5, headZ + 5.5, fx, fy, rx, ry, headSway);
        if ([2, 3].includes(this.slot)) {
          const earTip = this._proj(headFwd - 1.8, side * 7.8, headZ + 13.5, fx, fy, rx, ry, headSway);
          ctx.beginPath();
          ctx.moveTo(earBase[0] - 3.2, earBase[1]);
          ctx.lineTo(earTip[0], earTip[1]);
          ctx.lineTo(earBase[0] + 3.2, earBase[1]);
          ctx.closePath();
          ctx.fillStyle = earCol;
          ctx.fill();
          ctx.strokeStyle = outCol;
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          const earTip = this._proj(headFwd - 3.5, side * 8.8, headZ - 1.8, fx, fy, rx, ry, headSway);
          this._line(earBase[0], earBase[1], earTip[0], earTip[1], earCol, this.slot === 5 ? 5.0 : 4.5);
        }
      }

      const snoutPt = this._proj(headFwd + 8.5, 0, headZ - 1.5, fx, fy, rx, ry, headSway);
      const nosePt = this._proj(headFwd + 12.5, 0, headZ + 0.5, fx, fy, rx, ry, headSway);
      this._oval(snoutPt[0], snoutPt[1], 6.2, 4.5, coatLight, outCol, 1);
      this._oval(nosePt[0], nosePt[1], 2.5, 2.0, "#0f172a");

      const showHappyFace =
        (tier === "happy" || (this.happyTimer > 0 && !this.isAnnoyed)) &&
        !["carry_bone", "carry_ball"].includes(this.state);
      if (this.mouthOpen > 0.7 || showHappyFace) {
        this._oval(snoutPt[0] + fx * 2.0, snoutPt[1] + 2.8, 2.6, 2.2, "#fb7185", "#9f1239", 0.9);
      }

      for (const side of [-1, 1]) {
        if (2.5 * fy + side * 4.5 * ry > -0.6) {
          const [ex, ey] = this._proj(headFwd + 2.5, side * 4.5, headZ + 2.2, fx, fy, rx, ry, headSway);
          if (showHappyFace) {
            this._arc(ex, ey + 0.1, 2.6, 2.3, 15, 150, "#0f172a", 2);
            const [cxB, cyB] = this._proj(headFwd + 2.0, side * 6.0, headZ - 0.5, fx, fy, rx, ry, headSway);
            this._oval(cxB, cyB, 2.3, 1.4, "#f9a8d4");
          } else if (tier === "angry") {
            this._oval(ex, ey, 2.2, 2.2, "#facc15", "#0f172a", 1);
            this._oval(ex, ey, 1.0, 1.0, "#0f172a");
            const [bx1, by1] = this._proj(headFwd + 1.0, side * 6.2, headZ + 5.2, fx, fy, rx, ry, headSway);
            const [bx2, by2] = this._proj(headFwd + 5.0, side * 2.2, headZ + 3.0, fx, fy, rx, ry, headSway);
            this._line(bx1, by1, bx2, by2, "#dc2626", 2.2);
          } else if (tier === "grumpy" && !isChasing) {
            this._oval(ex, ey + 0.4, 2.1, 1.4, "#0f172a");
            const [bx1, by1] = this._proj(headFwd + 1.4, side * 5.8, headZ + 3.8, fx, fy, rx, ry, headSway);
            const [bx2, by2] = this._proj(headFwd + 4.8, side * 2.8, headZ + 3.0, fx, fy, rx, ry, headSway);
            this._line(bx1, by1, bx2, by2, "#c2410c", 1.8);
          } else {
            this._oval(ex, ey, 2.1, 2.1, this.slot === 2 ? "#38bdf8" : "#0f172a");
            this._oval(ex - 0.5, ey - 0.6, 0.7, 0.7, "#ffffff");
          }
        }
      }

      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      if (this.state === "chase_bone") {
        ctx.fillStyle = "#f59e0b";
        ctx.fillText("🦴!", headPt[0], headPt[1] - 16);
      } else if (this.state === "chase_ball") {
        ctx.fillStyle = "#38bdf8";
        ctx.fillText("⚽!", headPt[0], headPt[1] - 16);
      }

      if (tier === "angry" && !isChasing) {
        const pulse = Math.sin(this.angryPulse) * 1.5;
        const ax = headPt[0] - fx * 8 + 7;
        const ay = headPt[1] - 12 + pulse;
        this._line(ax - 3, ay - 3, ax - 1, ay - 1, "#dc2626", 2);
        this._line(ax + 3, ay - 3, ax + 1, ay - 1, "#dc2626", 2);
        this._line(ax - 3, ay + 3, ax - 1, ay + 1, "#dc2626", 2);
        this._line(ax + 3, ay + 3, ax + 1, ay + 1, "#dc2626", 2);
      }

      for (const pFx of this.fxParticles) {
        if (pFx.kind === "spark") {
          ctx.fillStyle = "#f59e0b";
          ctx.font = "bold 10px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("✦", pFx.x, pFx.y);
        } else if (pFx.kind === "dust") {
          this._oval(pFx.x, pFx.y, 4.5, 3.8, "#e2e8f0");
        }
      }

      this._drawNametag(headPt[0], headPt[1]);
    }

    destroy() {
      this.releasePullTask();
      this.releaseTakenBone();
      this.releaseTakenBall();
      window.removeEventListener("mousemove", this._onHoverCheck);
      window.removeEventListener("mousemove", this._onMouseMove);
      window.removeEventListener("mouseup", this._onMouseUp);
      this.canvas.remove();
    }
  }

  // ===========================================================================
  // DOG SWARM MANAGER (OTOMATIS TAMBAH ANJING & MUNCULKAN SOAL/GAMBAR)
  // ===========================================================================
  class DogSwarmManager {
    constructor(config = {}) {
      this.sw = window.innerWidth;
      this.sh = window.innerHeight;

      this.userAge = Math.max(6, Math.min(99, parseInt(config.age, 10) || 15));
      this.petName = (config.petName || "").trim().slice(0, 14);
      this.surveyGoal = config.surveyGoal || "Focus on Work / Tasks";
      this.profile = getUserProfile(this.userAge);

      this.maxItemsOnScreen = Math.max(12, Math.min(22, Math.floor((this.sw * this.sh) / 85000)));
      this.phaseLevel = 1;
      this.phase = "companion";
      this.grayscaleCurrent = 0.0;
      this.grayscaleTarget = 0.0;

      // Timer otomatis seiring waktu (detik)
      this.autoPhaseTimer = AUTO_PHASE_INTERVAL_SECONDS;
      this.autoPullTimer = Math.min(10, AUTO_PULL_INTERVAL_SECONDS);
      this.autoPullCycleIdx = 0;

      this.notes = [];
      this.photos = [];
      this.mathNotes = [];
      this.bones = [];
      this.balls = [];

      this.jokeDeck = [];
      this.lastJokeIdx = -1;
      this.angryPhotoDeck = [];
      this.chillPhotoDeck = [];
      this.photoSizeCache = {};

      this.dogs = [];
      this.selectedDog = null;
      this.cursorHijacked = false;
      this.active = true;
      this.mouseX = this.sw * 0.5;
      this.mouseY = this.sh * 0.5;

      this._preloadPhotoSizes();
      this._buildContextMenu();
      this._bindGlobalEvents();
      this._initBallsAndBone();

      const firstProfile = DOG_PROFILES[0];
      const firstName = this.petName || firstProfile.default_name;
      this.primaryDog = new DogAgent(this, firstProfile, firstName, true, "left", "enter", null);
      this.dogs.push(this.primaryDog);
      setTimeout(() => {
        if (this.active && this.primaryDog) this.primaryDog.startPeekCompanion();
      }, 120);

      this._lastTickTs = performance.now();
      this._intervalId = setInterval(() => this._tick(), 16);
    }

    get isKidsMode() {
      return this.userAge < 12;
    }

    activeDogCount() {
      return this.dogs.filter((d) => d.state !== "leave_screen").length;
    }

    isCursorHijacked() {
      return this.dogs.some((d) => ["chase_cursor", "steal_cursor"].includes(d.state));
    }

    setCursorHijackedVisual(active, hx, hy) {
      this.cursorHijacked = active;
      if (active) {
        document.documentElement.classList.add("anjing-cursor-hijacked");
        fakeCursorEl.style.display = "block";
        fakeCursorEl.style.transform = `translate3d(${Math.round(hx)}px, ${Math.round(hy)}px, 0)`;
      } else {
        document.documentElement.classList.remove("anjing-cursor-hijacked");
        fakeCursorEl.style.display = "none";
      }
    }

    notifyCursorKnockback(knockX, knockY) {
      this.mouseX = knockX;
      this.mouseY = knockY;
      fakeCursorEl.style.display = "block";
      fakeCursorEl.style.transform = `translate3d(${Math.round(knockX)}px, ${Math.round(knockY)}px, 0)`;
      if (!this.isCursorHijacked()) {
        setTimeout(() => {
          if (!this.isCursorHijacked()) fakeCursorEl.style.display = "none";
        }, 420);
      }
    }

    setPaused(paused) {
      const isPaused = Boolean(paused);
      this.active = !isPaused;
      rootOverlay.style.display = isPaused ? "none" : "block";
      for (const d of this.dogs) d.paused = isPaused;
      if (isPaused) {
        this.setCursorHijackedVisual(false, 0, 0);
        this.hideMenu();
      } else {
        this._lastTickTs = performance.now();
      }
    }

    _preloadPhotoSizes() {
      for (const fname of [...ANGRY_PHOTOS, ...CHILL_PHOTOS]) {
        const img = new Image();
        img.onload = () => {
          const iw = img.naturalWidth || 220;
          const ih = img.naturalHeight || 220;
          const sc = Math.min(220.0 / Math.max(1, iw), 220.0 / Math.max(1, ih), 1.0);
          this.photoSizeCache[fname] = [Math.max(165, Math.round(iw * sc) + 16), Math.max(135, Math.round(ih * sc) + 44)];
        };
        img.src = getAssetUrl(fname);
      }
    }

    _bindGlobalEvents() {
      window.addEventListener("resize", () => {
        this.sw = window.innerWidth;
        this.sh = window.innerHeight;
      });
      window.addEventListener(
        "mousemove",
        (e) => {
          this.mouseX = e.clientX;
          this.mouseY = e.clientY;
        },
        { passive: true }
      );
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") this.hideMenu();
      });
      window.addEventListener("mousedown", (e) => {
        if (this.menuEl && !this.menuEl.contains(e.target)) this.hideMenu();
      });
    }

    _initBallsAndBone() {
      const ball1 = new BallItem(this, 1, "#ef4444", "#fca5a5", this.sw * 0.35, this.sh * 0.45);
      const ball2 = new BallItem(this, 2, "#3b82f6", "#93c5fd", this.sw * 0.65, this.sh * 0.5);
      this.balls.push(ball1, ball2);
      const bone = new BoneItem(this, this.sw * 0.5, this.sh * 0.35);
      this.bones.push(bone);
    }

    _ensureTwoBallsAndOneBone() {
      while (this.balls.length < 2) {
        const bId = this.balls.length + 1;
        const col = bId === 1 ? "#ef4444" : "#3b82f6";
        const acc = bId === 1 ? "#fca5a5" : "#93c5fd";
        this.balls.push(new BallItem(this, bId, col, acc));
      }
      while (this.bones.length < 1) {
        this.bones.push(new BoneItem(this));
      }
    }

    dropBoneNow() {
      this._ensureTwoBallsAndOneBone();
      if (this.bones[0]) this.bones[0].tossRandom();
    }

    tossBallNow() {
      this._ensureTwoBallsAndOneBone();
      if (this.balls.length > 0) randChoice(this.balls).tossRandom();
    }

    alertDogsForBone(bone) {
      if (!bone || !bone.alive) return;
      for (const d of this.dogs) {
        if (d.state !== "leave_screen") d.noticeBone(bone);
      }
    }

    alertDogsForBoneSteal(bone, carrier) {
      if (!bone || !bone.alive) return;
      for (const d of this.dogs) {
        if (d !== carrier && d.state !== "leave_screen" && !d._isBusy() && Math.random() < 0.7) {
          d.noticeBone(bone);
        }
      }
    }

    alertDogsForBall(ball, urgent = false) {
      if (!ball || !ball.alive) return;
      for (const d of this.dogs) {
        if (d.state !== "leave_screen") d.noticeBall(ball, urgent);
      }
    }

    isPopupHeldByBalls() {
      return this.balls.some((b) => b.alive && (b.state === "held" || (b.userThrown && Math.hypot(b.vx, b.vy) > 5.0)));
    }

    holdBackPopupsWithBall(ball) {
      const [bx, by] = ball.centerWorld();
      for (const popList of [this.notes, this.photos, this.mathNotes]) {
        for (const item of [...popList]) {
          const [x1, y1, x2, y2] = item.getRect(18);
          if (x1 <= bx && bx <= x2 && y1 <= by && by <= y2) {
            const pxC = (x1 + x2) * 0.5;
            const pyC = (y1 + y2) * 0.5;
            const pushX = pxC - bx;
            const pushY = pyC - by;
            const mag = Math.max(1.0, Math.hypot(pushX, pushY));
            const nx = Math.max(12.0, Math.min(this.sw - item.w - 12, item.x + (pushX / mag) * 14.0));
            const ny = Math.max(28.0, Math.min(this.sh - item.h - 28, item.y + (pushY / mag) * 14.0));
            item.setPos(nx, ny);
            ball.vx = -ball.vx * 0.75;
            ball.vy = -ball.vy * 0.75;
          }
        }
      }
    }

    _pickDogProfileAndName(indexZeroBased) {
      const prof = DOG_PROFILES[indexZeroBased % DOG_PROFILES.length];
      if (indexZeroBased === 0 && this.petName) return [prof, this.petName];
      const used = new Set(this.dogs.filter((d) => d.name).map((d) => d.name.trim().toLowerCase()));
      const baseName = prof.default_name;
      if (!used.has(baseName.toLowerCase())) return [prof, baseName];
      let n = 2;
      while (used.has(`${baseName} ${n}`.toLowerCase())) n += 1;
      return [prof, `${baseName} ${n}`];
    }

    _buildContextMenu() {
      const menu = document.createElement("div");
      Object.assign(menu.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        background: "#1e293b",
        color: "#f8fafc",
        border: "1px solid #475569",
        borderRadius: "6px",
        boxShadow: "0 12px 28px rgba(0,0,0,0.45)",
        padding: "4px 0",
        fontSize: "12px",
        minWidth: "265px",
        display: "none",
        pointerEvents: "auto",
        zIndex: "2147483647",
      });

      const addStatus = () => {
        const div = document.createElement("div");
        Object.assign(div.style, {
          padding: "6px 12px",
          color: "#94a3b8",
          fontWeight: "bold",
          borderBottom: "1px solid #334155",
          marginBottom: "3px",
        });
        menu.appendChild(div);
        return div;
      };

      const addSep = () => {
        const hr = document.createElement("div");
        Object.assign(hr.style, { height: "1px", background: "#334155", margin: "4px 0" });
        menu.appendChild(hr);
      };

      const addItem = (label, onClick) => {
        const btn = document.createElement("div");
        btn.textContent = label;
        Object.assign(btn.style, { padding: "5px 12px", cursor: "pointer", whiteSpace: "nowrap" });
        btn.addEventListener("mouseenter", () => {
          btn.style.background = "#d97706";
          btn.style.color = "#ffffff";
        });
        btn.addEventListener("mouseleave", () => {
          btn.style.background = "transparent";
          btn.style.color = "#f8fafc";
        });
        btn.addEventListener("click", () => {
          this.hideMenu();
          onClick();
        });
        menu.appendChild(btn);
        return btn;
      };

      this.menuStatusEl = addStatus();
      this.menuRenameEl = addItem("✏️ Rename Dog", () => this.renameSelectedDog());
      addItem("🦴 Toss Bone", () => this.dropBoneNow());
      addItem("⚽ Toss Ball", () => this.tossBallNow());
      addSep();
      addItem("Next Phase (+1 Dog)", () => this.nextPhase());
      addItem("Prev Phase (-1 Dog)", () => this.prevPhase());
      addItem("Reset Phase 1 (1 Dog)", () => this.resetCalm());
      addSep();
      addItem("Pull Photo Now (Anjing 1-8)", () => this.triggerPull("photo", true));
      addItem("Pull Joke Notepad", () => this.triggerPull("note", true));
      addItem("Pull Quiz (A/B - Multi-Subject)", () => this.triggerPull("math", true));
      addItem("Pull Goal Reminder", () => this.triggerPull("survey", true));
      this.menuAgeEl = addItem("Set Quiz Age...", () => {
        const val = window.prompt("Enter User Age (6 - 99):", String(this.userAge));
        if (val !== null) this.setUserAge(val);
      });
      addSep();
      addItem("Close Photos & Joke Notepads", () => this.closeNonMathItems());
      addItem("Quit All Dogs", () => this.quitAll());

      rootOverlay.appendChild(menu);
      this.menuEl = menu;
    }

    showMenu(event, dog = null) {
      this.selectedDog = dog;
      const target = dog || this.primaryDog;
      if (target) {
        const moodVal = Math.round(target.mood);
        const sign = moodVal > 0 ? "+" : "";
        this.menuStatusEl.textContent = `${target.name} • ${target.breed} | Mood ${sign}${moodVal} (${target.moodLabel()}) | P${this.phaseLevel}`;
        this.menuRenameEl.textContent = `✏️ Rename '${target.name}'`;
      }
      this.menuAgeEl.textContent = `Set Quiz Age (Now: ${this.userAge} • ${getAgeLevelLabel(this.userAge)})`;

      this.menuEl.style.display = "block";
      const mw = this.menuEl.offsetWidth || 265;
      const mh = this.menuEl.offsetHeight || 380;
      const px = Math.min(this.sw - mw - 8, Math.max(8, event.clientX));
      const py = Math.min(this.sh - mh - 8, Math.max(8, event.clientY));
      this.menuEl.style.left = `${px}px`;
      this.menuEl.style.top = `${py}px`;
    }

    hideMenu() {
      if (this.menuEl) this.menuEl.style.display = "none";
    }

    renameSelectedDog() {
      const target = this.dogs.includes(this.selectedDog) ? this.selectedDog : this.primaryDog;
      if (!target) return;
      const nextName = window.prompt(`Rename '${target.name}' (${target.breed}) — max 14 chars:`, target.name);
      if (nextName !== null) {
        const cleaned = nextName.trim().slice(0, 14);
        if (cleaned) {
          target.name = cleaned;
          target.draw();
        }
      }
    }

    setUserAge(newAge) {
      this.userAge = Math.max(6, Math.min(99, parseInt(newAge, 10) || this.userAge));
      this.profile = getUserProfile(this.userAge);
      try {
        if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({ dog_user_age: this.userAge });
        }
      } catch (_) {}
    }

    _setDogCount(targetCount, forceAngry = false) {
      const capped = Math.max(1, Math.min(DOG_PROFILES.length, parseInt(targetCount, 10) || 1));
      const active = this.dogs.filter((d) => d.state !== "leave_screen");
      while (active.length < capped) {
        const idx = active.length;
        const [prof, dogName] = this._pickDogProfileAndName(idx);
        const initMood = forceAngry ? Number(randInt(-100, -65)) : null;
        const dog = new DogAgent(this, prof, dogName, false, randChoice(["left", "right", "top", "bottom"]), "enter", initMood);
        this.dogs.push(dog);
        active.push(dog);
      }
      while (active.length > capped && active.length > 1) {
        const extra = active.pop();
        if (!extra.isPrimary) extra.startLeaveScreen();
      }
    }

    spawnCompanionGreeting(side, yPos) {
      if (this.isPopupHeldByBalls()) return;
      const spec = randChoice(COMPANION_GREETINGS);
      const nx = side === "left" ? 86 : Math.max(40, this.sw - spec.w - 86);
      const ny = Math.max(55, Math.min(this.sh - spec.h - 70, Math.round(yPos - 20)));
      this.notes.push(new NotepadNote(rootOverlay, nx, ny, -1, spec, (n) => this.onNoteClosed(n), "#38bdf8", "#e0f2fe"));
    }

    setPhaseLevel(level, spawnPull = true) {
      const lv = Math.max(1, Math.min(8, parseInt(level, 10) || 1));
      this.phaseLevel = lv;
      const dogTarget = Math.min(DOG_PROFILES.length, lv);

      if (lv === 1) {
        this.phase = "companion";
        this.grayscaleTarget = 0.0;
        this._setDogCount(1, false);
      } else if (lv === 2) {
        this.phase = "nudge";
        this._setDogCount(dogTarget, false);
        if (this.profile.grayscale_enabled) this.grayscaleTarget = 0.3;
        if (spawnPull) this.triggerPull("note", true);
      } else if (lv === 3) {
        this.phase = "friction";
        this._setDogCount(dogTarget, false);
        if (this.profile.grayscale_enabled) this.grayscaleTarget = 0.6;
        if (spawnPull) this.triggerPull("math", true);
      } else if (lv === 4) {
        this.phase = "intense";
        this._setDogCount(dogTarget, false);
        if (this.profile.grayscale_enabled) this.grayscaleTarget = 0.85;
        if (spawnPull) this.triggerPull("photo", true);
      } else {
        this.phase = "chaos";
        const angryChaos = Boolean(this.profile.chaos_enabled);
        this._setDogCount(angryChaos ? dogTarget : Math.min(dogTarget, 4), angryChaos);
        if (this.profile.grayscale_enabled) this.grayscaleTarget = 1.0;
        if (angryChaos) {
          for (const d of this.dogs) {
            if (d.state !== "leave_screen") {
              d.mood = Number(randInt(-100, -65));
              d.mouthOpen = 3.5;
            }
          }
        }
        if (spawnPull) this.triggerPull("math", true);
      }
    }

    nextPhase() {
      this.setPhaseLevel(this.phaseLevel + 1, true);
    }

    prevPhase() {
      this.setPhaseLevel(this.phaseLevel - 1, false);
    }

    resetCalm() {
      this.autoPhaseTimer = AUTO_PHASE_INTERVAL_SECONDS;
      this.autoPullTimer = AUTO_PULL_INTERVAL_SECONDS;
      this.setPhaseLevel(1, false);
      if (this.primaryDog) this.primaryDog.mood = Number(randInt(10, 100));
      this.closeNonMathItems();
      for (const m of [...this.mathNotes]) m.forceClose();
      this.mathNotes = [];
    }

    removeExtraDog(dog) {
      const idx = this.dogs.indexOf(dog);
      if (idx !== -1 && !dog.isPrimary) {
        this.dogs.splice(idx, 1);
        dog.destroy();
      }
    }

    triggerPull(kind, force = false) {
      if (!force && this.isPopupHeldByBalls()) return;
      const active = this.dogs.filter((d) => d.state !== "leave_screen");
      if (active.length === 0) return;

      const target = this.selectedDog;
      if (active.includes(target) && (force || !target._isBusy())) {
        if (force && target._isBusy()) {
          target.releasePullTask();
          target.releaseTakenBone();
          target.releaseTakenBall();
          target.state = "wander";
        }
        target.startPullSequence(kind);
        return;
      }

      const idle = active.filter((d) => !d._isBusy());
      if (idle.length > 0) {
        randChoice(idle).startPullSequence(kind);
      } else if (force) {
        const chosen = randChoice(active);
        chosen.releasePullTask();
        chosen.releaseTakenBone();
        chosen.releaseTakenBall();
        chosen.state = "wander";
        chosen.startPullSequence(kind);
      }
    }

    _updateAutoTimers(dt) {
      // 1. Otomatis menambah anjing (naik fase sampai MAX_AUTO_PHASE_LEVEL)
      if (this.phaseLevel < MAX_AUTO_PHASE_LEVEL) {
        this.autoPhaseTimer -= dt;
        if (this.autoPhaseTimer <= 0) {
          this.autoPhaseTimer = AUTO_PHASE_INTERVAL_SECONDS;
          this.setPhaseLevel(this.phaseLevel + 1, false);
        }
      }

      // 2. Otomatis memunculkan soal / gambar / note secara berkala
      this.autoPullTimer -= dt;
      if (this.autoPullTimer <= 0) {
        this.autoPullTimer = AUTO_PULL_INTERVAL_SECONDS;
        const totalWindows = this.notes.length + this.photos.length + this.mathNotes.length;
        if (totalWindows < this.maxItemsOnScreen && !this.isPopupHeldByBalls()) {
          const schedule = ["math", "photo", "note", "survey"];
          const nextKind = schedule[this.autoPullCycleIdx % schedule.length];
          this.autoPullCycleIdx += 1;
          this.triggerPull(nextKind, false);
        }
      }
    }

    getPhotoCardSize(filename) {
      if (this.photoSizeCache[filename]) return this.photoSizeCache[filename];
      return [236, 240];
    }

    pickMoodPhoto(isAngry = false) {
      const pool = isAngry ? ANGRY_PHOTOS : CHILL_PHOTOS;
      const deck = isAngry ? this.angryPhotoDeck : this.chillPhotoDeck;
      const openFiles = new Set(this.photos.map((p) => p.filename));
      for (let i = deck.length - 1; i >= 0; i--) {
        if (openFiles.has(deck[i])) deck.splice(i, 1);
      }
      if (deck.length === 0) {
        let cand = pool.filter((f) => !openFiles.has(f));
        if (cand.length === 0) cand = [...pool];
        shuffleArray(cand);
        deck.push(...cand);
      }
      return deck.shift();
    }

    pickUniqueJoke() {
      const activeIdx = new Set(this.notes.map((n) => n.noteIdx));
      this.jokeDeck = this.jokeDeck.filter((i) => !activeIdx.has(i));
      if (this.jokeDeck.length === 0) {
        const all = ENGLISH_JOKES.map((_, i) => i);
        let cand = all.filter((i) => !activeIdx.has(i) && i !== this.lastJokeIdx);
        if (cand.length === 0) cand = all.filter((i) => !activeIdx.has(i));
        if (cand.length === 0) cand = all;
        shuffleArray(cand);
        this.jokeDeck = cand;
      }
      const idx = this.jokeDeck.shift();
      this.lastJokeIdx = idx;
      return [idx, ENGLISH_JOKES[idx]];
    }

    static overlapArea(r1, r2) {
      const ix1 = Math.max(r1[0], r2[0]);
      const iy1 = Math.max(r1[1], r2[1]);
      const ix2 = Math.min(r1[2], r2[2]);
      const iy2 = Math.min(r1[3], r2[3]);
      if (ix2 <= ix1 || iy2 <= iy1) return 0.0;
      return (ix2 - ix1) * (iy2 - iy1);
    }

    findScreenSlot(objW, objH) {
      const mx = 34;
      const my = 42;
      const maxX = Math.max(mx + 10, this.sw - objW - mx);
      const maxY = Math.max(my + 10, this.sh - objH - 56);

      const occupied = [
        ...this.notes.map((n) => n.getRect(16)),
        ...this.photos.map((p) => p.getRect(16)),
        ...this.mathNotes.map((m) => m.getRect(16)),
      ];
      for (const d of this.dogs) {
        if (d.reservedRect !== null) {
          const [rx1, ry1, rx2, ry2] = d.reservedRect;
          occupied.push([rx1 - 16, ry1 - 16, rx2 + 16, ry2 + 16]);
        }
      }

      let best = null;
      let bestScore = Infinity;
      for (let i = 0; i < 120; i++) {
        const cx = randInt(mx, maxX);
        const cy = randInt(my, maxY);
        const cand = [cx, cy, cx + objW, cy + objH];
        const ovDest = occupied.reduce((s, occ) => s + DogSwarmManager.overlapArea(cand, occ), 0);
        if (ovDest > 0) continue;

        const corridors = {
          left: [0, cy, cx + objW, cy + objH],
          right: [cx, cy, this.sw, cy + objH],
          top: [cx, 0, cx + objW, cy + objH],
          bottom: [cx, cy, cx + objW, this.sh],
        };
        const dists = {
          left: cx,
          right: this.sw - (cx + objW),
          top: cy,
          bottom: this.sh - (cy + objH),
        };
        for (const side of Object.keys(corridors)) {
          const score = occupied.reduce((s, occ) => s + DogSwarmManager.overlapArea(corridors[side], occ), 0) * 100.0 + dists[side] * 0.25;
          if (score < bestScore) {
            best = [cx, cy, side];
            bestScore = score;
          }
        }
        if (best && bestScore < 120) break;
      }
      if (best !== null) return best;
      const cx = randInt(mx, maxX);
      const cy = randInt(my, maxY);
      return [cx, cy, cx < this.sw * 0.5 ? "left" : "right"];
    }

    onNoteClosed(note) {
      const idx = this.notes.indexOf(note);
      if (idx !== -1) this.notes.splice(idx, 1);
      for (const d of this.dogs) {
        if (d.activeItem === note) {
          d.releasePullTask();
          d.state = "wander";
        }
      }
    }

    onPhotoClosed(photo) {
      const idx = this.photos.indexOf(photo);
      if (idx !== -1) this.photos.splice(idx, 1);
      for (const d of this.dogs) {
        if (d.activeItem === photo) {
          d.releasePullTask();
          d.state = "wander";
        }
      }
    }

    onMathClosed(mNote) {
      const idx = this.mathNotes.indexOf(mNote);
      if (idx !== -1) this.mathNotes.splice(idx, 1);
      for (const d of this.dogs) {
        if (d.activeItem === mNote) {
          d.releasePullTask();
          d.state = "wander";
        }
      }
    }

    onMathWrong(ownerDog) {
      const targets = this.dogs.includes(ownerDog) ? [ownerDog] : this.dogs;
      for (const d of targets) {
        d.changeMood(-35.0);
        d.mouthOpen = 3.6;
        if (d.state === "sit") d.state = "wander";
      }
    }

    closeNonMathItems() {
      for (const d of this.dogs) {
        if (d.pullKind !== "math") {
          d.releasePullTask();
          if (["go_to_edge", "grab_offscreen", "drag_in"].includes(d.state)) d.state = "wander";
        }
      }
      for (const n of [...this.notes]) n.close();
      this.notes = [];
      for (const p of [...this.photos]) p.close();
      this.photos = [];
    }

    quitAll() {
      this.active = false;
      clearInterval(this._intervalId);
      this.setCursorHijackedVisual(false, 0, 0);
      rootOverlay.classList.remove("anjing-grayscale-active");
      this.closeNonMathItems();
      for (const m of [...this.mathNotes]) m.forceClose();
      this.mathNotes = [];
      for (const b of [...this.bones]) b.destroy();
      this.bones = [];
      for (const bl of [...this.balls]) bl.destroy();
      this.balls = [];
      for (const d of [...this.dogs]) d.destroy();
      this.dogs = [];
      this.hideMenu();
    }

    getStatus() {
      const primary = this.primaryDog || this.dogs[0] || null;
      return {
        active: this.active,
        dogCount: this.activeDogCount(),
        name: primary ? primary.name : "-",
        breed: primary ? primary.breed : "-",
        mood: primary ? Math.round(primary.mood) : 0,
        moodLabel: primary ? primary.moodLabel() : "Off",
        phaseLevel: this.phaseLevel,
        phase: this.phase,
        userAge: this.userAge,
        ballsCount: this.balls.length,
        bonesCount: this.bones.length,
      };
    }

    _updateGrayscale(dt) {
      const diff = this.grayscaleTarget - this.grayscaleCurrent;
      if (Math.abs(diff) >= 0.004) {
        this.grayscaleCurrent += diff * Math.min(1.0, dt * 2.2);
      } else {
        this.grayscaleCurrent = this.grayscaleTarget;
      }
      if (this.grayscaleCurrent > 0.005) {
        rootOverlay.classList.add("anjing-grayscale-active");
        rootOverlay.style.setProperty("--anjing-gray", this.grayscaleCurrent.toFixed(3));
      } else {
        rootOverlay.classList.remove("anjing-grayscale-active");
      }
    }

    _tick() {
      if (!this.active) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.004, (now - this._lastTickTs) / 1000));
      this._lastTickTs = now;
      const step = dt / 0.04;

      try {
        this._updateAutoTimers(dt);
        this._updateGrayscale(dt);
        this._ensureTwoBallsAndOneBone();

        for (const bl of [...this.balls]) {
          bl.update(step);
          bl.draw();
        }
        for (const b of [...this.bones]) {
          b.update(step);
          b.draw();
        }
        for (const d of [...this.dogs]) {
          d.update(step);
          d.draw();
        }
      } catch (_) {}
    }
  }
// Anjing TIDAK dibuat sama sekali sampai web PawFocus menekan "Start".
  let swarm = null;
  rootOverlay.style.display = "none"; // overlay kosong disembunyikan sampai Start

  // Ubah konstanta ini sesuai folder ekstensi: "anjing", "kucing", "bebek", atau "monyet"
  const EXTENSION_SPECIES = "anjing";
  const USAGE_KEY = "dogUsageTimerState";
  const WEB_URL_KEY = "pawfocusWebUrl";
  const OVERRIDE_KEY = "dogOverride";

  let pendingSettings = { age: null, petName: "", surveyGoal: "" };

  function startSwarm() {
    if (!swarm) {
      swarm = new DogSwarmManager();
      if (pendingSettings.age != null) swarm.setUserAge(pendingSettings.age);
      if (pendingSettings.surveyGoal) swarm.surveyGoal = pendingSettings.surveyGoal;
      if (pendingSettings.petName) {
        swarm.petName = pendingSettings.petName;
        if (swarm.primaryDog) {
          swarm.primaryDog.name = pendingSettings.petName;
          swarm.primaryDog.draw();
        }
      }
    }
    swarm.setPaused(false);
  }

  function stopSwarm() {
    if (!swarm) return;
    // quitAll() menghentikan interval & menghapus semua anjing, bola, tulang, dan catatan.
    swarm.quitAll();
    swarm = null;
    rootOverlay.style.display = "none";
  }

  function setRunning(shouldRun) {
    if (shouldRun) startSwarm();
    else stopSwarm();
  }

  function applySettingsToSwarm(data) {
    if (!data) return;

    if (typeof data.age !== "undefined" && data.age !== null) {
      pendingSettings.age = data.age;
      if (swarm) swarm.setUserAge(data.age);
    }

    if (typeof data.petName === "string" && data.petName.trim()) {
      const cleanName = data.petName.trim().slice(0, 14);
      pendingSettings.petName = cleanName;
      if (swarm) {
        swarm.petName = cleanName;
        if (swarm.primaryDog) {
          swarm.primaryDog.name = cleanName;
          swarm.primaryDog.draw();
        }
      }
    }

    if (typeof data.surveyGoal === "string" && data.surveyGoal.trim()) {
      pendingSettings.surveyGoal = data.surveyGoal.trim();
      if (swarm) swarm.surveyGoal = pendingSettings.surveyGoal;
    }

    if (typeof data.enabled === "boolean") {
      setRunning(data.enabled);
    }
  }

  // Sumber kebenaran tunggal: dogUsageTimerState.isPlaying (diisi oleh web saat Start/Stop)
  function isSpeciesSelected(res) {
    return !res?.dog_selected_pet || String(res.dog_selected_pet).toLowerCase() === EXTENSION_SPECIES;
  }

  function computeShouldRun(res) {
    const override = res?.dogOverride;
    if (override === "on") return true;
    if (override === "off") return false;
    return res?.[USAGE_KEY]?.isPlaying === true && isSpeciesSelected(res);
  }

  // 1. Saat tab dibuka: jalan HANYA jika sesi fokus di web sedang aktif
  try {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(
        [USAGE_KEY, "dog_selected_pet", "dog_user_age", "dog_pet_name", "dog_survey_goal", OVERRIDE_KEY],
        (res) => {
          applySettingsToSwarm({
            age: res?.dog_user_age,
            petName: res?.dog_pet_name,
            surveyGoal: res?.dog_survey_goal,
            enabled: computeShouldRun(res),
          });
        }
      );

      // 2. Sinkron ke SEMUA tab ketika status berubah (Start/Stop di web / popup)
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "local") return;

        if (changes[USAGE_KEY] || changes.dog_selected_pet || changes[OVERRIDE_KEY]) {
          chrome.storage.local.get([USAGE_KEY, "dog_selected_pet", OVERRIDE_KEY], (res) => {
            setRunning(computeShouldRun(res));
          });
        }
        if (changes.dog_pet_name) applySettingsToSwarm({ petName: changes.dog_pet_name.newValue });
        if (changes.dog_user_age) applySettingsToSwarm({ age: changes.dog_user_age.newValue });
        if (changes.dog_survey_goal) applySettingsToSwarm({ surveyGoal: changes.dog_survey_goal.newValue });
      });
    }
  } catch (_) {}

  // 3. Terima pesan dari Halaman3.html (source: "PAWFOCUS_WEB")
  window.addEventListener("message", (event) => {
    if (event.source !== window || !event.data || event.data.source !== "PAWFOCUS_WEB") return;

    if (event.data.type === "SYNC_PET" && event.data.payload) {
      const p = event.data.payload;
      const isDog = !p.pet || String(p.pet).toLowerCase() === EXTENSION_SPECIES;
      // Hanya jalan jika web bilang sesi aktif (Start) DAN hewan yang dipilih = anjing
      const shouldRun = p.sessionActive === true && isDog;

      const handleSync = (res) => {
        const override = res?.[OVERRIDE_KEY];
        const effective = override === "on" ? true : override === "off" ? false : shouldRun;

        applySettingsToSwarm({
          enabled: effective,
          petName: p.petName,
          age: p.age,
          surveyGoal: p.surveyGoal,
        });

        try {
          const prev = res?.[USAGE_KEY] || {};
          const now = Date.now();
          const startTs = Number(p.sessionStartTs) || now;
          let next;
          if (shouldRun) {
            // Timer dihitung dari waktu Start di web (tidak ke-reset tiap sinkron)
            next = {
              elapsedSeconds: Math.max(0, (now - startTs) / 1000),
              isPlaying: true,
              lastTickTs: now,
            };
          } else if (prev.isPlaying) {
            // Stop: bekukan waktu terakhir
            const delta = prev.lastTickTs ? Math.max(0, (now - Number(prev.lastTickTs)) / 1000) : 0;
            next = {
              elapsedSeconds: (Number(prev.elapsedSeconds) || 0) + delta,
              isPlaying: false,
              lastTickTs: now,
            };
          } else {
            next = { elapsedSeconds: Number(prev.elapsedSeconds) || 0, isPlaying: false, lastTickTs: now };
          }

          const toSave = {
            dogEnabled: shouldRun,
            [USAGE_KEY]: next,
            [WEB_URL_KEY]: location.href.split("#")[0],
          };
          if (shouldRun && prev.isPlaying !== true) toSave[OVERRIDE_KEY] = null;
          if (p.pet) toSave.dog_selected_pet = String(p.pet).toLowerCase().trim();
          if (p.petName) toSave.dog_pet_name = String(p.petName).trim().slice(0, 14);
          if (p.age) toSave.dog_user_age = Math.max(6, Math.min(99, parseInt(p.age, 10) || 15));
          if (p.surveyGoal) toSave.dog_survey_goal = String(p.surveyGoal);
          chrome.storage.local.set(toSave);
        } catch (_) {}
      };

      try {
        if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
          chrome.storage.local.get([USAGE_KEY, OVERRIDE_KEY], handleSync);
        } else {
          handleSync({});
        }
      } catch (_) {}
    }
  });

  // Beri tahu halaman web bahwa content.js sudah siap menerima data
  window.postMessage({ source: "PAWFOCUS_EXT", type: "EXT_READY" }, "*");
})();
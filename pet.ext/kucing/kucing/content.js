(() => {
  if (window.__DESKTOP_CAT_EXT_LOADED__) return;
  window.__DESKTOP_CAT_EXT_LOADED__ = true;

  // ===========================================================================
  // CONSTANTS, PALETTES & PERSONALITIES
  // ===========================================================================
  const AUTO_PHASE_INTERVAL_SECONDS = 90; // Gap antar phase: 90 detik (1.5 menit)
  const MAX_AUTO_PHASE_LEVEL = 6;         // Batas phase otomatis agar tidak terlalu ramai

  const DEFAULT_CAT_NAMES = [
    "Mochi", "Neko", "Oreo", "Luna", "Simba",
    "Cleo", "Boba", "Milo", "Kuro", "Shiro",
    "Tofu", "Ginger", "Paws", "Ciko", "Lumi",
    "Whiskers", "Yuzu", "Ollie", "Coco", "Socks"
  ];

  const CAT_COAT_PALETTES = [
    { body: "#f8fafc", outline: "#64748b", ear: "#fda4af", stripe: "#cbd5e1" },
    { body: "#fed7aa", outline: "#c2410c", ear: "#fda4af", stripe: "#fb923c" },
    { body: "#334155", outline: "#0f172a", ear: "#f472b6", stripe: "#1e293b" },
    { body: "#e2e8f0", outline: "#475569", ear: "#f9a8d4", stripe: "#94a3b8" },
    { body: "#fef3c7", outline: "#b45309", ear: "#fda4af", stripe: "#f59e0b" }
  ];

  const CAT_PERSONALITIES = {
    "Lazy Loaf": {
      speed: 0.90,
      weights: { sit: 0.44, run: 0.14, pounce: 0.22, zoom: 0.20 },
      pullStyles: ["walk", "walk", "pounce"],
      basePrank: 0.05
    },
    "Zoomie Cat": {
      speed: 1.15,
      weights: { sit: 0.14, run: 0.42, pounce: 0.24, zoom: 0.20 },
      pullStyles: ["run", "pounce", "walk"],
      basePrank: 0.09
    },
    "Acrobat Cat": {
      speed: 1.06,
      weights: { sit: 0.16, run: 0.20, pounce: 0.44, zoom: 0.20 },
      pullStyles: ["pounce", "pounce", "run"],
      basePrank: 0.07
    },
    "Chaotic Gremlin": {
      speed: 1.10,
      weights: { sit: 0.14, run: 0.34, pounce: 0.26, zoom: 0.26 },
      pullStyles: ["run", "pounce", "run"],
      basePrank: 0.14
    }
  };

  const SURVEY_REMINDERS = {
    "Focus on Work / Tasks": [
      { title: "Goal Reminder - Focus", w: 268, h: 152, text: "🎯 YOUR GOAL: STAY FOCUSED\n--------------------------\nTake a deep breath and\nfinish one key task first!" },
      { title: "Priority Check - Cat", w: 264, h: 148, text: "🐾 QUICK CHECK-IN\n--------------------------\nStay hydrated and keep\nyour focus sharp!" }
    ],
    "Studying / Exams": [
      { title: "Goal Reminder - Study", w: 266, h: 152, text: "📚 YOUR GOAL: STUDY TIME\n--------------------------\nOpen your notes and knock\nout one topic at a time!" }
    ],
    "Protect Eye Health": [
      { title: "Goal Reminder - Eye Care", w: 268, h: 152, text: "👀 YOUR GOAL: EYE HEALTH\n--------------------------\nFollow the 20-20-20 rule:\nLook 20 ft away for 20 sec\nand blink your eyes now!" }
    ],
    "Sleep Earlier": [
      { title: "Goal Reminder - Sleep", w: 266, h: 152, text: "🌙 YOUR GOAL: SLEEP EARLY\n--------------------------\nDon't stay up too late!\nStart winding down so you\nwake up refreshed tomorrow." }
    ]
  };

  const CAT_JOKES = [
    { title: "Cat Logic - Notepad", w: 230, h: 175, text: "CAT LAW #1\n--------------\nIf I fits, I sits.\nIf I don't fits,\nI still sits on your\nkeyboard anyway.\n\nMeow!" },
    { title: "3 AM Zoomies - Notepad", w: 245, h: 165, text: "NOBODY:\nABSOLUTELY NOBODY:\n------------------\nCat at 3:00 AM:\n*Sprints at Mach 5\nacross the hallway*" },
    { title: "Food Bowl Crisis - Notepad", w: 255, h: 160, text: "EMERGENCY REPORT\n-------------------\nThe bottom of my food\nbowl is 5% visible.\nI am clearly starving." },
    { title: "Cat Hacker - Notepad", w: 235, h: 150, text: "What do you call a cat\nthat steals your cursor?\n\nA certified\npaw-hacker!" }
  ];

  const COMPANION_GREETINGS = [
    { title: "Meow Friend! - Cat", w: 268, h: 158, text: "Purr~ I'm here to keep\nyou company 🐱\n\nPet my head, drop a Fish,\nor play with Feather Toy!" },
    { title: "Desktop Kitty - Cat", w: 268, h: 158, text: "Meow! Watch out for Catnip\non your cursor every 3 min!\n\nRight-click any cat to\nrename or feed it!" }
  ];

  const QUIZ_SUBJECT_STYLES = {
    Math: { border: "#4f46e5", header: "#eef2ff", title: "#1e1b4b", accent: "#4f46e5", icon: "🧮" },
    Science: { border: "#059669", header: "#ecfdf5", title: "#064e3b", accent: "#059669", icon: "🔬" },
    Geography: { border: "#0284c7", header: "#e0f2fe", title: "#0c4a6e", accent: "#0284c7", icon: "🌍" },
    English: { border: "#9333ea", header: "#faf5ff", title: "#581c87", accent: "#9333ea", icon: "📖" },
    History: { border: "#d97706", header: "#fffbeb", title: "#78350f", accent: "#d97706", icon: "🏛️" },
    Logic: { border: "#0d9488", header: "#f0fdfa", title: "#134e4a", accent: "#0d9488", icon: "🧩" }
  };

  const AGE_QUIZ_BANKS = {
    Science: {
      7: [["Which star gives Earth\nlight and warmth?", "The Sun", "The Moon"], ["What do plants need\nto grow healthy?", "Water & Sun", "Plastic"]],
      9: [["What gas do humans\nbreathe in to live?", "Oxygen", "Helium"], ["At what temperature does\nwater freeze into ice?", "0°C", "50°C"]],
      12: [["Which planet is known\nas the Red Planet?", "Mars", "Venus"], ["How do green plants\nmake their own food?", "Photosynthesis", "Hibernation"]],
      15: [["What is the chemical\nsymbol for Gold?", "Au", "Ag"], ["Which organelle is the\npowerhouse of the cell?", "Mitochondria", "Ribosome"]],
      18: [["Which subatomic particle\nhas a negative charge?", "Electron", "Proton"], ["Newton's 2nd Law:\nForce = mass × ...?", "Acceleration", "Velocity"]],
      99: [["Speed of light in vacuum\nis approximately?", "3 × 10⁸ m/s", "3 × 10⁵ m/s"], ["Second Law of Thermo:\nIsolated entropy tends to?", "Increase", "Decrease"]]
    },
    Geography: {
      7: [["What color is most of\nEarth seen from space?", "Blue", "Purple"]],
      9: [["What is the largest\nocean on Earth?", "Pacific Ocean", "Indian Ocean"]],
      12: [["What is the capital\ncity of Indonesia?", "Jakarta", "Surabaya"]],
      15: [["What imaginary line sits\nat 0° latitude?", "Equator", "Prime Meridian"]],
      18: [["Which strait separates\nSumatra and Java?", "Sunda Strait", "Malacca Strait"]],
      99: [["Which atmospheric layer\ncontains the ozone layer?", "Stratosphere", "Troposphere"]]
    },
    English: {
      7: [["What is the opposite\nof 'HOT'?", "Cold", "Warm"]],
      9: [["Past tense of the verb\n'GO' is?", "Went", "Goed"]],
      12: [["Antonym of 'ANCIENT'\nis?", "Modern", "Old"]],
      15: [["Synonym of 'ABUNDANT'\nis?", "Plentiful", "Scarce"]],
      18: [["Synonym of 'EPHEMERAL'\nis?", "Short-lived", "Permanent"]],
      99: [["Meaning of 'UBIQUITOUS'?", "Everywhere", "Very rare"]]
    },
    History: {
      7: [["Who were the giant\nreptiles from long ago?", "Dinosaurs", "Robots"]],
      9: [["In which country were\nthe Great Pyramids built?", "Egypt", "Italy"]],
      12: [["Indonesia declared\nindependence in what year?", "1945", "1950"]],
      15: [["Sumpah Pemuda (Youth\nPledge) happened in?", "1928", "1945"]],
      18: [["The Berlin Wall fell in\nwhich year?", "1989", "1975"]],
      99: [["The Meiji Restoration in\nJapan began in?", "1868", "1815"]]
    },
    Logic: {
      7: [["What comes next:\n2, 4, 6, ...?", "8", "7"]],
      9: [["What comes next:\n5, 10, 15, 20, ...?", "25", "30"]],
      12: [["Next in Fibonacci:\n1, 1, 2, 3, 5, ...?", "8", "7"]],
      15: [["In binary, what decimal\nnumber is 101?", "5", "6"]],
      18: [["Binary 1010 in decimal\nequals?", "10", "12"]],
      99: [["Time complexity of\nbinary search is?", "O(log n)", "O(n²)"]]
    }
  };

  // ===========================================================================
  // UTILITY FUNCTIONS
  // ===========================================================================
  const randUniform = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const randChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  function getMoodTier(mood) {
    if (mood <= -51.0) return "angry";
    if (mood <= -1.0) return "grumpy";
    if (mood <= 50.0) return "neutral";
    return "happy";
  }

  function getUserProfile(age) {
    age = clamp(parseInt(age, 10) || 15, 6, 99);
    if (age < 12) return { age, category: "Kids (< 12 yrs)", parentLink: true, grayscaleEnabled: false, chaosEnabled: false };
    if (age <= 20) return { age, category: "Teens (12 - 20 yrs)", parentLink: false, grayscaleEnabled: true, chaosEnabled: true };
    return { age, category: "Adults (> 20 yrs)", parentLink: false, grayscaleEnabled: true, chaosEnabled: true };
  }

  function getAgeLevelLabel(age) {
    if (age <= 7) return "Grade 1 Elementary";
    if (age <= 9) return "Grade 2-3 Elementary";
    if (age <= 12) return "Grade 4-6 Elementary";
    if (age <= 15) return "Middle School";
    if (age <= 18) return "High School";
    return "University";
  }

  function generateMathOnly(age) {
    let q, ans, wrong;
    if (age <= 7) {
      const a = randInt(1, 10), b = randInt(1, 9);
      ans = a + b;
      q = `What is:\n${a} + ${b} = ?`;
      wrong = ans + randChoice([-2, -1, 1, 2]);
    } else if (age <= 9) {
      const a = randInt(2, 9), b = randInt(2, 9);
      ans = a * b;
      q = `Multiply:\n${a} × ${b} = ?`;
      wrong = ans + randChoice([-2, 2, a]);
    } else if (age <= 12) {
      const a = randInt(4, 15), b = randInt(2, 8), c = randInt(2, 7);
      ans = a + b * c;
      q = `Order of operations:\n${a} + ${b} × ${c} = ?`;
      wrong = (a + b) * c !== ans ? (a + b) * c : ans + b;
    } else if (age <= 15) {
      const a = randInt(2, 7), x = randInt(2, 12), b = randInt(3, 15);
      ans = x;
      q = `Solve for x:\n${a}x + ${b} = ${a * x + b}`;
      wrong = ans + randChoice([-2, -1, 1, 2]);
    } else if (age <= 18) {
      const a = randInt(2, 5), b = randInt(1, 7), k = randInt(1, 4);
      ans = 2 * a * k + b;
      q = `If f(x) = ${a}x² + ${b}x,\nfind f'(${k}) = ?`;
      wrong = a * k * k + b * k !== ans ? a * k * k + b * k : ans + a;
    } else {
      const b = randInt(2, 4);
      ans = b ** 3;
      q = `Definite integral:\n∫[0 to ${b}] 3x² dx = ?`;
      wrong = 3 * b * b !== ans ? 3 * b * b : ans + b;
    }
    const ansStr = String(ans);
    const wrongStr = String(wrong) !== ansStr ? String(wrong) : String(ans + 1);
    return [q, ansStr, wrongStr];
  }

  function generateQuizQuestion(age, excludeQuestion = null) {
    age = clamp(parseInt(age, 10) || 15, 6, 99);
    const level = getAgeLevelLabel(age);
    const tierKey = age <= 7 ? 7 : age <= 9 ? 9 : age <= 12 ? 12 : age <= 15 ? 15 : age <= 18 ? 18 : 99;
    const subjects = ["Math", "Science", "Geography", "English", "History", "Logic"];

    let q = "", ansStr = "", wrongStr = "", subject = "Math";
    for (let i = 0; i < 8; i++) {
      subject = randChoice(subjects);
      if (subject === "Math") {
        [q, ansStr, wrongStr] = generateMathOnly(age);
      } else {
        [q, ansStr, wrongStr] = randChoice(AGE_QUIZ_BANKS[subject][tierKey]);
      }
      if (q !== excludeQuestion) break;
    }

    const swap = Math.random() < 0.5;
    return {
      subject,
      level,
      age,
      question: q,
      A: swap ? ansStr : wrongStr,
      B: swap ? wrongStr : ansStr,
      correct: swap ? "A" : "B"
    };
  }

  // ===========================================================================
  // GRAYSCALE CONTROLLER (APPLIES SMOOTH FILTER TO PAGE ROOT)
  // ===========================================================================
  class GrayscaleController {
    constructor() {
      this.current = 0.0;
      this.target = 0.0;
    }
    setTarget(amount) {
      this.target = clamp(amount, 0.0, 1.0);
    }
    update(dt) {
      const diff = this.target - this.current;
      if (Math.abs(diff) < 0.004) {
        if (this.current !== this.target) {
          this.current = this.target;
          this._apply();
        }
        return;
      }
      this.current += diff * Math.min(1.0, dt * 2.2);
      this._apply();
    }
    _apply() {
      if (this.current <= 0.001) {
        document.documentElement.style.filter = "";
      } else {
        document.documentElement.style.filter = `grayscale(${(this.current * 100).toFixed(1)}%)`;
      }
    }
    cleanup() {
      this.current = 0;
      this.target = 0;
      document.documentElement.style.filter = "";
    }
  }

  // ===========================================================================
  // POPUP CARDS: NOTEPAD, QUIZ NOTEPAD, & MOOD PHOTO CARD
  // ===========================================================================
  class NotepadNote {
    constructor(mgr, x, y, noteIdx, spec, onClose, accent = "#64748b", header = "#f1f5f9") {
      this.mgr = mgr;
      this.noteIdx = noteIdx;
      this.w = spec.w;
      this.h = spec.h;
      this.x = x;
      this.y = y;
      this.onClose = onClose;

      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        left: `${Math.round(this.x)}px`,
        top: `${Math.round(this.y)}px`,
        width: `${this.w}px`,
        height: `${this.h}px`,
        background: "#ffffff",
        border: `2px solid ${accent}`,
        borderRadius: "6px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.25)",
        zIndex: "2147483640",
        fontFamily: '"Segoe UI", sans-serif',
        overflow: "hidden",
        userSelect: "none",
        pointerEvents: "auto"
      });

      this.el.innerHTML = `
        <div class="nc-bar" style="height:28px;background:${header};display:flex;align-items:center;justify-content:space-between;padding:0 10px;cursor:grab;border-bottom:1px solid #e2e8f0;">
          <span style="font-size:12px;font-weight:700;color:#0f172a;">📝 ${spec.title}</span>
          <span class="nc-close" style="font-size:13px;font-weight:700;color:#334155;cursor:pointer;padding:2px 5px;">✕</span>
        </div>
        <div style="font-size:10px;color:#64748b;padding:3px 10px;border-bottom:1px solid #f1f5f9;">File   Edit   Format   View</div>
        <pre style="margin:0;padding:10px 12px;font-family:Consolas,monospace;font-size:12px;color:#1e293b;white-space:pre-wrap;line-height:1.35;">${spec.text}</pre>
      `;

      this.el.querySelector(".nc-close").addEventListener("click", () => this.close());
      this._bindDrag(this.el.querySelector(".nc-bar"));
      mgr.layer.appendChild(this.el);
    }

    _bindDrag(handle) {
      let dragging = false, ox = 0, oy = 0;
      handle.addEventListener("mousedown", (e) => {
        if (e.target.classList.contains("nc-close")) return;
        dragging = true;
        ox = e.clientX - this.x;
        oy = e.clientY - this.y;
        e.preventDefault();
      });
      window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        this.setPos(e.clientX - ox, e.clientY - oy);
      });
      window.addEventListener("mouseup", () => { dragging = false; });
    }

    getRect(pad = 0) {
      return [this.x - pad, this.y - pad, this.x + this.w + pad, this.y + this.h + pad];
    }

    setPos(x, y) {
      this.x = x;
      this.y = y;
      this.el.style.left = `${Math.round(x)}px`;
      this.el.style.top = `${Math.round(y)}px`;
    }

    close() {
      if (this.onClose) this.onClose(this);
      this.el.remove();
    }
  }

  class MathNotepad {
    constructor(mgr, x, y, age, ownerCat, onClose, onWrong) {
      this.mgr = mgr;
      this.w = 296;
      this.h = 224;
      this.x = x;
      this.y = y;
      this.age = age;
      this.ownerCat = ownerCat;
      this.onClose = onClose;
      this.onWrong = onWrong;
      this.locked = false;
      this.qData = generateQuizQuestion(age);

      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        left: `${Math.round(this.x)}px`,
        top: `${Math.round(this.y)}px`,
        width: `${this.w}px`,
        height: `${this.h}px`,
        background: "#ffffff",
        border: "2px solid #4f46e5",
        borderRadius: "6px",
        boxShadow: "0 12px 28px rgba(0,0,0,0.3)",
        zIndex: "2147483641",
        fontFamily: '"Segoe UI", sans-serif',
        overflow: "hidden",
        userSelect: "none",
        pointerEvents: "auto"
      });

      mgr.layer.appendChild(this.el);
      this._render("Wrong answer = Angry Cat!", "#64748b");
    }

    _render(feedbackText, feedbackColor) {
      const subj = this.qData.subject;
      const st = QUIZ_SUBJECT_STYLES[subj] || QUIZ_SUBJECT_STYLES.Math;
      this.el.style.borderColor = st.border;

      this.el.innerHTML = `
        <div class="mq-bar" style="height:28px;background:${st.header};display:flex;align-items:center;justify-content:space-between;padding:0 10px;cursor:grab;">
          <span style="font-size:11px;font-weight:700;color:${st.title};">${st.icon} ${subj} Quiz (Age ${this.qData.age})</span>
          <span class="mq-lock" style="font-size:12px;cursor:pointer;" title="Solve to close">🔒</span>
        </div>
        <div style="font-size:11px;font-weight:700;color:${st.accent};padding:4px 10px;border-bottom:1px solid #e2e8f0;">
          ${subj} • ${this.qData.level} | Pick A or B
        </div>
        <div style="height:68px;display:flex;align-items:center;justify-content:center;text-align:center;padding:6px 12px;font-family:Consolas,monospace;font-size:13px;font-weight:700;color:#0f172a;white-space:pre-line;">
          ${this.qData.question}
        </div>
        <div style="display:flex;gap:10px;padding:0 14px;">
          <button class="mq-btn" data-ans="A" style="flex:1;height:42px;border:2px solid #94a3b8;border-radius:6px;background:#f1f5f9;color:#0f172a;font-weight:700;font-size:12px;cursor:pointer;">
            A. ${this.qData.A}
          </button>
          <button class="mq-btn" data-ans="B" style="flex:1;height:42px;border:2px solid #94a3b8;border-radius:6px;background:#f1f5f9;color:#0f172a;font-weight:700;font-size:12px;cursor:pointer;">
            B. ${this.qData.B}
          </button>
        </div>
        <div class="mq-fb" style="text-align:center;font-size:11px;font-weight:700;color:${feedbackColor};margin-top:8px;">
          ${feedbackText}
        </div>
      `;

      this.el.querySelector(".mq-lock").addEventListener("click", () => {
        if (!this.locked) {
          this.el.querySelector(".mq-fb").textContent = "🔒 Solve A or B to close!";
          this.el.querySelector(".mq-fb").style.color = "#ea580c";
        }
      });

      this.el.querySelectorAll(".mq-btn").forEach((btn) => {
        btn.addEventListener("mouseenter", () => {
          if (!this.locked) {
            btn.style.background = st.accent;
            btn.style.color = "#ffffff";
            btn.style.borderColor = st.border;
          }
        });
        btn.addEventListener("mouseleave", () => {
          if (!this.locked) {
            btn.style.background = "#f1f5f9";
            btn.style.color = "#0f172a";
            btn.style.borderColor = "#94a3b8";
          }
        });
        btn.addEventListener("click", () => this._checkAnswer(btn.dataset.ans));
      });

      let dragging = false, ox = 0, oy = 0;
      const bar = this.el.querySelector(".mq-bar");
      bar.addEventListener("mousedown", (e) => {
        dragging = true;
        ox = e.clientX - this.x;
        oy = e.clientY - this.y;
        e.preventDefault();
      });
      window.addEventListener("mousemove", (e) => {
        if (dragging) this.setPos(e.clientX - ox, e.clientY - oy);
      });
      window.addEventListener("mouseup", () => { dragging = false; });
    }

    _checkAnswer(choice) {
      if (this.locked) return;
      this.locked = true;
      const fb = this.el.querySelector(".mq-fb");
      if (choice === this.qData.correct) {
        fb.textContent = "✅ Correct! Closing...";
        fb.style.color = "#16a34a";
        this.el.style.borderColor = "#16a34a";
        if (this.ownerCat) this.ownerCat.changeMood(+15.0);
        setTimeout(() => this.forceClose(), 420);
      } else {
        fb.textContent = "❌ Wrong! Cat is hissing!";
        fb.style.color = "#dc2626";
        this.el.style.borderColor = "#dc2626";
        if (this.onWrong) this.onWrong(this.ownerCat);
        setTimeout(() => {
          this.qData = generateQuizQuestion(this.age, this.qData.question);
          this.locked = false;
          this._render("Try this one! (A or B)", "#dc2626");
        }, 800);
      }
    }

    getRect(pad = 0) {
      return [this.x - pad, this.y - pad, this.x + this.w + pad, this.y + this.h + pad];
    }

    setPos(x, y) {
      this.x = x;
      this.y = y;
      this.el.style.left = `${Math.round(x)}px`;
      this.el.style.top = `${Math.round(y)}px`;
    }

    forceClose() {
      if (this.onClose) this.onClose(this);
      this.el.remove();
    }
  }

  class PhotoCard {
    constructor(mgr, x, y, isAngryPhoto, onClose) {
      this.mgr = mgr;
      this.w = 228;
      this.h = 200;
      this.x = x;
      this.y = y;
      this.onClose = onClose;

      const borderCol = isAngryPhoto ? "#ef4444" : "#38bdf8";
      const headerBg = isAngryPhoto ? "#fee2e2" : "#e0f2fe";
      const titleFg = isAngryPhoto ? "#991b1b" : "#075985";
      const titleText = isAngryPhoto ? "💢 Hissy Snap - CatCam" : "🐱 Purr Snap - CatCam";
      const caption = isAngryPhoto ? "HISSSS!! Feed me fish NOW!" : "Purr~ Cozy vibes on your screen";
      const emoji = isAngryPhoto ? "😾💢" : "😸💖";

      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        left: `${Math.round(this.x)}px`,
        top: `${Math.round(this.y)}px`,
        width: `${this.w}px`,
        height: `${this.h}px`,
        background: "#ffffff",
        border: `2px solid ${borderCol}`,
        borderRadius: "6px",
        boxShadow: "0 10px 24px rgba(0,0,0,0.25)",
        zIndex: "2147483640",
        fontFamily: '"Segoe UI", sans-serif',
        overflow: "hidden",
        userSelect: "none",
        pointerEvents: "auto"
      });

      this.el.innerHTML = `
        <div class="pc-bar" style="height:28px;background:${headerBg};display:flex;align-items:center;justify-content:space-between;padding:0 10px;cursor:grab;">
          <span style="font-size:11px;font-weight:700;color:${titleFg};">${titleText}</span>
          <span class="pc-close" style="font-size:13px;font-weight:700;color:${titleFg};cursor:pointer;">✕</span>
        </div>
        <div style="height:132px;display:flex;align-items:center;justify-content:center;font-size:58px;background:${isAngryPhoto ? "#fff1f2" : "#f0f9ff"};">
          ${emoji}
        </div>
        <div style="text-align:center;font-size:11px;font-weight:700;color:${titleFg};padding:8px;">
          ${caption}
        </div>
      `;

      this.el.querySelector(".pc-close").addEventListener("click", () => this.close());
      let dragging = false, ox = 0, oy = 0;
      const bar = this.el.querySelector(".pc-bar");
      bar.addEventListener("mousedown", (e) => {
        if (e.target.classList.contains("pc-close")) return;
        dragging = true;
        ox = e.clientX - this.x;
        oy = e.clientY - this.y;
        e.preventDefault();
      });
      window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        this.setPos(e.clientX - ox, e.clientY - oy);
      });
      window.addEventListener("mouseup", () => { dragging = false; });

      mgr.layer.appendChild(this.el);
    }

    getRect(pad = 0) {
      return [this.x - pad, this.y - pad, this.x + this.w + pad, this.y + this.h + pad];
    }

    setPos(x, y) {
      this.x = x;
      this.y = y;
      this.el.style.left = `${Math.round(x)}px`;
      this.el.style.top = `${Math.round(y)}px`;
    }

    close() {
      if (this.onClose) this.onClose(this);
      this.el.remove();
    }
  }

  // ===========================================================================
  // 1. FISH FOOD ITEM (DIAMANKAN KE TEMPAT SEPI & DIREBUT KUCING LAIN)
  // ===========================================================================
  class FishItem {
    constructor(mgr) {
      this.mgr = mgr;
      this.w = 72;
      this.h = 64;
      this.cx = 36.0;
      this.cy = 32.0;

      this.x = randUniform(90, Math.max(160, mgr.sw - 160));
      this.y = -56.0;
      this.landY = randUniform(mgr.sh * 0.48, Math.max(mgr.sh * 0.55, mgr.sh - 125));

      this.vx = 0.0;
      this.vy = 2.8;
      this.fallPhase = randUniform(0, 6.28);
      this.spinAngle = 0.0;
      this.glowPhase = 0.0;
      this.scale = 1.0;
      this.biteProgress = 0.0;

      this.state = "falling";
      this.carrierCat = null;
      this.eaterCat = null;
      this.stealCooldown = 0.0;
      this.wasPlayerHandled = false;
      this.alive = true;
      this.dragHistory = [];

      this.canvas = document.createElement("canvas");
      this.canvas.width = this.w;
      this.canvas.height = this.h;
      Object.assign(this.canvas.style, {
        position: "fixed",
        left: `${Math.round(this.x)}px`,
        top: `${Math.round(this.y)}px`,
        width: `${this.w}px`,
        height: `${this.h}px`,
        zIndex: "2147483645",
        cursor: "grab",
        pointerEvents: "auto"
      });
      this.ctx = this.canvas.getContext("2d");

      this._bindEvents();
      mgr.layer.appendChild(this.canvas);
      this.draw();
    }

    centerWorld() {
      return [this.x + this.cx, this.y + this.cy];
    }

    _moveDOM() {
      this.canvas.style.left = `${Math.round(this.x)}px`;
      this.canvas.style.top = `${Math.round(this.y)}px`;
    }

    _bindEvents() {
      const onDown = (e) => {
        if (!this.alive) return;
        if (this.carrierCat) this.carrierCat.dropCarriedFish();
        if (this.eaterCat) this.eaterCat.stopEatingFish();

        this.state = "held";
        this.carrierCat = null;
        this.eaterCat = null;
        this.wasPlayerHandled = true;
        this.vx = 0;
        this.vy = 0;
        this.dragHistory = [[e.clientX, e.clientY, performance.now()]];
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this._moveDOM();
        this.mgr.alertCatsForFish(this);
        e.preventDefault();
      };

      const onMove = (e) => {
        if (!this.alive || this.state !== "held") return;
        this.dragHistory.push([e.clientX, e.clientY, performance.now()]);
        if (this.dragHistory.length > 6) this.dragHistory.shift();
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this.spinAngle = Math.sin(performance.now() * 0.014) * 0.25;
        this._moveDOM();
      };

      const onUp = () => {
        if (!this.alive || this.state !== "held") return;
        let vx = 0, vy = 0;
        if (this.dragHistory.length >= 2) {
          const [x0, y0, t0] = this.dragHistory[0];
          const [x1, y1, t1] = this.dragHistory[this.dragHistory.length - 1];
          const dt = Math.max(0.016, (t1 - t0) / 1000);
          vx = ((x1 - x0) / dt) * 0.042;
          vy = ((y1 - y0) / dt) * 0.042;
        }
        const spd = Math.hypot(vx, vy);
        if (spd > 32.0) {
          vx *= 32.0 / spd;
          vy *= 32.0 / spd;
        }
        this.vx = vx;
        this.vy = vy;
        this.landY = clamp(this.y + (spd < 4 ? 90 : 140), 120, this.mgr.sh - 95);
        this.state = "thrown";
        this.mgr.alertCatsForFish(this);
      };

      this.canvas.addEventListener("mousedown", onDown);
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    }

    attachToCatMouth(cat) {
      this.state = "carried";
      this.carrierCat = cat;
      this.eaterCat = null;
      this.stealCooldown = 16.0;
    }

    update(step) {
      if (!this.alive) return;
      this.glowPhase += 0.20 * step;
      if (this.stealCooldown > 0) this.stealCooldown = Math.max(0.0, this.stealCooldown - step);

      if (this.state === "falling") {
        this.fallPhase += 0.14 * step;
        this.x += Math.sin(this.fallPhase) * 1.4 * step;
        this.y += this.vy * step;
        this.spinAngle = Math.sin(this.fallPhase) * 0.30;
        if (this.y >= this.landY) {
          this.y = this.landY;
          this.vy = -4.2;
          this.vx = randUniform(-1.0, 1.0);
          this.state = "thrown";
        }
        this._moveDOM();
      } else if (this.state === "thrown") {
        this.x += this.vx * step;
        this.y += this.vy * step;
        this.vx *= Math.pow(0.96, step);
        this.vy += 0.68 * step;
        this.spinAngle += (this.vx >= 0 ? 0.24 : -0.24) * step;

        if (this.x < 12) { this.x = 12; this.vx = Math.abs(this.vx) * 0.72; }
        else if (this.x > this.mgr.sw - this.w - 12) { this.x = this.mgr.sw - this.w - 12; this.vx = -Math.abs(this.vx) * 0.72; }
        if (this.y < 12) { this.y = 12; this.vy = Math.abs(this.vy) * 0.65; }

        const floorY = this.wasPlayerHandled ? this.mgr.sh - 92 : this.landY;
        if (this.y >= floorY) {
          this.y = floorY;
          if (Math.abs(this.vy) > 2.4) {
            this.vy = -this.vy * 0.52;
            this.vx *= 0.80;
          } else {
            this.vy = 0;
            this.vx *= Math.pow(0.78, step);
            if (Math.abs(this.vx) < 0.4) {
              this.vx = 0;
              this.spinAngle = 0;
              this.state = "ground";
            }
          }
        }
        this._moveDOM();
      } else if (this.state === "carried") {
        const cat = this.carrierCat;
        if (!cat || !this.mgr.cats.includes(cat) || cat.carriedFish !== this) {
          this.carrierCat = null;
          this.state = "ground";
          return;
        }
        const [mx, my] = cat.mouthWorld();
        this.x = mx - this.cx;
        this.y = my - this.cy + 4.0;
        this.spinAngle = cat.angle + Math.PI * 0.15;
        this._moveDOM();
      } else if (this.state === "being_eaten") {
        this.biteProgress = Math.min(1.0, this.biteProgress + 0.028 * step);
        this.scale = Math.max(0.0, 1.0 - this.biteProgress);
        if (this.scale <= 0.02) this.destroy();
      }
    }

    draw() {
      if (!this.alive) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      const cx = this.cx, cy = this.cy, sc = this.scale;

      if (this.state === "ground" || this.state === "being_eaten") {
        ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
        ctx.beginPath();
        ctx.ellipse(cx, cy + 15 * sc, 16 * sc, 4 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const pulse = (Math.sin(this.glowPhase) + 1.0) * 0.5;
      if (["falling", "ground", "held"].includes(this.state)) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(cx, cy, (21 + pulse * 4) * sc, 0, Math.PI * 2);
        ctx.stroke();
      } else if (this.state === "carried") {
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(cx, cy, (22 + pulse * 4) * sc, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.spinAngle);
      ctx.scale(sc, sc);

      ctx.fillStyle = "#0284c7";
      ctx.strokeStyle = "#0c4a6e";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-13, 0);
      ctx.lineTo(-22, -8);
      ctx.lineTo(-19, 0);
      ctx.lineTo(-22, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#38bdf8";
      ctx.strokeStyle = "#0369a1";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(1, 0, 15, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, -5);
      ctx.lineTo(4, 5);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(10, -2, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    destroy() {
      this.alive = false;
      this.mgr.fishes = this.mgr.fishes.filter((f) => f !== this);
      this.canvas.remove();
    }
  }

  // ===========================================================================
  // 2. FEATHER WAND TOY (+AGILITY)
  // ===========================================================================
  class FeatherToyItem {
    constructor(mgr) {
      this.mgr = mgr;
      this.w = 84;
      this.h = 84;
      this.cx = 42.0;
      this.cy = 42.0;
      this.x = randUniform(120, Math.max(200, mgr.sw - 200));
      this.y = randUniform(120, Math.max(200, mgr.sh - 200));
      this.wavePhase = 0.0;
      this.durability = 100.0;
      this.alive = true;
      this.held = false;

      this.canvas = document.createElement("canvas");
      this.canvas.width = this.w;
      this.canvas.height = this.h;
      Object.assign(this.canvas.style, {
        position: "fixed",
        left: `${Math.round(this.x)}px`,
        top: `${Math.round(this.y)}px`,
        width: `${this.w}px`,
        height: `${this.h}px`,
        zIndex: "2147483645",
        cursor: "grab",
        pointerEvents: "auto"
      });
      this.ctx = this.canvas.getContext("2d");

      let ox = 0, oy = 0;
      this.canvas.addEventListener("mousedown", (e) => {
        if (!this.alive) return;
        this.held = true;
        ox = e.clientX - this.x;
        oy = e.clientY - this.y;
        this.mgr.alertCatsForFeather(this);
        e.preventDefault();
      });
      window.addEventListener("mousemove", (e) => {
        if (!this.alive || !this.held) return;
        this.x = clamp(e.clientX - ox, 10, this.mgr.sw - this.w - 10);
        this.y = clamp(e.clientY - oy, 10, this.mgr.sh - this.h - 10);
        this.wavePhase += 0.45;
        this._moveDOM();
      });
      window.addEventListener("mouseup", () => { this.held = false; });
      this.canvas.addEventListener("contextmenu", (e) => { e.preventDefault(); this.destroy(); });

      mgr.layer.appendChild(this.canvas);
      this.draw();
    }

    centerWorld() {
      return [this.x + this.cx, this.y + this.cy];
    }

    _moveDOM() {
      this.canvas.style.left = `${Math.round(this.x)}px`;
      this.canvas.style.top = `${Math.round(this.y)}px`;
    }

    bounceFromSwat(cat) {
      this.durability -= 14.0;
      this.wavePhase += 1.6;
      if (!this.held) {
        const ang = cat.angle + randUniform(-0.7, 0.7);
        this.x = clamp(this.x + Math.cos(ang) * 42.0, 30, this.mgr.sw - this.w - 30);
        this.y = clamp(this.y + Math.sin(ang) * 32.0, 40, this.mgr.sh - this.h - 40);
        this._moveDOM();
      }
      if (this.durability <= 0) this.destroy();
    }

    update(step) {
      if (this.alive) this.wavePhase += (this.held ? 0.26 : 0.14) * step;
    }

    draw() {
      if (!this.alive) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      const cx = this.cx, cy = this.cy;
      const sway = Math.sin(this.wavePhase) * (this.held ? 11.0 : 6.5);

      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "#92400e";
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 24);
      ctx.lineTo(cx - 2, cy - 12);
      ctx.stroke();

      const tipX = cx + 10 + sway;
      const tipY = cy + 12 + Math.cos(this.wavePhase) * 3.0;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 2, cy - 12);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      [
        ["#f43f5e", -0.35],
        ["#fb923c", 0.0],
        ["#38bdf8", 0.35]
      ].forEach(([col, angOff]) => {
        const fx = tipX + Math.cos(0.9 + angOff + sway * 0.04) * 16;
        const fy = tipY + Math.sin(0.9 + angOff + sway * 0.04) * 16;
        ctx.strokeStyle = col;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(fx, fy);
        ctx.stroke();
      });

      ctx.fillStyle = "#fbbf24";
      ctx.font = 'bold 9px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("🪶 +Agility", cx, 11);
    }

    destroy() {
      this.alive = false;
      this.mgr.feathers = this.mgr.feathers.filter((ft) => ft !== this);
      this.canvas.remove();
    }
  }

  // ===========================================================================
  // 3. CATNIP CURSOR AURA OVERLAY
  // ===========================================================================
  class CatnipAuraOverlay {
    constructor(mgr) {
      this.mgr = mgr;
      this.w = 96;
      this.h = 96;
      this.cx = 48.0;
      this.cy = 48.0;
      this.phase = 0.0;

      this.canvas = document.createElement("canvas");
      this.canvas.width = this.w;
      this.canvas.height = this.h;
      Object.assign(this.canvas.style, {
        position: "fixed",
        width: `${this.w}px`,
        height: `${this.h}px`,
        zIndex: "2147483646",
        pointerEvents: "none",
        display: "none"
      });
      this.ctx = this.canvas.getContext("2d");
      mgr.layer.appendChild(this.canvas);
    }

    updateAndDraw(step, remainingSec) {
      if (remainingSec <= 0.0) {
        this.canvas.style.display = "none";
        return;
      }
      this.canvas.style.display = "block";
      this.phase += 0.25 * step;
      this.canvas.style.left = `${Math.round(this.mgr.mouseX - this.cx)}px`;
      this.canvas.style.top = `${Math.round(this.mgr.mouseY - this.cy)}px`;

      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      const r1 = 24 + Math.sin(this.phase) * 4;
      const r2 = 34 + Math.cos(this.phase * 1.3) * 4;

      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, r1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#86efac";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, r2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < 4; i++) {
        const a = this.phase * 0.8 + i * (Math.PI * 0.5);
        const lx = this.cx + Math.cos(a) * 28;
        const ly = this.cy + Math.sin(a) * 28;
        ctx.fillStyle = "#4ade80";
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 4, 2.5, a, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = "#22c55e";
      ctx.font = 'bold 9px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(`🌿 CATNIP ${remainingSec.toFixed(1)}s`, this.cx, 12);
    }

    destroy() {
      this.canvas.remove();
    }
  }

  // ===========================================================================
  // SLEEP OVERLAY
  // ===========================================================================
  class SleepOverlay {
    constructor(mgr) {
      this.mgr = mgr;
      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        inset: "0",
        background: "rgba(2, 6, 23, 0.92)",
        zIndex: "2147483647",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: '"Segoe UI", sans-serif',
        pointerEvents: "auto"
      });

      this.el.innerHTML = `
        <div style="background:#0f172a;border:2px solid #334155;border-radius:12px;padding:34px 40px;text-align:center;color:#f8fafc;max-width:380px;">
          <div class="sl-icon" style="font-size:32px;font-weight:800;color:#fde047;margin-bottom:8px;">🌙 🐱 Zzz...</div>
          <div style="font-size:18px;font-weight:700;">Cat Nap Mode</div>
          <p style="color:#94a3b8;font-size:13px;margin:10px 0 20px;">Take a quick eye break. Click below whenever you are ready to resume.</p>
          <button class="sl-wake" style="background:#16a34a;color:#fff;border:none;border-radius:8px;padding:10px 22px;font-weight:700;font-size:13px;cursor:pointer;">
            ✨ Resume & Reset to Phase 1
          </button>
        </div>
      `;

      this.el.querySelector(".sl-wake").addEventListener("click", () => {
        this.el.remove();
        this.mgr.finishSleepReset();
      });

      mgr.layer.appendChild(this.el);
    }

    update() {
      const dots = ".".repeat(1 + (Math.floor(performance.now() / 500) % 3));
      const icon = this.el.querySelector(".sl-icon");
      if (icon) icon.textContent = `🌙 🐱 Zzz${dots}`;
    }

    destroy() {
      this.el.remove();
    }
  }

  // ===========================================================================
  // 60 FPS CAT AGENT
  // ===========================================================================
  class CatAgent {
    constructor(mgr, name = "Mochi", isPrimary = false, spawnSide = "left", startState = "enter", initialMood = null) {
      this.mgr = mgr;
      this.name = (name || "Mochi").trim().slice(0, 14);
      this.isPrimary = isPrimary;
      this.winW = 152;
      this.winH = 156;
      this.cx = 76.0;
      this.cy = 114.0;

      this.coat = randChoice(CAT_COAT_PALETTES);
      const pKeys = Object.keys(CAT_PERSONALITIES);
      this.personaName = randChoice(pKeys);
      this.persona = CAT_PERSONALITIES[this.personaName];
      this.baseSpeedFactor = this.persona.speed * randUniform(0.96, 1.04);
      this.agilityLevel = 0.0;

      this.x = 0;
      this.y = 0;
      this.targetX = 120;
      this.targetY = 120;
      this.angle = 0;
      this._placeAtEdge(spawnSide);

      this.canvas = document.createElement("canvas");
      this.canvas.width = this.winW;
      this.canvas.height = this.winH;
      Object.assign(this.canvas.style, {
        position: "fixed",
        left: `${Math.round(this.x)}px`,
        top: `${Math.round(this.y)}px`,
        width: `${this.winW}px`,
        height: `${this.winH}px`,
        zIndex: "2147483644",
        cursor: "grab",
        pointerEvents: "auto"
      });
      this.ctx = this.canvas.getContext("2d");

      this.walkPhase = randUniform(0, Math.PI * 2);
      this.pullPhase = 0.0;
      this.wigglePhase = 0.0;
      this.tailPhase = randUniform(0, 6.28);
      this.pawReach = 0.0;
      this.sitAmount = 0.0;
      this.liftZ = 0.0;
      this.swayX = 0.0;
      this.swayVel = 0.0;
      this.mouthOpen = 0.0;
      this.eatPhase = 0.0;
      this.happyTimer = 0.0;
      this.petSquish = 0.0;
      this.petRubAccum = 0.0;
      this.lastHoverPos = null;
      this.fxParticles = [];

      this.state = startState;
      this.pauseFrames = 0.0;
      this.activityTimer = 0.0;
      this.pounceProgress = 0.0;
      this.pounceVx = 0.0;
      this.pounceVy = 0.0;

      this.peekSide = ["left", "right"].includes(spawnSide) ? spawnSide : "left";
      this.peekStartX = this.x;
      this.peekProgress = 0.0;
      this.peekTimer = 0.0;

      this.reenterWait = 0.0;
      this.reenterSide = "left";

      this.mood = initialMood === null ? randInt(-100, 100) : clamp(initialMood, -100, 100);
      this.angryPulse = 0.0;

      this.fightPartner = null;
      this.fightTimer = 0.0;
      this.fightPhase = 0.0;
      this.fightCooldown = randUniform(70, 160);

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
      this.hijackCooldown = randUniform(160, 300);

      this.targetFish = null;
      this.carriedFish = null;
      this.safeSpot = [this.x, this.y];
      this.eatTimer = 0.0;
      this.eatMoodPerStep = 0.0;
      this._eatParticleAcc = 0.0;
      this.stealCooldown = 0.0;

      this.targetFeather = null;
      this.featherSwatTimer = 0.0;

      this.pullKind = "photo";
      this.edgeSide = "left";
      this.pullStyle = "walk";
      this.dropX = 140.0;
      this.dropY = 140;
      this.pendingSpec = null;
      this.pendingIdx = -1;
      this.pendingPhotoAngry = false;
      this.reservedRect = null;
      this.activeItem = null;
      this.offscreenGrabWait = 0.0;
      this.nextPullTimer = randUniform(420, 760);

      this._bindEvents();
      mgr.layer.appendChild(this.canvas);
      this.draw();
    }

    get speedFactor() {
      return this.baseSpeedFactor * (1.0 + this.agilityLevel * 0.55);
    }

    get moodTier() {
      return getMoodTier(this.mood);
    }

    get isAngry() {
      return this.mood <= -51.0;
    }

    get isGrumpy() {
      return this.mood > -51.0 && this.mood <= -1.0;
    }

    get isAnnoyed() {
      return this.mood <= -1.0;
    }

    get isHappy() {
      return this.mood >= 51.0;
    }

    get angerIntensity() {
      return clamp(-this.mood / 100.0, 0.0, 1.0);
    }

    moodLabel() {
      return { angry: "Mendesis", grumpy: "Kesal", neutral: "Santai", happy: "Purring" }[this.moodTier];
    }

    _moveDOM() {
      this.canvas.style.left = `${Math.round(this.x)}px`;
      this.canvas.style.top = `${Math.round(this.y)}px`;
    }

    boostAgility(amount) {
      const oldPct = Math.round(this.agilityLevel * 100);
      this.agilityLevel = Math.min(1.0, this.agilityLevel + amount);
      const newPct = Math.round(this.agilityLevel * 100);
      if (newPct > oldPct) {
        this.fxParticles.push({
          kind: "impact",
          label: `AGI ${newPct}%!`,
          x: this.cx,
          y: this.cy - 44,
          vx: 0,
          vy: -1.3,
          life: 22.0
        });
      }
    }

    _placeAtEdge(side) {
      const { sw, sh } = this.mgr;
      if (side === "left") {
        this.x = -158.0;
        this.y = randUniform(110, Math.max(180, sh - 230));
        this.targetX = randUniform(90, Math.max(160, sw * 0.34));
        this.targetY = this.y + randUniform(-35, 35);
        this.angle = 0.0;
      } else if (side === "right") {
        this.x = sw + 14;
        this.y = randUniform(110, Math.max(180, sh - 230));
        this.targetX = randUniform(Math.min(sw * 0.62, sw - 240), sw - 190);
        this.targetY = this.y + randUniform(-35, 35);
        this.angle = Math.PI;
      } else if (side === "top") {
        this.x = randUniform(110, Math.max(180, sw - 240));
        this.y = -160.0;
        this.targetX = this.x + randUniform(-45, 45);
        this.targetY = randUniform(85, Math.max(150, sh * 0.34));
        this.angle = Math.PI * 0.5;
      } else {
        this.x = randUniform(110, Math.max(180, sw - 240));
        this.y = sh + 14;
        this.targetX = this.x + randUniform(-45, 45);
        this.targetY = randUniform(Math.min(sh * 0.58, sh - 240), sh - 195);
        this.angle = -Math.PI * 0.5;
      }
    }

    changeMood(delta) {
      if (this.mgr.isKidsMode && delta < 0) delta *= 0.25;
      this.mood = clamp(this.mood + delta, -100.0, 100.0);
      if (delta < -10.0) this.mouthOpen = 3.6;
    }

    centerWorld() {
      return [this.x + this.cx, this.y + this.cy - 18.0];
    }

    mouthWorld() {
      return [
        this.x + this.cx + Math.cos(this.angle) * 26.0,
        this.y + this.cy - 22.0 + Math.sin(this.angle) * 10.0 - this.liftZ
      ];
    }

    _pickWaypoint() {
      this.targetX = randUniform(50, Math.max(120, this.mgr.sw - this.winW - 50));
      this.targetY = randUniform(60, Math.max(150, this.mgr.sh - this.winH - 60));
    }

    _pickSafeHidingSpot() {
      const { sw, sh } = this.mgr;
      const corners = [
        [36.0, 56.0],
        [sw - this.winW - 36, 56.0],
        [36.0, sh - this.winH - 46],
        [sw - this.winW - 36, sh - this.winH - 46]
      ];
      const others = this.mgr.cats.filter((c) => c !== this && c.state !== "leave_screen").map((c) => c.centerWorld());
      if (others.length === 0) return randChoice(corners);

      let bestSpot = corners[0];
      let bestMinDist = -1.0;
      for (const [cx, cy] of corners) {
        const minD = Math.min(...others.map(([ox, oy]) => Math.hypot(cx + this.cx - ox, cy + this.cy - oy)));
        if (minD > bestMinDist) {
          bestMinDist = minD;
          bestSpot = [cx, cy];
        }
      }
      return [
        clamp(bestSpot[0] + randUniform(-25, 25), 24, sw - this.winW - 24),
        clamp(bestSpot[1] + randUniform(-25, 25), 42, sh - this.winH - 32)
      ];
    }

    _turnToward(targetAngle, maxStep = 0.18) {
      const turnCap = maxStep * (1.0 + this.agilityLevel * 0.45);
      const diff = ((targetAngle - this.angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      this.angle = Math.abs(diff) <= turnCap ? targetAngle : this.angle + (diff > 0 ? turnCap : -turnCap);
    }

    _bindEvents() {
      this.canvas.addEventListener("mousedown", (e) => {
        if (e.button === 2) return;
        if (this.state === "leave_screen") return;
        this.cancelFight(70.0);
        this.releasePullTask();
        this.dropCarriedFish();
        this.targetFish = null;
        this.targetFeather = null;
        this.state = "grabbed";
        this.lastMouseX = e.clientX;
        this.swayVel = 0.0;
        this.changeMood(-12.0);
        this.dragHistory = [[e.clientX, e.clientY, performance.now()]];
        this.x = e.clientX - this.cx;
        this.y = e.clientY - 74;
        this._moveDOM();
        e.preventDefault();
      });

      window.addEventListener("mousemove", (e) => {
        if (this.state !== "grabbed") return;
        const dx = e.clientX - this.lastMouseX;
        this.lastMouseX = e.clientX;
        if (Math.abs(dx) > 6) this.changeMood(-0.85);
        this.dragHistory.push([e.clientX, e.clientY, performance.now()]);
        if (this.dragHistory.length > 6) this.dragHistory.shift();
        this.swayVel = clamp(this.swayVel - dx * 0.45, -14.0, 14.0);
        if (Math.abs(dx) > 1.5) this._turnToward(dx > 0 ? 0.0 : Math.PI, 0.14);
        this.x = e.clientX - this.cx;
        this.y = e.clientY - 74;
        this._moveDOM();
      });

      window.addEventListener("mouseup", () => {
        if (this.state !== "grabbed") return;
        let vx = 0, vy = 0;
        if (this.dragHistory.length >= 2) {
          const [x0, y0, t0] = this.dragHistory[0];
          const [x1, y1, t1] = this.dragHistory[this.dragHistory.length - 1];
          const dt = Math.max(0.016, (t1 - t0) / 1000);
          vx = ((x1 - x0) / dt) * 0.04;
          vy = ((y1 - y0) / dt) * 0.04;
        }
        const spd = Math.hypot(vx, vy);
        if (spd > 6.0) {
          if (spd > 36.0) {
            vx *= 36.0 / spd;
            vy *= 36.0 / spd;
          }
          this.throwVx = vx;
          this.throwVy = vy;
          this.throwVz = Math.min(12.0, spd * 0.35);
          this.throwBounces = 0;
          this.state = "thrown";
          this.mouthOpen = 4.0;
          this.changeMood(-(22.0 + Math.min(24.0, spd * 0.80)));
        } else {
          this.state = "landing";
          this._pickWaypoint();
        }
      });

      this.canvas.addEventListener("mousemove", (e) => {
        if (["grabbed", "thrown", "thrown_out_reenter", "leave_screen", "fight_chase", "fighting"].includes(this.state)) return;
        const rect = this.canvas.getBoundingClientRect();
        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;
        if (!this.lastHoverPos) {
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
      });

      this.canvas.addEventListener("mouseleave", () => { this.lastHoverPos = null; });

      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        this.mgr.showContextMenu(e.clientX, e.clientY, this);
      });
    }

    dropCarriedFish() {
      if (this.carriedFish) {
        const fish = this.carriedFish;
        this.carriedFish = null;
        if (fish.carrierCat === this) {
          fish.carrierCat = null;
          fish.state = "ground";
        }
      }
      if (this.state === "secure_fish") {
        this.state = "wander";
        this._pickWaypoint();
      }
    }

    stopEatingFish() {
      this.carriedFish = null;
      this.targetFish = null;
      if (this.state === "eat_fish") {
        this.state = "wander";
        this._pickWaypoint();
      }
    }

    noticeFish(fish) {
      if (["grabbed", "thrown", "thrown_out_reenter", "eat_fish", "secure_fish", "leave_screen", "chase_catnip"].includes(this.state)) return;
      if (this.carriedFish) return;
      this.cancelFight(40.0);
      this.releasePullTask();
      this.targetFeather = null;
      this.targetFish = fish;
      this.state = "chase_fish";
      this.mouthOpen = 2.6;
    }

    noticeFeather(feather) {
      if (["grabbed", "thrown", "thrown_out_reenter", "eat_fish", "secure_fish", "chase_fish", "leave_screen", "chase_catnip"].includes(this.state)) return;
      this.cancelFight(40.0);
      this.releasePullTask();
      this.targetFeather = feather;
      this.state = "play_feather";
    }

    enterCatnipFrenzy() {
      if (["grabbed", "thrown", "thrown_out_reenter", "leave_screen"].includes(this.state)) return;
      this.cancelFight(50.0);
      this.releasePullTask();
      this.dropCarriedFish();
      this.targetFish = null;
      this.targetFeather = null;
      this.state = "chase_catnip";
      this.mouthOpen = 3.2;
    }

    canJoinFight() {
      return ["wander", "run", "sit", "pounce", "zoom"].includes(this.state) && !this.fightPartner && this.fightCooldown <= 0.0 && !this.carriedFish;
    }

    startFightWith(partner) {
      this.releasePullTask();
      this.dropCarriedFish();
      this.targetFish = null;
      this.targetFeather = null;
      this.fightPartner = partner;
      this.state = "fight_chase";
      this.fightTimer = 155.0;
      this.fightPhase = 0.0;
      this.mouthOpen = 3.6;
    }

    cancelFight(cooldown = 60.0) {
      const partner = this.fightPartner;
      this.fightPartner = null;
      this.fightCooldown = Math.max(this.fightCooldown, cooldown);
      if (this.state === "fight_chase" || this.state === "fighting") {
        this.state = "wander";
        this.liftZ = 0.0;
        this.mouthOpen = 0.0;
        this._pickWaypoint();
      }
      if (partner && partner.fightPartner === this) {
        partner.fightPartner = null;
        partner.fightCooldown = Math.max(partner.fightCooldown, cooldown);
        if (partner.state === "fight_chase" || partner.state === "fighting") {
          partner.state = "wander";
          partner.liftZ = 0.0;
          partner.mouthOpen = 0.0;
          partner._pickWaypoint();
        }
      }
    }

    startPeekCompanion() {
      const side = randChoice(["left", "right"]);
      this.peekSide = side;
      this.y = randUniform(150, Math.max(220, this.mgr.sh - 270));
      if (side === "left") {
        this.x = -142.0;
        this.targetX = -24.0;
        this.angle = 0.0;
      } else {
        this.x = this.mgr.sw + 10;
        this.targetX = this.mgr.sw - 124;
        this.angle = Math.PI;
      }
      this.peekStartX = this.x;
      this.peekProgress = 0.0;
      this.targetY = this.y;
      this.state = "peek_in";
      this._moveDOM();
    }

    startLeaveScreen() {
      this.cancelFight(0.0);
      this.releasePullTask();
      this.dropCarriedFish();
      this.targetFish = null;
      this.targetFeather = null;
      const side = randChoice(["left", "right", "top", "bottom"]);
      if (side === "left") { this.targetX = -170.0; this.targetY = this.y; }
      else if (side === "right") { this.targetX = this.mgr.sw + 35; this.targetY = this.y; }
      else if (side === "top") { this.targetX = this.x; this.targetY = -170.0; }
      else { this.targetX = this.x; this.targetY = this.mgr.sh + 35; }
      this.state = "leave_screen";
    }

    _isBusy() {
      return [
        "peek_in", "peek_hold", "grabbed", "thrown", "thrown_out_reenter",
        "go_to_edge", "grab_offscreen", "drag_in", "steal_cursor",
        "chase_fish", "secure_fish", "eat_fish", "play_feather", "chase_catnip",
        "leave_screen", "fight_chase", "fighting"
      ].includes(this.state);
    }

    _pickActivity() {
      if (this.mgr.catnipActiveTimer > 0) {
        this.enterCatnipFrenzy();
        return;
      }

      for (const fish of this.mgr.fishes) {
        if (fish.alive && ["falling", "thrown", "ground", "carried"].includes(fish.state) && fish.carrierCat !== this) {
          if (fish.state !== "carried" || Math.random() < (0.65 + this.agilityLevel * 0.25)) {
            this.noticeFish(fish);
            return;
          }
        }
      }

      for (const feather of this.mgr.feathers) {
        if (feather.alive && Math.random() < 0.75) {
          this.noticeFeather(feather);
          return;
        }
      }

      if (!this.mgr.isKidsMode && this.mgr.phaseLevel >= 3) {
        const prankProb = Math.min(0.85, this.persona.basePrank + this.angerIntensity * 0.72);
        if (this.hijackCooldown <= 0 && !this.mgr.isCursorHijacked() && Math.random() < prankProb) {
          this.startCursorChase();
          return;
        }
      }

      const w = { ...this.persona.weights };
      if (this.isAngry) {
        w.sit = 0.02; w.run += 0.35; w.pounce += 0.20;
      } else if (this.isGrumpy) {
        w.sit *= 0.45; w.run += 0.16;
      } else if (this.isHappy || this.agilityLevel > 0.35) {
        w.pounce += 0.25; w.zoom += 0.20;
      } else {
        w.sit += 0.16;
      }

      const entries = Object.entries(w);
      const total = entries.reduce((acc, [, val]) => acc + val, 0);
      let r = Math.random() * total;
      let choice = "sit";
      for (const [k, val] of entries) {
        r -= val;
        if (r <= 0) { choice = k; break; }
      }

      if (choice === "sit") this.startSit();
      else if (choice === "run") this.startRun();
      else if (choice === "pounce") this.startPounce();
      else this.startZoom();
    }

    startSit() {
      if (!this._isBusy()) { this.state = "sit"; this.activityTimer = randUniform(90, 185); }
    }

    startRun() {
      if (!this._isBusy()) { this.state = "run"; this.activityTimer = randUniform(60, 115); this._pickWaypoint(); }
    }

    startPounce() {
      if (!this._isBusy() && this.state !== "pounce") {
        this.state = "pounce";
        this.pounceProgress = 0.0;
        this._pickWaypoint();
        const ang = Math.atan2(this.targetY - this.y, this.targetX - this.x);
        const leapSpd = 4.6 * (1.0 + this.agilityLevel * 0.55);
        this.angle = ang;
        this.pounceVx = Math.cos(ang) * leapSpd;
        this.pounceVy = Math.sin(ang) * leapSpd;
        this.mouthOpen = 2.4;
      }
    }

    startZoom() {
      if (!this._isBusy()) { this.state = "zoom"; this.activityTimer = randUniform(75, 130); this._pickWaypoint(); }
    }

    startCursorChase() {
      if (!this._isBusy()) { this.state = "chase_cursor"; this.activityTimer = 180.0; }
    }

    releasePullTask() {
      this.activeItem = null;
      this.reservedRect = null;
      this.pendingSpec = null;
    }

    startPullSequence(kind = null, forceSide = null, immediateOffscreen = false) {
      if (this._isBusy() && !immediateOffscreen) return;
      this.cancelFight(30.0);

      if (!kind) {
        kind = this.mgr.phaseLevel <= 2 ? randChoice(["photo", "note", "survey"]) : randChoice(["photo", "note", "math", "survey"]);
      }

      let dropX, dropY, side;
      if (kind === "photo") {
        const isAngryPic = this.isAnnoyed && !this.mgr.isKidsMode;
        const slot = this.mgr.findScreenSlot(228, 200);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "photo";
        this.pendingPhotoAngry = isAngryPic;
        this.pendingSpec = { w: 228, h: 200 };
      } else if (kind === "math") {
        const slot = this.mgr.findScreenSlot(296, 224);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "math";
        this.pendingSpec = { w: 296, h: 224 };
      } else if (kind === "survey") {
        const list = SURVEY_REMINDERS[this.mgr.surveyGoal] || SURVEY_REMINDERS["Focus on Work / Tasks"];
        const spec = randChoice(list);
        const slot = this.mgr.findScreenSlot(spec.w, spec.h);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "survey";
        this.pendingIdx = -2;
        this.pendingSpec = spec;
      } else {
        const [idx, spec] = this.mgr.pickUniqueJoke();
        const slot = this.mgr.findScreenSlot(spec.w, spec.h);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "note";
        this.pendingIdx = idx;
        this.pendingSpec = spec;
      }

      if (["left", "right", "top", "bottom"].includes(forceSide)) side = forceSide;

      this.dropX = dropX;
      this.dropY = dropY;
      this.edgeSide = side;
      this.pullStyle = (this.isAngry || immediateOffscreen) ? "run" : (this.isGrumpy ? randChoice(["run", "pounce"]) : randChoice(this.persona.pullStyles));
      this.reservedRect = [dropX, dropY, dropX + this.pendingSpec.w, dropY + this.pendingSpec.h];

      if (side === "left") { this.targetX = -142.0; this.targetY = dropY - 24; }
      else if (side === "right") { this.targetX = this.mgr.sw + 10; this.targetY = dropY - 24; }
      else if (side === "top") { this.targetX = dropX + this.pendingSpec.w * 0.5 - this.cx; this.targetY = -145.0; }
      else { this.targetX = dropX + this.pendingSpec.w * 0.5 - this.cx; this.targetY = this.mgr.sh + 10; }

      if (immediateOffscreen) {
        this.x = this.targetX;
        this.y = this.targetY;
        this._moveDOM();
        this.offscreenGrabWait = 4.0;
        this.state = "grab_offscreen";
      } else {
        this.state = "go_to_edge";
        this.pauseFrames = 0.0;
      }
    }

    update(step) {
      if (this.hijackCooldown > 0) this.hijackCooldown = Math.max(0, this.hijackCooldown - step);
      if (this.fightCooldown > 0) this.fightCooldown = Math.max(0, this.fightCooldown - step);
      if (this.stealCooldown > 0) this.stealCooldown = Math.max(0, this.stealCooldown - step);
      if (this.happyTimer > 0) this.happyTimer = Math.max(0, this.happyTimer - step);
      this.petSquish = this.petSquish > 0.01 ? this.petSquish * Math.pow(0.80, step) : 0.0;
      this.tailPhase += (0.28 + this.agilityLevel * 0.14 + (this.isAnnoyed ? 0.22 : 0.0)) * step;

      this.fxParticles = this.fxParticles
        .map((p) => ({ ...p, x: p.x + p.vx * step, y: p.y + p.vy * step, life: p.life - step }))
        .filter((p) => p.life > 0);

      if (this.isAnnoyed) this.angryPulse += (0.24 + this.angerIntensity * 0.20) * step;

      if (this.mgr.phase !== "chaos" && this.mood < 0.0) {
        if (this.state === "sit") this.mood = Math.min(0.0, this.mood + 0.09 * step);
        else if (["wander", "zoom", "pounce", "enter", "peek_hold"].includes(this.state)) {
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
        this._moveDOM();
        if (this.peekProgress >= 1.0) {
          this.state = "peek_hold";
          this.peekTimer = 55.0;
          this.mgr.spawnCompanionGreeting(this.peekSide, this.y);
        }
        return;
      }

      if (this.state === "peek_hold") {
        this.peekTimer -= step;
        if (this.peekTimer <= 0) {
          this.state = "enter";
          this.targetX = this.peekSide === "left" ? 120.0 : this.mgr.sw - 250;
          this.targetY = this.y;
        }
        return;
      }

      if (this.state === "leave_screen") {
        const dx = this.targetX - this.x, dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 12.0) {
          this.mgr.removeExtraCat(this);
          return;
        }
        this._turnToward(Math.atan2(dy, dx), 0.22 * step);
        this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.6)) * 12.0;
        this.walkPhase += 0.85 * step;
        this.x += (dx / dist) * 6.0 * step;
        this.y += (dy / dist) * 6.0 * step;
        this._moveDOM();
        return;
      }

      if (this.state === "thrown_out_reenter") {
        this.reenterWait -= step;
        if (this.reenterWait <= 0) {
          this.startPullSequence(null, this.reenterSide, true);
        }
        return;
      }

      if (this.state === "chase_catnip") {
        if (this.mgr.catnipActiveTimer <= 0.0) {
          this.liftZ = 0.0;
          this.mouthOpen = 0.0;
          this.state = "wander";
          this._pickWaypoint();
          return;
        }
        const px = this.mgr.mouseX, py = this.mgr.mouseY;
        const idxOff = (this.name.charCodeAt(0) % 7) * 0.9;
        const tx = px + Math.cos(this.tailPhase * 0.4 + idxOff) * 22.0;
        const ty = py + Math.sin(this.tailPhase * 0.4 + idxOff) * 22.0;

        const dx = tx - (this.x + this.cx);
        const dy = ty - (this.y + this.cy - 18.0);
        const dist = Math.hypot(dx, dy);

        this._turnToward(Math.atan2(dy, dx), 0.32 * step);
        this.walkPhase += 0.95 * step;
        this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.65)) * (11.0 + this.agilityLevel * 6.0);
        this.pawReach = Math.abs(Math.sin(this.walkPhase * 0.8));
        this.changeMood(+0.22 * step);

        if (dist > 14.0) {
          const spd = 7.4 * this.speedFactor * step;
          this.x += (dx / dist) * Math.min(dist, spd);
          this.y += (dy / dist) * Math.min(dist, spd);
        }

        if (Math.random() < 0.06 * step) {
          this.fxParticles.push({
            kind: "catnip",
            x: this.cx + randUniform(-16, 16),
            y: this.cy - 34,
            vx: randUniform(-1.5, 1.5),
            vy: randUniform(-2.4, -0.8),
            life: 18.0
          });
        }
        this._moveDOM();
        return;
      }

      if (this.state === "chase_fish") {
        const fish = this.targetFish;
        if (!fish || !fish.alive || fish.state === "being_eaten") {
          this.targetFish = null;
          this.state = "wander";
          this._pickWaypoint();
          return;
        }

        const [fxW, fyW] = fish.centerWorld();
        const [mx, my] = this.mouthWorld();
        const dx = fxW - mx, dy = fyW - my;
        const dist = Math.hypot(dx, dy);

        this._turnToward(Math.atan2(dy, dx), 0.30 * step);
        this.walkPhase += 0.90 * step;
        this.mouthOpen = 3.0;

        if (fish.state === "held") {
          if (dist > 46) {
            const spd = 6.6 * this.speedFactor * step;
            this.x += (dx / dist) * spd;
            this.y += (dy / dist) * spd;
            this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.5)) * 9.0;
          } else {
            this.liftZ = Math.abs(Math.sin(this.walkPhase)) * 13.0;
          }
        } else {
          if (dist < 34.0) {
            if (fish.state === "carried" && fish.carrierCat && fish.carrierCat !== this) {
              if (fish.stealCooldown > 0 || this.stealCooldown > 0) {
                this.x += (-dy / Math.max(1.0, dist)) * 3.5 * step;
                this.y += (dx / Math.max(1.0, dist)) * 3.5 * step;
                this._moveDOM();
                return;
              }
              const thief = fish.carrierCat;
              const stealChance = clamp(0.55 + (this.agilityLevel - thief.agilityLevel) * 0.35, 0.35, 0.88);
              if (Math.random() < stealChance) {
                thief.dropCarriedFish();
                thief.stealCooldown = 36.0;
                thief.changeMood(-12.0);
                this.fxParticles.push({
                  kind: "impact",
                  label: "SNATCH!",
                  x: this.cx,
                  y: this.cy - 36,
                  vx: 0,
                  vy: -1.5,
                  life: 20.0
                });
              } else {
                this.stealCooldown = 32.0;
                this.x -= (dx / Math.max(1.0, dist)) * 28.0;
                this.y -= (dy / Math.max(1.0, dist)) * 28.0;
                this._moveDOM();
                return;
              }
            }

            fish.attachToCatMouth(this);
            this.carriedFish = fish;
            this.targetFish = null;
            this.safeSpot = this._pickSafeHidingSpot();
            this.state = "secure_fish";
            this.mgr.alertCatsAboutCarrier(this, fish);
            return;
          }

          const spd = 7.2 * this.speedFactor * step;
          this.x += (dx / Math.max(1.0, dist)) * spd;
          this.y += (dy / Math.max(1.0, dist)) * spd;
          this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.55)) * 6.0;
        }
        this._moveDOM();
        return;
      }

      if (this.state === "secure_fish") {
        const fish = this.carriedFish;
        if (!fish || !fish.alive || fish.carrierCat !== this) {
          this.carriedFish = null;
          this.state = "wander";
          this._pickWaypoint();
          return;
        }
        const [tx, ty] = this.safeSpot;
        const dx = tx - this.x, dy = ty - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 18.0) {
          fish.state = "being_eaten";
          fish.carrierCat = null;
          fish.eaterCat = this;
          fish.x = this.x + this.cx + Math.cos(this.angle) * 24.0 - fish.cx;
          fish.y = this.y + this.cy - 8.0 - fish.cy;
          fish.spinAngle = 0.0;
          fish._moveDOM();

          this.carriedFish = null;
          this.targetFish = fish;
          this.state = "eat_fish";
          this.eatTimer = 38.0;
          this.eatPhase = 0.0;
          this.eatMoodPerStep = (fish.wasPlayerHandled ? 65.0 : 35.0) / 38.0;
          this.happyTimer = 80.0;
          return;
        }

        this._turnToward(Math.atan2(dy, dx), 0.28 * step);
        const spd = 6.9 * this.speedFactor * step;
        this.x += (dx / dist) * Math.min(dist, spd);
        this.y += (dy / dist) * Math.min(dist, spd);
        this.walkPhase += 0.92 * step;
        this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.5)) * 7.0;
        this._moveDOM();
        return;
      }

      if (this.state === "eat_fish") {
        this.eatPhase += 0.65 * step;
        this.liftZ = 0.0;
        this.mouthOpen = 1.4 + Math.abs(Math.sin(this.eatPhase)) * 2.5;
        this.changeMood(this.eatMoodPerStep * step);
        this._eatParticleAcc += step;
        if (this._eatParticleAcc >= 5.0) {
          this._eatParticleAcc -= 5.0;
          this.fxParticles.push({
            kind: "crumb",
            x: this.cx + Math.cos(this.angle) * 26 + randUniform(-4, 4),
            y: this.cy - 4,
            vx: randUniform(-1.8, 1.8),
            vy: randUniform(-2.6, -1.0),
            life: 16.0
          });
        }
        this.eatTimer -= step;
        if (this.eatTimer <= 0) {
          this.targetFish = null;
          this.eatPhase = 0.0;
          this.mouthOpen = 0.0;
          this.state = !this.isAnnoyed ? "sit" : "wander";
          this.activityTimer = randUniform(65, 110);
        }
        return;
      }

      if (this.state === "play_feather") {
        const feather = this.targetFeather;
        if (!feather || !feather.alive) {
          this.targetFeather = null;
          this.pawReach = 0.0;
          this.state = "wander";
          this._pickWaypoint();
          return;
        }
        const [fxW, fyW] = feather.centerWorld();
        const [mx, my] = this.centerWorld();
        const dx = fxW - mx, dy = fyW - my;
        const dist = Math.hypot(dx, dy);

        this._turnToward(Math.atan2(dy, dx), 0.34 * step);
        this.walkPhase += 0.95 * step;

        if (dist > 44.0) {
          const spd = 6.8 * this.speedFactor * step;
          this.x += (dx / dist) * spd;
          this.y += (dy / dist) * spd;
          this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.5)) * 8.0;
          this.pawReach = 0.3;
        } else {
          this.featherSwatTimer += step;
          this.liftZ = Math.abs(Math.sin(this.featherSwatTimer * 0.35)) * (22.0 + this.agilityLevel * 10.0);
          this.pawReach = Math.abs(Math.sin(this.featherSwatTimer * 0.45));
          if (this.featherSwatTimer >= 18.0) {
            this.featherSwatTimer = 0.0;
            feather.bounceFromSwat(this);
            this.boostAgility(0.20);
            this.changeMood(+10.0);
            this.happyTimer = 65.0;
            this.fxParticles.push({
              kind: "spark",
              x: this.cx + Math.cos(this.angle) * 24,
              y: this.cy - 24,
              vx: randUniform(-2.0, 2.0),
              vy: randUniform(-2.5, -0.8),
              life: 18.0
            });
            if (!feather.alive) {
              this.targetFeather = null;
              this.pawReach = 0.0;
              this.liftZ = 0.0;
              this.state = "wander";
              this._pickWaypoint();
              return;
            }
          }
        }
        this._moveDOM();
        return;
      }

      if (this.state === "fight_chase") {
        const partner = this.fightPartner;
        if (!partner || !this.mgr.cats.includes(partner) || partner.fightPartner !== this || !["fight_chase", "fighting"].includes(partner.state)) {
          this.cancelFight(40.0);
          return;
        }
        const [px, py] = partner.centerWorld();
        const [mx, my] = this.centerWorld();
        const dx = px - mx, dy = py - my;
        const dist = Math.hypot(dx, dy);

        this._turnToward(Math.atan2(dy, dx), 0.34 * step);
        this.walkPhase += 0.95 * step;
        this.mouthOpen = 3.8;
        this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.55)) * 8.0;

        if (dist <= 70.0) {
          const brawlDur = randUniform(90.0, 145.0);
          this.state = "fighting";
          this.fightTimer = brawlDur;
          this.fightPhase = 0.0;
          partner.state = "fighting";
          partner.fightTimer = brawlDur;
          partner.fightPhase = Math.PI;
          return;
        }

        const spd = 7.0 * this.speedFactor * step;
        this.x = clamp(this.x + (dx / Math.max(1.0, dist)) * spd, 10, this.mgr.sw - this.winW - 10);
        this.y = clamp(this.y + (dy / Math.max(1.0, dist)) * spd, 10, this.mgr.sh - this.winH - 10);
        this._moveDOM();

        this.fightTimer -= step;
        if (this.fightTimer <= 0) this.cancelFight(70.0);
        return;
      }

      if (this.state === "fighting") {
        const partner = this.fightPartner;
        if (!partner || !this.mgr.cats.includes(partner) || partner.fightPartner !== this || !["fight_chase", "fighting"].includes(partner.state)) {
          this.cancelFight(70.0);
          return;
        }
        const [px, py] = partner.centerWorld();
        const [mx, my] = this.centerWorld();
        const dx = px - mx, dy = py - my;
        const dist = Math.max(1.0, Math.hypot(dx, dy));
        const ux = dx / dist, uy = dy / dist;

        const prevCyc = this.fightPhase % (2.0 * Math.PI);
        this.fightPhase += 0.40 * step;
        const cyc = this.fightPhase % (2.0 * Math.PI);
        this._turnToward(Math.atan2(dy, dx), 0.45 * step);

        let desiredDist, pullGain;
        if (cyc < 0.85 * Math.PI) {
          desiredDist = 66.0; pullGain = 0.18;
          this.liftZ = Math.abs(Math.sin(cyc * 2.4)) * 5.0;
          this.mouthOpen = 2.2; this.pawReach = 0.4;
        } else if (cyc < 1.38 * Math.PI) {
          const strikeT = (cyc - 0.85 * Math.PI) / (0.53 * Math.PI);
          const thrust = Math.sin(strikeT * Math.PI);
          desiredDist = 24.0; pullGain = 0.34;
          this.liftZ = Math.sin(strikeT * Math.PI) * 22.0;
          this.mouthOpen = 4.6; this.pawReach = 1.0;
        } else {
          const recoilT = (cyc - 1.38 * Math.PI) / (0.62 * Math.PI);
          desiredDist = 60.0 + Math.sin(recoilT * Math.PI) * 14.0; pullGain = 0.24;
          this.liftZ = (1.0 - recoilT) * 10.0;
          this.mouthOpen = 2.8; this.pawReach = 0.2;
        }

        const radial = (dist - desiredDist) * pullGain;
        const strafe = Math.sin(this.fightPhase * 0.45) * 0.85;
        this.x = clamp(this.x + (ux * radial - uy * strafe) * step, 12, this.mgr.sw - this.winW - 12);
        this.y = clamp(this.y + (uy * radial + ux * strafe) * step, 12, this.mgr.sh - this.winH - 12);
        this.walkPhase += 1.05 * step;

        const impactMark = 1.05 * Math.PI;
        if (prevCyc < impactMark && impactMark <= cyc) {
          const hitX = this.cx + Math.cos(this.angle) * 26;
          const hitY = this.cy - 24 - this.liftZ * 0.35;
          this.fxParticles.push({
            kind: "impact",
            label: randChoice(["HISSS!", "SWAT!", "MEOW!", "SCRATCH!"]),
            x: hitX + randUniform(-6, 6),
            y: hitY - 10,
            vx: randUniform(-0.7, 0.7),
            vy: -1.7,
            life: 18.0
          });
          for (let i = 0; i < 4; i++) {
            this.fxParticles.push({
              kind: randChoice(["fur", "fur", "spark", "dust"]),
              x: hitX + randUniform(-10, 10),
              y: hitY + randUniform(-8, 8),
              vx: randUniform(-3.1, 3.1),
              vy: randUniform(-3.3, -0.6),
              life: randUniform(14.0, 24.0)
            });
          }
        }

        this._moveDOM();
        this.fightTimer -= step;
        if (this.fightTimer <= 0) {
          this.x = clamp(this.x - ux * 28.0, 12, this.mgr.sw - this.winW - 12);
          this.y = clamp(this.y - uy * 28.0, 12, this.mgr.sh - this.winH - 12);
          const cd = this.mgr.phase === "chaos" ? randUniform(85, 175) : randUniform(150, 260);
          this.cancelFight(cd);
          this.pawReach = 0.0;
          this._moveDOM();
        }
        return;
      }

      if (this.state === "grabbed") {
        this.changeMood(-0.22 * step);
        this.liftZ += (22.0 - this.liftZ) * (1.0 - Math.pow(0.70, step));
        this.wigglePhase += 0.60 * step;
        this.swayVel = (this.swayVel - this.swayX * 0.24 * step) * Math.pow(0.80, step);
        this.swayX += this.swayVel * step;
        this.mouthOpen = 2.4 + Math.abs(Math.sin(this.wigglePhase * 0.6)) * 1.6;
        return;
      }

      if (this.state === "thrown") {
        this.wigglePhase += 0.75 * step;
        this.angle += (this.throwVx >= 0 ? 0.32 : -0.32) * step;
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
          let outSide = null;
          if (this.x < -this.winW + 15) outSide = "left";
          else if (this.x > this.mgr.sw - 15) outSide = "right";
          else if (this.y < -this.winH + 15) outSide = "top";
          else if (this.y > this.mgr.sh - 15) outSide = "bottom";
          if (outSide) {
            this.reenterSide = outSide;
            this.reenterWait = 18.0;
            this.state = "thrown_out_reenter";
            this.liftZ = 0.0;
            this._moveDOM();
            return;
          }
        } else {
          let bounced = false;
          if (this.x < 4) { this.x = 4; this.throwVx = Math.abs(this.throwVx) * 0.72; bounced = true; }
          else if (this.x > this.mgr.sw - this.winW - 4) { this.x = this.mgr.sw - this.winW - 4; this.throwVx = -Math.abs(this.throwVx) * 0.72; bounced = true; }
          if (this.y < 4) { this.y = 4; this.throwVy = Math.abs(this.throwVy) * 0.72; bounced = true; }
          else if (this.y > this.mgr.sh - this.winH - 4) { this.y = this.mgr.sh - this.winH - 4; this.throwVy = -Math.abs(this.throwVy) * 0.65; this.throwVx *= 0.85; bounced = true; }
          if (bounced) {
            this.throwBounces += 1;
            this.changeMood(-7.0);
            this.mouthOpen = 3.8;
          }
        }

        this._moveDOM();
        if ((Math.hypot(this.throwVx, this.throwVy) < 2.2 && this.liftZ <= 0.5) || this.throwBounces >= 5) {
          this.state = "landing";
          this._pickWaypoint();
        }
        return;
      }

      if (this.state === "landing") {
        this.liftZ *= Math.pow(0.70, step);
        this.swayX *= Math.pow(0.70, step);
        this.mouthOpen *= Math.pow(0.75, step);
        this.pawReach *= Math.pow(0.75, step);
        if (this.liftZ < 0.8) {
          this.liftZ = this.swayX = this.mouthOpen = this.pawReach = 0.0;
          this.x = clamp(this.x, 10, this.mgr.sw - this.winW - 10);
          this.y = clamp(this.y, 10, this.mgr.sh - this.winH - 10);
          this.state = "wander";
          if (!this.mgr.isKidsMode && this.isAngry && !this.mgr.isCursorHijacked() && Math.random() < 0.60) {
            this.startCursorChase();
          }
        }
        this._moveDOM();
        return;
      }

      if (this.state === "chase_cursor") {
        const px = this.mgr.mouseX, py = this.mgr.mouseY;
        const dx = px - (this.x + this.cx + Math.cos(this.angle) * 24);
        const dy = py - (this.y + this.cy - 28 - this.liftZ);
        const dist = Math.hypot(dx, dy);
        this.liftZ *= Math.pow(0.75, step);
        this.pawReach = 0.6;

        if (dist < 26) {
          this.state = "steal_cursor";
          const ar = this.angerIntensity;
          this.hijackTimer = randUniform(80 + ar * 130, 190 + ar * 280);
          this.hijackPauseTimer = 0.0;
          this.hijackCooldown = randUniform(280, 500) * (1.1 - ar * 0.6);
          this.mouthOpen = 1.6;
          const ang = randUniform(0, Math.PI * 2);
          const spd = (4.2 + ar * 3.0) * (1.0 + this.agilityLevel * 0.35);
          this.hijackVx = Math.cos(ang) * spd;
          this.hijackVy = Math.sin(ang) * spd;
          return;
        }

        this._turnToward(Math.atan2(dy, dx), 0.24 * step);
        const spd = (5.0 + this.angerIntensity * 2.8) * this.speedFactor * step;
        this.x += (dx / Math.max(1.0, dist)) * spd;
        this.y += (dy / Math.max(1.0, dist)) * spd;
        this.walkPhase += 0.75 * step;
        this.mouthOpen = 3.2;
        this.activityTimer -= step;
        if (this.activityTimer <= 0) {
          this.hijackCooldown = 180.0;
          this.pawReach = 0.0;
          this.state = "wander";
          this._pickWaypoint();
        }
        this._moveDOM();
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
          if (this.x < 45 || this.x > this.mgr.sw - this.winW - 45) this.hijackVx = -this.hijackVx;
          if (this.y < 45 || this.y > this.mgr.sh - this.winH - 45) this.hijackVy = -this.hijackVy;
          if (Math.random() < 0.025 * step) {
            const ang = randUniform(0, Math.PI * 2);
            const spd = (4.0 + this.angerIntensity * 2.8) * (1.0 + this.agilityLevel * 0.35);
            this.hijackVx = Math.cos(ang) * spd;
            this.hijackVy = Math.sin(ang) * spd;
          } else if (Math.random() < 0.015 * step) {
            this.hijackPauseTimer = randUniform(25, 65);
          }
          this._turnToward(Math.atan2(this.hijackVy, this.hijackVx), 0.22 * step);
        }
        this._moveDOM();
        this.mgr.showFakeCursorAt(
          clamp(this.x + this.cx + Math.cos(this.angle) * 25, 15, this.mgr.sw - 15),
          clamp(this.y + this.cy - 28 - this.liftZ, 15, this.mgr.sh - 15)
        );
        this.hijackTimer -= step;
        if (this.hijackTimer <= 0) {
          this.mgr.hideFakeCursor();
          if (this.mgr.phase !== "chaos") this.changeMood(+12.0);
          this.mouthOpen = 3.5;
          this.pawReach = 0.0;
          this.state = "wander";
          this._pickWaypoint();
        }
        return;
      }

      if (this.state === "enter") {
        this.liftZ *= Math.pow(0.75, step);
        const dx = this.targetX - this.x, dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          this.state = "wander";
          this.pauseFrames = randUniform(15, 35);
          this._pickWaypoint();
          return;
        }
        this._turnToward(Math.atan2(dy, dx), 0.16 * step);
        const spd = 2.6 * this.speedFactor * step;
        this.x += (dx / dist) * spd;
        this.y += (dy / dist) * spd;
        this.walkPhase += 0.36 * step;
      } else if (this.state === "wander") {
        this.liftZ *= Math.pow(0.75, step);
        this.swayX *= Math.pow(0.75, step);
        this.mouthOpen *= Math.pow(0.82, step);
        this.pawReach *= Math.pow(0.78, step);

        const totalWin = this.mgr.notes.length + this.mgr.photos.length + this.mgr.mathNotes.length;
        if (this.mgr.phaseLevel >= 3 && totalWin < this.mgr.maxItemsOnScreen) {
          if (this.nextPullTimer > 0) this.nextPullTimer -= step;
          else {
            const scale = Math.max(0.45, 1.0 - (this.mgr.phaseLevel - 2) * 0.15);
            this.nextPullTimer = randUniform(520, 920) * scale;
            this.startPullSequence(null);
            return;
          }
        }

        if (this.pauseFrames > 0) {
          this.pauseFrames -= step;
          if (this.pauseFrames <= 0) {
            if (Math.random() < 0.70) { this._pickActivity(); return; }
            this._pickWaypoint();
          }
          return;
        }

        const dx = this.targetX - this.x, dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 12) {
          this.pauseFrames = randUniform(22, 60);
          return;
        }
        this._turnToward(Math.atan2(dy, dx), 0.16 * step);
        const moodBoost = this.angerIntensity * 1.6 + (this.isHappy ? 0.35 : 0.0);
        const spd = (2.8 + moodBoost) * this.speedFactor * step;
        this.x += Math.cos(this.angle) * spd;
        this.y += Math.sin(this.angle) * spd;
        this.walkPhase += (0.38 + this.angerIntensity * 0.22 + this.agilityLevel * 0.16) * step;
      } else if (this.state === "sit") {
        this.liftZ *= Math.pow(0.75, step);
        this.mouthOpen *= Math.pow(0.80, step);
        if (Math.random() < 0.03 * step) this._turnToward(this.angle + randUniform(-0.9, 0.9), 0.12);
        this.activityTimer -= step;
        if (this.activityTimer <= 0 || this.isAngry) { this.state = "wander"; this._pickWaypoint(); }
      } else if (this.state === "run") {
        this.liftZ *= Math.pow(0.75, step);
        const dx = this.targetX - this.x, dy = this.targetY - this.y;
        if (Math.hypot(dx, dy) < 16) this._pickWaypoint();
        else {
          this._turnToward(Math.atan2(dy, dx), 0.22 * step);
          const spd = (5.6 + this.angerIntensity * 1.3) * this.speedFactor * step;
          this.x += Math.cos(this.angle) * spd;
          this.y += Math.sin(this.angle) * spd;
          this.walkPhase += (0.78 + this.agilityLevel * 0.22) * step;
        }
        this.activityTimer -= step;
        if (this.activityTimer <= 0) { this.state = "wander"; this.pauseFrames = 18.0; }
      } else if (this.state === "pounce") {
        this.pounceProgress += (0.055 + this.agilityLevel * 0.025) * step;
        if (this.pounceProgress >= 1.0) {
          this.pounceProgress = this.liftZ = this.mouthOpen = this.pawReach = 0.0;
          if ((["Zoomie Cat", "Acrobat Cat"].includes(this.personaName) || this.isHappy || this.agilityLevel > 0.4) && Math.random() < 0.45) {
            this.startPounce();
          } else {
            this.state = "wander"; this.pauseFrames = 16.0;
          }
          return;
        }
        const arc = Math.sin(this.pounceProgress * Math.PI);
        this.liftZ = arc * (28.0 + this.agilityLevel * 14.0);
        this.pawReach = arc * 0.9;
        this.x = clamp(this.x + this.pounceVx * step, 10, this.mgr.sw - this.winW - 10);
        this.y = clamp(this.y + this.pounceVy * step, 10, this.mgr.sh - this.winH - 10);
      } else if (this.state === "zoom") {
        const dx = this.targetX - this.x, dy = this.targetY - this.y;
        if (Math.hypot(dx, dy) < 24) this._pickWaypoint();
        else {
          this._turnToward(Math.atan2(dy, dx), 0.28 * step);
          const spd = 7.2 * this.speedFactor * step;
          this.x += Math.cos(this.angle) * spd;
          this.y += Math.sin(this.angle) * spd;
          this.walkPhase += 1.05 * step;
          this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.5)) * (8.0 + this.agilityLevel * 6.0);
        }
        this.activityTimer -= step;
        if (this.activityTimer <= 0) { this.liftZ = 0.0; this.state = "wander"; this.pauseFrames = 16.0; }
      } else if (this.state === "go_to_edge") {
        let spd;
        if (this.pullStyle === "run") { this.liftZ *= Math.pow(0.75, step); spd = 5.2 * this.speedFactor * step; }
        else if (this.pullStyle === "pounce") { this.pullPhase += 0.28 * step; this.liftZ = Math.abs(Math.sin(this.pullPhase)) * 20.0; spd = 4.4 * this.speedFactor * step; }
        else { this.liftZ *= Math.pow(0.75, step); spd = 3.4 * this.speedFactor * step; }

        const dx = this.targetX - this.x, dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 8) {
          this.x = this.targetX;
          this.y = this.targetY;
          this._moveDOM();
          this.offscreenGrabWait = 8.0;
          this.state = "grab_offscreen";
          return;
        }
        this._turnToward(Math.atan2(dy, dx), 0.22 * step);
        this.x += (dx / dist) * spd;
        this.y += (dy / dist) * spd;
        this.walkPhase += 0.50 * step;
      } else if (this.state === "grab_offscreen") {
        this.offscreenGrabWait -= step;
        if (this.offscreenGrabWait > 0) return;
        const spec = this.pendingSpec;
        if (!spec) { this.releasePullTask(); this.state = "wander"; return; }
        const objW = spec.w, objH = spec.h;
        let startX, startY;
        if (this.edgeSide === "left") { this.angle = Math.PI; startX = this.x + 42 - objW; startY = this.dropY; }
        else if (this.edgeSide === "right") { this.angle = 0.0; startX = this.x + 108; startY = this.dropY; }
        else if (this.edgeSide === "top") { this.angle = -Math.PI * 0.5; startX = this.dropX; startY = this.y + 66 - objH; }
        else { this.angle = Math.PI * 0.5; startX = this.dropX; startY = this.y + 106; }

        let item;
        if (this.pullKind === "photo") {
          item = new PhotoCard(this.mgr, startX, startY, this.pendingPhotoAngry, (p) => this.mgr.onPhotoClosed(p));
          this.mgr.photos.push(item);
        } else if (this.pullKind === "math") {
          item = new MathNotepad(this.mgr, startX, startY, this.mgr.userAge, this, (m) => this.mgr.onMathClosed(m), (c) => this.mgr.onMathWrong(c));
          this.mgr.mathNotes.push(item);
        } else if (this.pullKind === "survey") {
          item = new NotepadNote(this.mgr, startX, startY, -2, spec, (n) => this.mgr.onNoteClosed(n), "#f59e0b", "#fef3c7");
          this.mgr.notes.push(item);
        } else {
          item = new NotepadNote(this.mgr, startX, startY, this.pendingIdx, spec, (n) => this.mgr.onNoteClosed(n));
          this.mgr.notes.push(item);
        }

        this.activeItem = item;
        this.pullPhase = 0.0;
        this.state = "drag_in";
        return;
      } else if (this.state === "drag_in") {
        this.pullPhase += 0.25 * step;
        this.mouthOpen = 2.0;
        let tug;
        if (this.pullStyle === "pounce") {
          this.liftZ = Math.abs(Math.sin(this.pullPhase * 1.2)) * 18.0;
          tug = (2.0 + Math.abs(Math.sin(this.pullPhase * 1.2)) * 2.5) * this.speedFactor * step;
        } else if (this.pullStyle === "run") {
          this.liftZ *= Math.pow(0.75, step);
          tug = (3.2 + Math.max(0.0, Math.sin(this.pullPhase)) * 1.7) * this.speedFactor * step;
        } else {
          this.liftZ *= Math.pow(0.75, step);
          tug = (2.0 + Math.max(0.0, Math.sin(this.pullPhase)) * 2.1) * this.speedFactor * step;
        }

        const obj = this.activeItem;
        this.walkPhase -= 0.42 * step;
        let reached = true;
        if (this.edgeSide === "left") {
          this.angle = Math.PI;
          this.x += tug;
          if (obj) { obj.setPos(this.x + 42 - obj.w, obj.y); reached = obj.x >= this.dropX; }
        } else if (this.edgeSide === "right") {
          this.angle = 0.0;
          this.x -= tug;
          if (obj) { obj.setPos(this.x + 108, obj.y); reached = obj.x <= this.dropX; }
        } else if (this.edgeSide === "top") {
          this.angle = -Math.PI * 0.5;
          this.y += tug;
          if (obj) { obj.setPos(obj.x, this.y + 66 - obj.h); reached = obj.y >= this.dropY; }
        } else {
          this.angle = Math.PI * 0.5;
          this.y -= tug;
          if (obj) { obj.setPos(obj.x, this.y + 106); reached = obj.y <= this.dropY; }
        }

        if (reached) {
          const wasJumping = this.liftZ > 4.0;
          this.releasePullTask();
          this.mouthOpen = 3.2;
          this.state = wasJumping ? "landing" : "wander";
          this._pickWaypoint();
        }
      }

      this._moveDOM();
    }

    _proj(fwd, right, z, fx, fy, rx, ry, bodySway) {
      return [this.cx + fwd * fx + right * rx + bodySway, this.cy + (fwd * fy + right * ry) * 0.58 - z];
    }

    _oval(ctx, x, y, rx, ry, fill, stroke = null, lw = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke && lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }

    _drawNametag(ctx, headX, headY) {
      const borderMap = { angry: "#ef4444", grumpy: "#f97316", neutral: "#475569", happy: "#22c55e" };
      const agiPct = Math.round(this.agilityLevel * 100);
      const label = agiPct > 0 ? `${this.name.slice(0, 12)} ⚡${agiPct}%` : this.name.slice(0, 14);
      const tagX = clamp(headX, 34, this.winW - 34);
      const extraUp = (this.isAngry || this.state === "fighting") ? 29.0 : 24.0;
      const tagY = Math.max(12.0, headY - extraUp);

      ctx.font = 'bold 9px "Segoe UI", sans-serif';
      const tw = ctx.measureText(label).width;
      const boxW = tw + 10;
      const boxH = 14;

      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = borderMap[this.moodTier];
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(tagX - boxW * 0.5, tagY - boxH * 0.5, boxW, boxH, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, tagX, tagY + 0.5);
    }

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.winW, this.winH);

      const fx = Math.cos(this.angle), fy = Math.sin(this.angle);
      const rx = -fy, ry = fx;

      const tier = this.moodTier;
      const isGrabbed = this.state === "grabbed" || this.state === "thrown";
      const isFighting = this.state === "fighting";
      const isPulling = this.state === "drag_in";
      const isEating = this.state === "eat_fish";
      const isChasing = ["chase_fish", "secure_fish", "play_feather", "chase_catnip"].includes(this.state);
      const isRunning = [
        "run", "zoom", "chase_cursor", "chase_fish", "secure_fish",
        "play_feather", "chase_catnip", "fight_chase", "fighting"
      ].includes(this.state) || (["go_to_edge", "drag_in"].includes(this.state) && this.pullStyle === "run");
      const isAirborne = this.liftZ > 6.0;
      const isMoving = [
        "enter", "peek_in", "run", "zoom", "go_to_edge", "drag_in", "chase_cursor",
        "steal_cursor", "chase_fish", "secure_fish", "play_feather", "chase_catnip",
        "fight_chase", "fighting"
      ].includes(this.state) || (this.state === "wander" && this.pauseFrames <= 0);

      let fightLunge = 0.0, fightDip = 0.0, fightShake = 0.0;
      if (isFighting) {
        const cyc = this.fightPhase % (2.0 * Math.PI);
        if (cyc < 0.85 * Math.PI) {
          fightLunge = -4.5; fightDip = 2.5; fightShake = Math.sin(this.fightPhase * 5.0) * 1.4;
        } else if (cyc < 1.38 * Math.PI) {
          const strikeT = (cyc - 0.85 * Math.PI) / (0.53 * Math.PI);
          const thrust = Math.sin(strikeT * Math.PI);
          fightLunge = 11.5 * thrust; fightDip = 6.5 * thrust;
        } else {
          const recoilT = (cyc - 1.38 * Math.PI) / (0.62 * Math.PI);
          fightLunge = -5.0 * (1.0 - recoilT);
          fightShake = Math.sin(this.fightPhase * 7.5) * 3.0 * (1.0 - recoilT);
        }
      } else if (this.state === "fight_chase") {
        fightLunge = 4.5; fightDip = 4.0;
      }

      let wiggle, bob, tugLean;
      if (isGrabbed) {
        wiggle = Math.sin(this.wigglePhase) * 5.5 + this.swayX * 0.65;
        bob = Math.cos(this.wigglePhase * 2.0) * 1.4;
        tugLean = 0.0;
      } else {
        wiggle = fightShake;
        const bobAmp = isRunning ? 2.8 : tier === "happy" ? 2.2 : 1.8;
        bob = isMoving ? Math.abs(Math.sin(this.walkPhase)) * bobAmp : 0.0;
        tugLean = isPulling ? -3.2 * Math.max(0.0, Math.sin(this.pullPhase)) : (isFighting ? fightLunge * 0.45 : (isRunning ? 2.6 : 0.0));
      }

      const zBase = Math.max(0.0, this.liftZ + bob - (this.sitAmount * 6.5 + this.petSquish * 3.8));
      const shScale = Math.max(0.45, 1.0 - this.liftZ / 65.0);
      this._oval(ctx, this.cx, this.cy + 6, 18 * shScale, 8 * shScale, "rgba(148, 163, 184, 0.65)");

      let outCol, fillCol;
      if (tier === "angry" || isFighting) { outCol = "#dc2626"; fillCol = "#ffe4e6"; }
      else if (tier === "grumpy") { outCol = "#f97316"; fillCol = "#fff7ed"; }
      else { outCol = this.coat.outline; fillCol = this.coat.body; }

      const tailBase = this._proj(-13 + tugLean, 0, zBase + 14, fx, fy, rx, ry, wiggle * 1.1);
      const tailSway = Math.sin(this.tailPhase) * ((this.isAnnoyed || isFighting) ? 10.0 : 6.5);
      const tailMid = this._proj(-21 + tugLean, tailSway * 0.5, zBase + 22, fx, fy, rx, ry, wiggle * 1.2);
      const tailTip = this._proj(-24 + tugLean, tailSway, zBase + 30, fx, fy, rx, ry, wiggle * 1.3);
      ctx.lineCap = "round";
      for (const [col, lw] of [[outCol, 6], [fillCol, 4]]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(tailBase[0], tailBase[1]);
        ctx.quadraticCurveTo(tailMid[0], tailMid[1], tailTip[0], tailTip[1]);
        ctx.stroke();
      }

      if (this.sitAmount < 0.75) {
        for (const [legFwd, phShift] of [[-7.0, 0.0], [8.0, Math.PI * 0.5]]) {
          for (const [side, sidePh] of [[-1, 0.0], [1, Math.PI]]) {
            const [hipX, hipY] = this._proj(legFwd, side * 5.8, zBase + 8, fx, fy, rx, ry, wiggle * 0.85);
            let footX, footY;
            if (isGrabbed) {
              const kick = Math.sin(this.wigglePhase * 1.55 + sidePh + phShift) * 8.5;
              footX = hipX + side * 3 + kick + wiggle * 0.4;
              footY = hipY + 13;
            } else if (legFwd > 0 && this.pawReach > 0.1 && side === 1) {
              [footX, footY] = this._proj(legFwd + 13 * this.pawReach, side * 5.5, zBase + 14 * this.pawReach, fx, fy, rx, ry, wiggle * 0.5);
            } else if (isAirborne) {
              [footX, footY] = this._proj(legFwd + (legFwd > 0 ? 6 : -6), side * 5.0, Math.max(2.0, zBase - 1), fx, fy, rx, ry, 0.0);
            } else {
              const amp = isRunning ? 8.5 : 6.5;
              const stride = isMoving ? Math.sin(this.walkPhase + sidePh + phShift) * amp : 0.0;
              const stepZ = isMoving ? Math.max(0.0, Math.cos(this.walkPhase + sidePh + phShift)) * (isRunning ? 5.0 : 3.5) : 0.0;
              [footX, footY] = this._proj(legFwd + stride, side * 6.0, stepZ, fx, fy, rx, ry, 0.0);
            }
            ctx.strokeStyle = outCol; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(footX, footY); ctx.stroke();
            ctx.strokeStyle = fillCol; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(footX, footY); ctx.stroke();
            this._oval(ctx, footX, footY, 3.0, 2.2, fillCol, outCol, 1);
          }
        }
      }

      const eatDip = (isEating ? (Math.sin(this.eatPhase) * 0.5 + 0.5) * 14.0 : 0.0) + fightDip;
      const eatFwd = (isEating ? (Math.sin(this.eatPhase) * 0.5 + 0.5) * 6.5 : 0.0) + fightLunge;

      const rearPt = this._proj(-8 + tugLean, 0, zBase + 12, fx, fy, rx, ry, wiggle);
      const midPt = this._proj(tugLean, 0, zBase + 12.5, fx, fy, rx, ry, wiggle * 0.85);
      const chestPt = this._proj(8 + tugLean * 0.7, 0, zBase + 14, fx, fy, rx, ry, wiggle * 0.65);
      const neckPt = this._proj(10 + tugLean * 0.4 + eatFwd * 0.4, 0, zBase + 16 - eatDip * 0.3, fx, fy, rx, ry, wiggle * 0.45);

      const headFwd = (isPulling ? 16.5 : isRunning ? 14.5 : 13.0) + eatFwd;
      const headZ = (isPulling ? zBase + 26 : zBase + 29.0) - eatDip - this.petSquish * 2.5;
      const headSway = isGrabbed ? wiggle * 0.25 : 0.0;
      const headPt = this._proj(headFwd, 0, headZ, fx, fy, rx, ry, headSway);

      const sqW = 1.0 + this.petSquish * 0.14;
      const sqH = 1.0 - this.petSquish * 0.10;

      for (const [col, dr] of [[outCol, 1.4], [fillCol, 0.0]]) {
        this._oval(ctx, rearPt[0], rearPt[1], (11.5 + dr) * sqW, (9.5 + dr) * sqH, col);
        this._oval(ctx, midPt[0], midPt[1], (12.5 + dr) * sqW, (10.0 + dr) * sqH, col);
        this._oval(ctx, chestPt[0], chestPt[1], (10.5 + dr) * sqW, (9.0 + dr) * sqH, col);
        ctx.strokeStyle = col;
        ctx.lineWidth = dr > 0 ? 15 : 12;
        ctx.beginPath(); ctx.moveTo(neckPt[0], neckPt[1]); ctx.lineTo(headPt[0], headPt[1]); ctx.stroke();
        this._oval(ctx, headPt[0], headPt[1], (10.2 + dr) * sqW, (8.8 + dr) * sqH, col);
      }

      const earTilt = (tier === "angry" || isFighting) ? -2.2 : 0.0;
      for (const side of [-1, 1]) {
        const eb1 = this._proj(headFwd - 1.0, side * 3.5, headZ + 6.5, fx, fy, rx, ry, headSway);
        const eb2 = this._proj(headFwd + 1.5, side * 8.5, headZ + 4.5, fx, fy, rx, ry, headSway);
        const et = this._proj(headFwd - 0.5, side * (8.8 - earTilt), headZ + 15.0 + earTilt, fx, fy, rx, ry, headSway);
        ctx.fillStyle = fillCol; ctx.strokeStyle = outCol; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(eb1[0], eb1[1]); ctx.lineTo(eb2[0], eb2[1]); ctx.lineTo(et[0], et[1]); ctx.closePath();
        ctx.fill(); ctx.stroke();

        const ie1 = this._proj(headFwd - 0.5, side * 4.3, headZ + 7.2, fx, fy, rx, ry, headSway);
        const ie2 = this._proj(headFwd + 1.0, side * 7.6, headZ + 5.6, fx, fy, rx, ry, headSway);
        const iet = this._proj(headFwd - 0.2, side * (8.0 - earTilt * 0.8), headZ + 12.6 + earTilt * 0.8, fx, fy, rx, ry, headSway);
        ctx.fillStyle = this.coat.ear;
        ctx.beginPath(); ctx.moveTo(ie1[0], ie1[1]); ctx.lineTo(ie2[0], ie2[1]); ctx.lineTo(iet[0], iet[1]); ctx.closePath();
        ctx.fill();
      }

      if (fy >= -0.35) {
        const nose = this._proj(headFwd + 8.5, 0, headZ - 0.5, fx, fy, rx, ry, headSway);
        this._oval(ctx, nose[0], nose[1], 2.2, 1.6, "#f472b6", "#be185d", 0.8);

        if (this.mouthOpen > 0.7) {
          this._oval(ctx, nose[0], nose[1] + 2.8, 2.5, 2.0 + this.mouthOpen * 0.4, "#fb7185", "#9f1239", 1);
        } else {
          const ml = this._proj(headFwd + 8.2, -2.5, headZ - 2.6, fx, fy, rx, ry, headSway);
          const mr = this._proj(headFwd + 8.2, 2.5, headZ - 2.6, fx, fy, rx, ry, headSway);
          ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.moveTo(ml[0], ml[1]); ctx.lineTo(nose[0], nose[1] + 2.2); ctx.lineTo(mr[0], mr[1]); ctx.stroke();
        }

        for (const side of [-1, 1]) {
          if (2.0 * fy + side * 5.0 * ry > -1.0) {
            for (const dz of [1.0, -0.3, -1.6]) {
              const w1 = this._proj(headFwd + 6.5, side * 5.5, headZ - 0.8 + dz * 0.6, fx, fy, rx, ry, headSway);
              const w2 = this._proj(headFwd + 5.5, side * 14.5, headZ - 0.6 + dz * 1.4, fx, fy, rx, ry, headSway);
              ctx.strokeStyle = "#64748b"; ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(w1[0], w1[1]); ctx.lineTo(w2[0], w2[1]); ctx.stroke();
            }
          }
        }

        const showHappyEyes = isEating || (!isFighting && (tier === "happy" || (this.happyTimer > 0 && !this.isAnnoyed)));
        for (const side of [-1, 1]) {
          if (2.5 * fy + side * 4.8 * ry > -0.6) {
            const [ex, ey] = this._proj(headFwd + 5.8, side * 4.4, headZ + 2.0, fx, fy, rx, ry, headSway);
            if (showHappyEyes) {
              ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2;
              ctx.beginPath(); ctx.arc(ex, ey + 0.5, 2.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
              const [cxb, cyb] = this._proj(headFwd + 4.5, side * 6.2, headZ - 0.6, fx, fy, rx, ry, headSway);
              this._oval(ctx, cxb, cyb, 2.4, 1.5, "#f9a8d4");
            } else if (tier === "angry" || isFighting) {
              this._oval(ctx, ex, ey, 2.2, 2.2, "#facc15", "#0f172a", 1);
              ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.moveTo(ex, ey - 1.8); ctx.lineTo(ex, ey + 1.8); ctx.stroke();
              const [bx1, by1] = this._proj(headFwd + 3.4, side * 6.6, headZ + 5.4, fx, fy, rx, ry, headSway);
              const [bx2, by2] = this._proj(headFwd + 7.5, side * 2.5, headZ + 3.2, fx, fy, rx, ry, headSway);
              ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2.2;
              ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.stroke();
            } else if (tier === "grumpy" && !isChasing) {
              this._oval(ctx, ex, ey + 0.5, 2.1, 1.4, "#0f172a");
              const [bx1, by1] = this._proj(headFwd + 3.8, side * 6.2, headZ + 3.9, fx, fy, rx, ry, headSway);
              const [bx2, by2] = this._proj(headFwd + 7.2, side * 3.2, headZ + 3.2, fx, fy, rx, ry, headSway);
              ctx.strokeStyle = "#c2410c"; ctx.lineWidth = 1.8;
              ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.stroke();
            } else {
              this._oval(ctx, ex, ey, 2.3, 2.3, "#0f172a");
              this._oval(ctx, ex - 0.6, ey - 0.7, 0.8, 0.8, "#ffffff");
            }
          }
        }
      }

      ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      if (this.state === "chase_catnip") { ctx.fillStyle = "#22c55e"; ctx.fillText("🌿!", headPt[0], headPt[1] - 18); }
      else if (this.state === "chase_fish" || this.state === "secure_fish") { ctx.fillStyle = "#38bdf8"; ctx.fillText("🐟!", headPt[0], headPt[1] - 18); }
      else if (this.state === "play_feather") { ctx.fillStyle = "#f59e0b"; ctx.fillText("🪶!", headPt[0], headPt[1] - 18); }

      if ((tier === "angry" || isFighting) && !isEating && !isChasing) {
        const pulse = Math.sin(this.angryPulse) * 1.5;
        const ax = headPt[0] - fx * 8 + 7, ay = headPt[1] - 12 + pulse;
        ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2;
        for (const [dx1, dy1, dx2, dy2] of [[-3, -3, -1, -1], [3, -3, 1, -1], [-3, 3, -1, 1], [3, 3, 1, 1]]) {
          ctx.beginPath(); ctx.moveTo(ax + dx1, ay + dy1); ctx.lineTo(ax + dx2, ay + dy2); ctx.stroke();
        }
      }

      for (const p of this.fxParticles) {
        if (p.kind === "crumb") this._oval(ctx, p.x, p.y, 2.3, 2.3, "#38bdf8");
        else if (p.kind === "catnip") this._oval(ctx, p.x, p.y, 3.0, 1.8, "#4ade80", "#15803d", 0.8);
        else if (p.kind === "fur") this._oval(ctx, p.x, p.y, 3.4, 1.8, this.coat.body, this.coat.outline, 1);
        else if (p.kind === "spark") { ctx.fillStyle = "#f59e0b"; ctx.font = "bold 11px sans-serif"; ctx.fillText("✦", p.x, p.y); }
        else if (p.kind === "dust") this._oval(ctx, p.x, p.y, 5.0, 4.2, "#e2e8f0", "#cbd5e1", 1);
        else if (p.kind === "impact") {
          this._oval(ctx, p.x, p.y, 23, 9, "#fef08a", "#dc2626", 1.5);
          ctx.fillStyle = "#b91c1c"; ctx.font = 'bold 9px "Segoe UI", sans-serif'; ctx.textAlign = "center";
          ctx.fillText(p.label || "POW!", p.x, p.y + 3);
        }
      }

      this._drawNametag(ctx, headPt[0], headPt[1]);
    }

    destroy() {
      this.cancelFight(0.0);
      this.releasePullTask();
      this.dropCarriedFish();
      this.canvas.remove();
    }
  }

  // ===========================================================================
  // SWARM MANAGER
  // ===========================================================================
  class CatSwarmManager {
    constructor(config) {
      this.isAdmin = Boolean(config.isAdmin);
      this.userAge = parseInt(config.age, 10) || 15;
      this.petName = (config.petName || "Mochi").trim().slice(0, 14);
      this.parentContact = config.parentContact || "";
      this.surveyGoal = config.surveyGoal || "Focus on Work / Tasks";
      this.profile = getUserProfile(this.userAge);

      this.sw = window.innerWidth;
      this.sh = window.innerHeight;
      this.mouseX = this.sw * 0.5;
      this.mouseY = this.sh * 0.5;

      this.layer = document.createElement("div");
      Object.assign(this.layer.style, {
        position: "fixed",
        inset: "0",
        pointerEvents: "none",
        zIndex: "2147483640"
      });
      document.body.appendChild(this.layer);

      this.fakeCursor = document.createElement("div");
      this.fakeCursor.textContent = "🐾↖️";
      Object.assign(this.fakeCursor.style, {
        position: "fixed",
        fontSize: "20px",
        zIndex: "2147483647",
        pointerEvents: "none",
        display: "none"
      });
      this.layer.appendChild(this.fakeCursor);

      this.grayscale = new GrayscaleController();
      this.maxItemsOnScreen = clamp(Math.floor((this.sw * this.sh) / 95000), 6, 16);

      this.phaseLevel = 1;
      this.phase = "companion";
      this.autoPhaseTimer = AUTO_PHASE_INTERVAL_SECONDS;
      this.sleepOverlay = null;

      this.notes = [];
      this.photos = [];
      this.mathNotes = [];
      this.fishes = [];
      this.feathers = [];

      this.catnipRollTimer = 180.0;
      this.catnipActiveTimer = 0.0;
      this.catnipOverlay = new CatnipAuraOverlay(this);

      this.jokeDeck = [];
      this.lastJokeIdx = -1;
      this.cats = [];
      this.selectedCat = null;
      this._fightCheckTimer = 65.0;
      this.running = true;

      this._onResize = () => { this.sw = window.innerWidth; this.sh = window.innerHeight; };
      this._onMouseMove = (e) => { this.mouseX = e.clientX; this.mouseY = e.clientY; };
      window.addEventListener("resize", this._onResize);
      window.addEventListener("mousemove", this._onMouseMove);

      this._buildContextMenu();

      const firstName = this._pickCatName(true);
      this.primaryCat = new CatAgent(this, firstName, true, "left", "enter", null);
      this.cats.push(this.primaryCat);
      setTimeout(() => { if (this.running) this.primaryCat.startPeekCompanion(); }, 120);

      this._lastTick = performance.now();
      this._rafId = requestAnimationFrame((t) => this._tick(t));
    }

    get isKidsMode() {
      return this.userAge < 12;
    }

    activeCatCount() {
      return this.cats.filter((c) => c.state !== "leave_screen").length;
    }

    _pickCatName(isPrimary = false) {
      if (isPrimary && this.petName) return this.petName;
      const used = new Set(this.cats.map((c) => c.name.toLowerCase()));
      const avail = DEFAULT_CAT_NAMES.filter((n) => !used.has(n.toLowerCase()));
      if (avail.length > 0) return isPrimary ? avail[0] : randChoice(avail);
      let idx = this.cats.length + 1;
      while (used.has(`kucing ${idx}`)) idx++;
      return `Kucing ${idx}`;
    }

    _buildContextMenu() {
      this.ctxMenu = document.createElement("div");
      Object.assign(this.ctxMenu.style, {
        position: "fixed",
        background: "#1e293b",
        color: "#f8fafc",
        border: "1px solid #475569",
        borderRadius: "8px",
        padding: "6px 0",
        fontSize: "12px",
        fontFamily: '"Segoe UI", sans-serif',
        boxShadow: "0 10px 25px rgba(0,0,0,0.4)",
        zIndex: "2147483647",
        display: "none",
        minWidth: "195px",
        pointerEvents: "auto"
      });
      this.layer.appendChild(this.ctxMenu);

      window.addEventListener("click", () => { this.ctxMenu.style.display = "none"; });
    }

    showContextMenu(x, y, cat) {
      this.selectedCat = cat || this.primaryCat;
      const t = this.selectedCat;
      const moodVal = Math.round(t.mood);
      const sign = moodVal > 0 ? "+" : "";
      const agiPct = Math.round(t.agilityLevel * 100);

      const items = [
        { label: `${t.name} | Mood ${sign}${moodVal} (${t.moodLabel()}) | AGI ${agiPct}%`, disabled: true },
        { sep: true },
        { label: `✏️ Rename '${t.name}'`, fn: () => this.renameSelectedCat() },
        { label: "🐟 Drop Fish Food", fn: () => this.dropFishNow() },
        { label: "🪶 Drop Feather Toy (+Agility)", fn: () => this.dropFeatherNow() }
      ];

      if (this.isAdmin) {
        items.push(
          { sep: true },
          { label: "▶ Next Phase (+1 Cat)", fn: () => this.nextPhase() },
          { label: "◀ Prev Phase (-1 Cat)", fn: () => this.prevPhase() },
          { label: "🌿 Trigger Cursor Catnip (10s)", fn: () => this.activateCursorCatnip() },
          { label: "⚔️ Trigger Cat Fight", fn: () => this.triggerCatFight(true) },
          { label: "🧠 Pull Quiz (A/B)", fn: () => this.triggerPull("math", true) },
          { label: "🌙 Sleep Screen", fn: () => this.startSleepReset() }
        );
      }

      this.ctxMenu.innerHTML = "";
      items.forEach((it) => {
        if (it.sep) {
          const hr = document.createElement("div");
          hr.style.cssText = "height:1px;background:#334155;margin:4px 0;";
          this.ctxMenu.appendChild(hr);
          return;
        }
        const row = document.createElement("div");
        row.textContent = it.label;
        row.style.cssText = `padding:6px 12px;cursor:${it.disabled ? "default" : "pointer"};color:${it.disabled ? "#94a3b8" : "#f8fafc"};font-weight:${it.disabled ? "600" : "400"};`;
        if (!it.disabled) {
          row.addEventListener("mouseenter", () => { row.style.background = "#f97316"; });
          row.addEventListener("mouseleave", () => { row.style.background = "transparent"; });
          row.addEventListener("click", (e) => {
            e.stopPropagation();
            this.ctxMenu.style.display = "none";
            it.fn();
          });
        }
        this.ctxMenu.appendChild(row);
      });

      this.ctxMenu.style.left = `${Math.min(x, this.sw - 210)}px`;
      this.ctxMenu.style.top = `${Math.min(y, this.sh - 260)}px`;
      this.ctxMenu.style.display = "block";
    }

    renameSelectedCat() {
      const target = this.selectedCat && this.cats.includes(this.selectedCat) ? this.selectedCat : this.primaryCat;
      if (!target) return;
      const next = prompt(`Rename '${target.name}' (max 14 chars):`, target.name);
      if (next && next.trim()) {
        target.name = next.trim().slice(0, 14);
        if (target.isPrimary) this.petName = target.name;
        target.draw();
      }
    }

    showFakeCursorAt(x, y) {
      this.fakeCursor.style.display = "block";
      this.fakeCursor.style.left = `${Math.round(x)}px`;
      this.fakeCursor.style.top = `${Math.round(y)}px`;
    }

    hideFakeCursor() {
      this.fakeCursor.style.display = "none";
    }

    isCursorHijacked() {
      return this.cats.some((c) => c.state === "chase_cursor" || c.state === "steal_cursor");
    }

    dropFishNow() {
      if (this.fishes.length >= 3) return;
      const fish = new FishItem(this);
      this.fishes.push(fish);
      this.alertCatsForFish(fish);
    }

    alertCatsForFish(fish) {
      for (const c of this.cats) {
        if (c.state !== "leave_screen" && c.carriedFish !== fish) c.noticeFish(fish);
      }
    }

    alertCatsAboutCarrier(carrier, fish) {
      for (const c of this.cats) {
        if (c === carrier || c.state === "leave_screen") continue;
        if (["grabbed", "thrown", "thrown_out_reenter", "eat_fish", "secure_fish", "chase_catnip"].includes(c.state)) continue;
        if (Math.random() < 0.75) c.noticeFish(fish);
      }
    }

    activateCursorCatnip() {
      this.catnipActiveTimer = 10.0;
      for (const c of this.cats) {
        if (c.state !== "leave_screen") c.enterCatnipFrenzy();
      }
    }

    dropFeatherNow() {
      if (this.feathers.length >= 2) return;
      const feather = new FeatherToyItem(this);
      this.feathers.push(feather);
      this.alertCatsForFeather(feather);
    }

    alertCatsForFeather(feather) {
      for (const c of this.cats) {
        if (c.state !== "leave_screen") c.noticeFeather(feather);
      }
    }

    _setCatCount(targetCount, forceAngry = false) {
      const active = this.cats.filter((c) => c.state !== "leave_screen");
      while (active.length < targetCount) {
        const uniqueName = this._pickCatName(false);
        const initMood = forceAngry ? randInt(-100, -65) : null;
        const cat = new CatAgent(this, uniqueName, false, randChoice(["left", "right", "top", "bottom"]), "enter", initMood);
        if (this.catnipActiveTimer > 0) cat.enterCatnipFrenzy();
        this.cats.push(cat);
        active.push(cat);
      }
      while (active.length > targetCount && active.length > 1) {
        const extra = active.pop();
        if (!extra.isPrimary) extra.startLeaveScreen();
      }
    }

    triggerCatFight(force = false) {
      const active = this.cats.filter((c) => c.state !== "leave_screen");
      if (active.length < 2) return false;

      let candidates;
      if (force) {
        candidates = active.filter((c) => !["grabbed", "thrown", "thrown_out_reenter", "leave_screen", "eat_fish", "fight_chase", "fighting"].includes(c.state));
      } else if (this.phase === "chaos") {
        candidates = active.filter((c) => c.canJoinFight());
      } else {
        candidates = active.filter((c) => c.canJoinFight() && c.isAngry);
      }
      if (candidates.length < 2) return false;

      let bestPair = null, bestDist = Infinity;
      for (let i = 0; i < candidates.length; i++) {
        for (let j = i + 1; j < candidates.length; j++) {
          const c1 = candidates[i], c2 = candidates[j];
          const [x1, y1] = c1.centerWorld();
          const [x2, y2] = c2.centerWorld();
          const dist = Math.hypot(x1 - x2, y1 - y2);
          if (!force && this.phase !== "chaos" && dist > 260.0) continue;
          if (dist < bestDist) { bestDist = dist; bestPair = [c1, c2]; }
        }
      }
      if (!bestPair) return false;

      const [c1, c2] = bestPair;
      if (force) {
        c1.mood = Math.min(c1.mood, -75.0);
        c2.mood = Math.min(c2.mood, -75.0);
      }
      c1.startFightWith(c2);
      c2.startFightWith(c1);
      return true;
    }

    spawnCompanionGreeting(side, yPos) {
      const spec = randChoice(COMPANION_GREETINGS);
      const nx = side === "left" ? 86 : Math.max(40, this.sw - spec.w - 86);
      const ny = clamp(Math.round(yPos - 20), 55, this.sh - spec.h - 70);
      this.notes.push(new NotepadNote(this, nx, ny, -1, spec, (n) => this.onNoteClosed(n), "#38bdf8", "#e0f2fe"));
    }

    setPhaseLevel(level) {
      level = clamp(parseInt(level, 10) || 1, 1, 8);
      this.phaseLevel = level;
      this.autoPhaseTimer = AUTO_PHASE_INTERVAL_SECONDS;

      if (level === 1) {
        this.phase = "companion";
        this.grayscale.setTarget(0.0);
        this.cats.forEach((c) => c.cancelFight(60.0));
        this._setCatCount(1, false);
      } else if (level === 2) {
        this.phase = "nudge";
        this._setCatCount(2, false);
        if (this.profile.grayscaleEnabled) this.grayscale.setTarget(0.30);
        this.triggerPull("survey", true);
      } else if (level === 3) {
        this.phase = "friction";
        this._setCatCount(3, false);
        if (this.profile.grayscaleEnabled) this.grayscale.setTarget(0.60);
        this.triggerPull("math", true);
      } else if (level === 4) {
        this.phase = "intense";
        this._setCatCount(4, false);
        if (this.profile.grayscaleEnabled) this.grayscale.setTarget(0.85);
        this.triggerPull("photo", true);
      } else {
        this.phase = "chaos";
        const targetCnt = this.profile.chaosEnabled ? level : Math.min(level, 4);
        const angryChaos = Boolean(this.profile.chaosEnabled);
        this._setCatCount(targetCnt, angryChaos);
        if (this.profile.grayscaleEnabled) this.grayscale.setTarget(1.0);
        if (angryChaos) {
          this.cats.forEach((c) => {
            if (c.state !== "leave_screen") { c.mood = randInt(-100, -65); c.mouthOpen = 3.5; }
          });
          this._fightCheckTimer = 20.0;
          setTimeout(() => { if (this.running) this.triggerCatFight(false); }, 450);
        }
        this.triggerPull(null, true);
      }
    }

    nextPhase() { this.setPhaseLevel(this.phaseLevel + 1); }
    prevPhase() { this.setPhaseLevel(this.phaseLevel - 1); }

    resetCalm() {
      this.setPhaseLevel(1);
      this.primaryCat.mood = randInt(0, 100);
      this.closeNonMathItems();
      [...this.mathNotes].forEach((m) => m.forceClose());
      this.mathNotes = [];
    }

    startSleepReset() {
      if (!this.sleepOverlay) this.sleepOverlay = new SleepOverlay(this);
    }

    finishSleepReset() {
      this.sleepOverlay = null;
      this.resetCalm();
    }

    removeExtraCat(cat) {
      if (!cat.isPrimary) {
        this.cats = this.cats.filter((c) => c !== cat);
        cat.destroy();
      }
    }

    triggerPull(kind, force = false) {
      const totalWin = this.notes.length + this.photos.length + this.mathNotes.length;
      if (totalWin >= this.maxItemsOnScreen) return;

      const active = this.cats.filter((c) => c.state !== "leave_screen");
      if (active.length === 0) return;
      const idle = active.filter((c) => !c._isBusy());
      if (idle.length > 0) {
        randChoice(idle).startPullSequence(kind);
        return;
      }
      if (force) {
        const chosen = randChoice(active);
        chosen.cancelFight(40.0);
        chosen.releasePullTask();
        chosen.state = "wander";
        chosen.startPullSequence(kind);
      }
    }

    pickUniqueJoke() {
      const active = new Set(this.notes.map((n) => n.noteIdx));
      this.jokeDeck = this.jokeDeck.filter((i) => !active.has(i));
      if (this.jokeDeck.length === 0) {
        this.jokeDeck = CAT_JOKES.map((_, i) => i).filter((i) => !active.has(i) && i !== this.lastJokeIdx);
        if (this.jokeDeck.length === 0) this.jokeDeck = CAT_JOKES.map((_, i) => i);
      }
      const idx = this.jokeDeck.shift();
      this.lastJokeIdx = idx;
      return [idx, CAT_JOKES[idx]];
    }

    _overlapArea(r1, r2) {
      const ix1 = Math.max(r1[0], r2[0]), iy1 = Math.max(r1[1], r2[1]);
      const ix2 = Math.min(r1[2], r2[2]), iy2 = Math.min(r1[3], r2[3]);
      return (ix2 <= ix1 || iy2 <= iy1) ? 0.0 : (ix2 - ix1) * (iy2 - iy1);
    }

    findScreenSlot(objW, objH) {
      const mx = 34, my = 42;
      const maxX = Math.max(mx + 10, this.sw - objW - mx);
      const maxY = Math.max(my + 10, this.sh - objH - 56);
      const occupied = [
        ...this.notes.map((n) => n.getRect(16)),
        ...this.photos.map((p) => p.getRect(16)),
        ...this.mathNotes.map((m) => m.getRect(16))
      ];
      for (const c of this.cats) {
        if (c.reservedRect) {
          const [rx1, ry1, rx2, ry2] = c.reservedRect;
          occupied.push([rx1 - 16, ry1 - 16, rx2 + 16, ry2 + 16]);
        }
      }

      let best = null, bestScore = Infinity;
      for (let i = 0; i < 100; i++) {
        const cx = randInt(mx, maxX), cy = randInt(my, maxY);
        const cand = [cx, cy, cx + objW, cy + objH];
        if (occupied.reduce((acc, occ) => acc + this._overlapArea(cand, occ), 0) > 0) continue;

        const corridors = {
          left: [0, cy, cx + objW, cy + objH],
          right: [cx, cy, this.sw, cy + objH],
          top: [cx, 0, cx + objW, cy + objH],
          bottom: [cx, cy, cx + objW, this.sh]
        };
        const dists = { left: cx, right: this.sw - (cx + objW), top: cy, bottom: this.sh - (cy + objH) };
        for (const [side, corr] of Object.entries(corridors)) {
          const score = occupied.reduce((acc, occ) => acc + this._overlapArea(corr, occ), 0) * 100.0 + dists[side] * 0.25;
          if (score < bestScore) { bestScore = score; best = [cx, cy, side]; }
        }
        if (best && bestScore < 120) break;
      }
      if (best) return best;
      const cx = randInt(mx, maxX), cy = randInt(my, maxY);
      return [cx, cy, cx < this.sw * 0.5 ? "left" : "right"];
    }

    onNoteClosed(note) {
      this.notes = this.notes.filter((n) => n !== note);
      this.cats.forEach((c) => { if (c.activeItem === note) { c.releasePullTask(); c.state = "wander"; } });
    }

    onPhotoClosed(photo) {
      this.photos = this.photos.filter((p) => p !== photo);
      this.cats.forEach((c) => { if (c.activeItem === photo) { c.releasePullTask(); c.state = "wander"; } });
    }

    onMathClosed(mNote) {
      this.mathNotes = this.mathNotes.filter((m) => m !== mNote);
      this.cats.forEach((c) => { if (c.activeItem === mNote) { c.releasePullTask(); c.state = "wander"; } });
    }

    onMathWrong(ownerCat) {
      const targets = ownerCat && this.cats.includes(ownerCat) ? [ownerCat] : this.cats;
      targets.forEach((c) => {
        c.changeMood(-40.0);
        c.mouthOpen = 4.0;
        if (c.state === "sit") c.state = "wander";
      });
    }

    closeNonMathItems() {
      this.cats.forEach((c) => {
        if (c.pullKind !== "math") {
          c.releasePullTask();
          if (["go_to_edge", "grab_offscreen", "drag_in"].includes(c.state)) c.state = "wander";
        }
      });
      [...this.notes].forEach((n) => n.close());
      this.notes = [];
      [...this.photos].forEach((p) => p.close());
      this.photos = [];
    }

    quitAll() {
      this.running = false;
      cancelAnimationFrame(this._rafId);
      window.removeEventListener("resize", this._onResize);
      window.removeEventListener("mousemove", this._onMouseMove);
      this.grayscale.cleanup();
      if (this.sleepOverlay) this.sleepOverlay.destroy();
      if (this.catnipOverlay) this.catnipOverlay.destroy();
      this.closeNonMathItems();
      [...this.mathNotes].forEach((m) => m.forceClose());
      [...this.fishes].forEach((f) => f.destroy());
      [...this.feathers].forEach((ft) => ft.destroy());
      [...this.cats].forEach((c) => c.destroy());
      this.layer.remove();
    }

    _tick(now) {
      if (!this.running) return;
      const dt = clamp((now - this._lastTick) / 1000, 0.004, 0.05);
      this._lastTick = now;
      const step = dt / 0.040;

      this.grayscale.update(dt);
      if (this.sleepOverlay) {
        this.sleepOverlay.update();
      } else if (this.phaseLevel < MAX_AUTO_PHASE_LEVEL) {
        this.autoPhaseTimer -= dt;
        if (this.autoPhaseTimer <= 0.0) {
          this.nextPhase();
        }
      }

      if (this.catnipActiveTimer > 0.0) {
        this.catnipActiveTimer = Math.max(0.0, this.catnipActiveTimer - dt);
        this.catnipOverlay.updateAndDraw(step, this.catnipActiveTimer);
      } else {
        this.catnipOverlay.updateAndDraw(step, 0.0);
        this.catnipRollTimer -= dt;
        if (this.catnipRollTimer <= 0.0) {
          this.catnipRollTimer = 180.0;
          if (Math.random() < 0.15) this.activateCursorCatnip();
        }
      }

      this._fightCheckTimer -= step;
      if (this._fightCheckTimer <= 0.0) {
        if (this.phase === "chaos" && this.profile.chaosEnabled) {
          this._fightCheckTimer = randUniform(35.0, 75.0);
          if (Math.random() < 0.72) this.triggerCatFight(false);
        } else {
          this._fightCheckTimer = randUniform(95.0, 165.0);
          if (!this.isKidsMode && Math.random() < 0.35) this.triggerCatFight(false);
        }
      }

      [...this.fishes].forEach((f) => { f.update(step); f.draw(); });
      [...this.feathers].forEach((ft) => { ft.update(step); ft.draw(); });
      [...this.cats].forEach((c) => { c.update(step); c.draw(); });

      this._rafId = requestAnimationFrame((t) => this._tick(t));
    }
  }

  // ===========================================================================
  // EXTENSION MESSAGE BRIDGE, STORAGE SYNC & AUTO-RESUME ACROSS TABS
  // ===========================================================================
  let manager = null;

  const STORAGE_KEY = "pawCatState";
  const OVERRIDE_KEY = "pawCatOverride";

  // Tambahkan domain webmu ke daftar ini jika sudah online.
  const CONTROL_HOSTNAMES = ["localhost", "127.0.0.1"];

  const FALLBACK_CONFIG = {
    isAdmin: false,
    petName: "Mochi",
    age: 15,
    parentContact: "",
    surveyGoal: "Focus on Work / Tasks"
  };

  function ensureManagerStarted(config) {
    if (manager && manager.running) return;
    manager = new CatSwarmManager({ ...FALLBACK_CONFIG, ...(config || {}) });
  }

  function stopManager() {
    if (manager) {
      manager.quitAll();
      manager = null;
    }
  }

  function applyState(state) {
    if (state && state.enabled) ensureManagerStarted(state.config);
    else stopManager();
  }

  function syncState(state, override) {
    if (override === "on") ensureManagerStarted(state && state.config);
    else if (override === "off") stopManager();
    else applyState(state);
  }

  function readAndSync() {
    chrome.storage.local.get([STORAGE_KEY, OVERRIDE_KEY], (res) => {
      syncState(res[STORAGE_KEY], res[OVERRIDE_KEY]);
    });
  }

  // Satu-satunya sumber status: chrome.storage (ditulis dari halaman web kontrol / popup)
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (!changes[STORAGE_KEY] && !changes[OVERRIDE_KEY]) return;
    readAndSync();
  });

  // Tab baru / refresh: ikuti status terakhir (default MATI)
  readAndSync();

  // =========================================================
  // KONTROL DARI WEB (Halaman3.html)
  // =========================================================
  function isControlPage() {
    return location.protocol === "file:" || CONTROL_HOSTNAMES.includes(location.hostname);
  }

  if (isControlPage()) {
    window.addEventListener("message", (event) => {
      const msg = event.data;
      if (event.source !== window || !msg || msg.source !== "PAWFOCUS_WEB" || msg.type !== "SYNC_PET") return;

      const p = msg.payload || {};
      const catOn = Boolean(p.sessionActive) && String(p.pet || "").toLowerCase() === "kucing";
      const next = {
        enabled: catOn,
        sessionStartTs: catOn ? (Number(p.sessionStartTs) || Date.now()) : 0,
        controlUrl: location.href.split("#")[0],
        config: {
          isAdmin: Boolean(p.isAdmin),
          petName: String(p.petName || FALLBACK_CONFIG.petName),
          age: Number(p.age) || FALLBACK_CONFIG.age,
          surveyGoal: String(p.surveyGoal || FALLBACK_CONFIG.surveyGoal)
        }
      };

      chrome.storage.local.get([STORAGE_KEY, OVERRIDE_KEY], (res) => {
        const prev = res[STORAGE_KEY] || {};
        const shouldClearOverride = catOn && prev.enabled !== true && res[OVERRIDE_KEY] != null;
        if (JSON.stringify(prev) === JSON.stringify(next) && !shouldClearOverride) return;
        const patch = { [STORAGE_KEY]: next };
        if (catOn && prev.enabled !== true) patch[OVERRIDE_KEY] = null;
        chrome.storage.local.set(patch);
      });
    });

    // Minta web mengirim ulang status (kalau web terbuka lebih dulu dari ekstensi)
    window.postMessage({ source: "PAWFOCUS_EXT", type: "EXT_READY" }, "*");
  }
})();
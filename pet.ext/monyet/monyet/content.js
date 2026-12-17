(() => {
  if (window.__MONKEY_SWARM_INITIALIZED__) return;
  window.__MONKEY_SWARM_INITIALIZED__ = true;

  // ===========================================================================
  // KONFIGURASI ASET & KONSTANTA
  // ===========================================================================
  const ANGRY_PHOTOS = ["Monyet1.png", "Monyet3.png", "Monyet8.png"];
  const CHILL_PHOTOS = ["Monyet2.png", "Monyet4.png", "Monyet5.png", "Monyet6.png", "Monyet7.png"];
  const BANANA_FILENAME = "Banana.png";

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
    const total = weights.reduce((acc, w) => acc + Math.max(0, w), 0);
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

  // Muat Banana.png dan hapus background putih solid jika ada (seperti di Python PIL)
  let _bananaProcessedCanvas = null;
  let _bananaLoadStarted = false;

  function loadBananaSprite() {
    if (_bananaLoadStarted) return;
    _bananaLoadStarted = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const isPixelArt = w <= 64 && h <= 64;

        const tmp = document.createElement("canvas");
        tmp.width = w;
        tmp.height = h;
        const tctx = tmp.getContext("2d");
        tctx.imageSmoothingEnabled = !isPixelArt;
        tctx.drawImage(img, 0, 0);

        const imgData = tctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const isOpaqueWhite = (idx) =>
          d[idx + 3] > 220 && d[idx] >= 235 && d[idx + 1] >= 235 && d[idx + 2] >= 235;

        const corners = [
          0,
          (w - 1) * 4,
          (h - 1) * w * 4,
          ((h - 1) * w + (w - 1)) * 4,
        ];

        if (corners.some((c) => isOpaqueWhite(c))) {
          const visited = new Uint8Array(w * h);
          const stack = [
            [0, 0],
            [w - 1, 0],
            [0, h - 1],
            [w - 1, h - 1],
          ];
          while (stack.length > 0) {
            const [cx, cy] = stack.pop();
            const pos = cy * w + cx;
            if (visited[pos]) continue;
            visited[pos] = 1;
            const idx = pos * 4;
            if (!isOpaqueWhite(idx)) continue;
            d[idx + 3] = 0;
            if (cx > 0) stack.push([cx - 1, cy]);
            if (cx < w - 1) stack.push([cx + 1, cy]);
            if (cy > 0) stack.push([cx, cy - 1]);
            if (cy < h - 1) stack.push([cx, cy + 1]);
          }
          tctx.putImageData(imgData, 0, 0);
        }

        // Crop bounding box non-transparan
        let minX = w, minY = h, maxX = -1, maxY = -1;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const a = d[(y * w + x) * 4 + 3];
            if (a >= 80) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        const out = document.createElement("canvas");
        out.width = 38;
        out.height = 38;
        const octx = out.getContext("2d");
        octx.imageSmoothingEnabled = !isPixelArt;

        if (maxX >= minX && maxY >= minY) {
          octx.drawImage(
            tmp,
            minX,
            minY,
            maxX - minX + 1,
            maxY - minY + 1,
            0,
            0,
            38,
            38
          );
        } else {
          octx.drawImage(tmp, 0, 0, 38, 38);
        }
        _bananaProcessedCanvas = out;
      } catch (_) {
        _bananaProcessedCanvas = null;
      }
    };
    img.onerror = () => {
      _bananaProcessedCanvas = null;
    };
    img.src = getAssetUrl(BANANA_FILENAME);
  }

  // ===========================================================================
  // GENERATOR SOAL MATEMATIKA SESUAI UMUR (6 THN - 19+ THN)
  // ===========================================================================
  function getAgeLevelLabel(age) {
    if (age <= 7) return "Grade 1 Elementary";
    if (age <= 9) return "Grade 2-3 Elementary";
    if (age <= 12) return "Grade 4-6 Elementary";
    if (age <= 15) return "Middle School";
    if (age <= 18) return "High School";
    return "University";
  }

  function makeWrongInt(correct, minVal = null, offsets = [-4, -3, -2, -1, 1, 2, 3, 4]) {
    const cands = [];
    for (const off of offsets) {
      const val = correct + off;
      if (val !== correct && (minVal === null || val >= minVal)) {
        cands.push(val);
      }
    }
    return cands.length > 0 ? randChoice(cands) : correct + 1;
  }

  function generateMathQuestion(rawAge) {
    const age = Math.max(6, Math.min(99, parseInt(rawAge, 10) || 15));
    const level = getAgeLevelLabel(age);
    let q = "";
    let ans = 0;
    let wrong = 1;

    if (age <= 7) {
      if (Math.random() < 0.55) {
        const a = randInt(1, 10);
        const b = randInt(1, 9);
        ans = a + b;
        q = `What is:\n${a} + ${b} = ?`;
      } else {
        const a = randInt(6, 16);
        const b = randInt(1, a - 1);
        ans = a - b;
        q = `What is:\n${a} - ${b} = ?`;
      }
      wrong = makeWrongInt(ans, 0, [-3, -2, -1, 1, 2, 3]);
    } else if (age <= 9) {
      const kind = randChoice(["add", "sub", "mul", "div"]);
      if (kind === "add") {
        const a = randInt(14, 65);
        const b = randInt(12, 34);
        ans = a + b;
        q = `Calculate:\n${a} + ${b} = ?`;
        wrong = makeWrongInt(ans, 1, [-10, -2, -1, 1, 2, 10]);
      } else if (kind === "sub") {
        const a = randInt(35, 95);
        const b = randInt(12, a - 5);
        ans = a - b;
        q = `Calculate:\n${a} - ${b} = ?`;
        wrong = makeWrongInt(ans, 1, [-10, -2, -1, 1, 2, 10]);
      } else if (kind === "mul") {
        const a = randInt(2, 9);
        const b = randInt(2, 9);
        ans = a * b;
        q = `Multiply:\n${a} × ${b} = ?`;
        wrong = makeWrongInt(ans, 2, [-a, -2, 2, a]);
      } else {
        const b = randInt(2, 9);
        ans = randInt(2, 9);
        const a = b * ans;
        q = `Divide:\n${a} ÷ ${b} = ?`;
        wrong = makeWrongInt(ans, 1, [-2, -1, 1, 2]);
      }
    } else if (age <= 12) {
      const kind = randChoice(["order", "percent", "area", "square"]);
      if (kind === "order") {
        const a = randInt(4, 15);
        const b = randInt(2, 8);
        const c = randInt(2, 7);
        ans = a + b * c;
        q = `Order of operations:\n${a} + ${b} × ${c} = ?`;
        const alt = (a + b) * c;
        wrong = alt !== ans ? alt : ans + b;
      } else if (kind === "percent") {
        const p = randChoice([10, 20, 25, 50]);
        const base = randInt(2, 12) * 20;
        ans = Math.floor((p * base) / 100);
        q = `Find the percentage:\n${p}% of ${base} = ?`;
        wrong = makeWrongInt(ans, 1, [-10, -5, 5, 10]);
      } else if (kind === "area") {
        const w = randInt(4, 14);
        const h = randInt(3, 12);
        ans = w * h;
        q = `Area of a rectangle\nwith width ${w} & height ${h}?`;
        const perim = 2 * (w + h);
        wrong = perim !== ans ? perim : ans + w;
      } else {
        const n = randInt(6, 15);
        ans = n * n;
        q = `Compute the square:\n${n}² = ?`;
        wrong = makeWrongInt(ans, 10, [-n, -4, 4, n]);
      }
    } else if (age <= 15) {
      const kind = randChoice(["linear", "neg", "sqrt", "pythag"]);
      if (kind === "linear") {
        const a = randInt(2, 7);
        ans = randInt(2, 12);
        const b = randInt(3, 15);
        const c = a * ans + b;
        q = `Solve for x:\n${a}x + ${b} = ${c}`;
        wrong = makeWrongInt(ans, null, [-3, -2, -1, 1, 2, 3]);
      } else if (kind === "neg") {
        const a = randInt(3, 9);
        const b = randInt(2, 6);
        const c = randInt(5, 20);
        ans = -a * b + c;
        q = `Evaluate:\n(-${a}) × ${b} + ${c} = ?`;
        wrong = a * b + c !== ans ? a * b + c : ans + 6;
      } else if (kind === "sqrt") {
        const a = randInt(4, 12);
        const b = randInt(3, 9);
        ans = a + b;
        q = `Evaluate:\n√${a * a} + √${b * b} = ?`;
        wrong = makeWrongInt(ans, 2, [-3, -2, 2, 3]);
      } else {
        const [a, b, h] = randChoice([
          [3, 4, 5],
          [6, 8, 10],
          [5, 12, 13],
          [9, 12, 15],
          [8, 15, 17],
        ]);
        ans = h;
        q = `Right triangle legs\nare ${a} and ${b}.\nHypotenuse = ?`;
        wrong = makeWrongInt(ans, 3, [-2, -1, 1, 2]);
      }
    } else if (age <= 18) {
      const kind = randChoice(["deriv", "log", "trig", "comb"]);
      if (kind === "deriv") {
        const a = randInt(2, 5);
        const b = randInt(1, 7);
        const k = randInt(1, 4);
        ans = 2 * a * k + b;
        q = `If f(x) = ${a}x² + ${b}x,\nfind f'(${k}) = ?`;
        wrong = a * k * k + b * k;
        if (wrong === ans) wrong = ans + a;
      } else if (kind === "log") {
        const [base, exp] = randChoice([
          [2, 3], [2, 4], [2, 5], [2, 6],
          [3, 2], [3, 3], [3, 4],
          [5, 2], [5, 3], [10, 3],
        ]);
        const val = Math.pow(base, exp);
        ans = exp;
        q = `Evaluate logarithm:\nlog_${base}(${val}) = ?`;
        wrong = makeWrongInt(ans, 1, [-2, -1, 1, 2]);
      } else if (kind === "trig") {
        [q, ans, wrong] = randChoice([
          ["Evaluate:\nsin(30°) + cos(60°) = ?", 1, 2],
          ["Evaluate:\n2·sin(30°) + tan(45°) = ?", 2, 3],
          ["Evaluate:\ncos(0°) + sin(90°) = ?", 2, 1],
          ["Evaluate:\n4·cos(60°) + 1 = ?", 3, 5],
          ["Evaluate:\n3·tan(45°) - cos(0°) = ?", 2, 4],
        ]);
      } else {
        const n = randInt(5, 9);
        ans = Math.floor((n * (n - 1)) / 2);
        q = `Combinations:\nC(${n}, 2) = ?`;
        wrong = makeWrongInt(ans, 3, [-n, -3, 3, n]);
      }
    } else {
      const kind = randChoice(["integral", "det", "limit", "dot", "exp_deriv"]);
      if (kind === "integral") {
        if (Math.random() < 0.5) {
          const b = randInt(2, 4);
          ans = Math.pow(b, 3);
          q = `Definite integral:\n∫[0 to ${b}] 3x² dx = ?`;
          wrong = 3 * b * b;
          if (wrong === ans) wrong = ans + b;
        } else {
          const a = randChoice([2, 4, 6]);
          const b = randInt(2, 5);
          ans = Math.floor((a * b * b) / 2);
          q = `Definite integral:\n∫[0 to ${b}] ${a}x dx = ?`;
          wrong = a * b;
          if (wrong === ans) wrong = ans + a;
        }
      } else if (kind === "det") {
        const a = randInt(1, 6);
        const b = randInt(1, 5);
        const c = randInt(1, 5);
        const d = randInt(1, 6);
        ans = a * d - b * c;
        q = `Matrix determinant:\ndet([[${a}, ${b}], [${c}, ${d}]]) = ?`;
        wrong = a * d + b * c !== ans ? a * d + b * c : ans + 2;
      } else if (kind === "limit") {
        const k = randInt(2, 9);
        ans = 2 * k;
        q = `Evaluate limit:\nlim(x→${k}) (x² - ${k * k}) / (x - ${k})`;
        wrong = k * k !== ans ? k * k : ans + 2;
      } else if (kind === "dot") {
        const v1 = [randInt(1, 4), randInt(-2, 4), randInt(1, 3)];
        const v2 = [randInt(1, 4), randInt(1, 4), randInt(-2, 3)];
        ans = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
        q = `Vector dot product:\n(${v1.join(", ")}) · (${v2.join(", ")}) = ?`;
        wrong = makeWrongInt(ans, null, [-4, -2, 2, 4]);
      } else {
        const a = randInt(2, 6);
        const k = randInt(2, 5);
        ans = a * k;
        q = `Find derivative at x = 0:\nd/dx [ ${a}·e^(${k}x) ] = ?`;
        wrong = a + k !== ans ? a + k : ans + 2;
      }
    }

    const ansStr = String(ans);
    let wrongStr = String(wrong);
    if (wrongStr === ansStr) wrongStr = String(ans + 1);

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

    return {
      level,
      age,
      question: q,
      A: optA,
      B: optB,
      correct: correctKey,
    };
  }

  // ===========================================================================
  // 16 ENGLISH NOTEPAD JOKES BERTEMA MONYET & CODING
  // ===========================================================================
  const ENGLISH_JOKES = [
    {
      title: "Monkey Joke - Notepad",
      w: 184,
      h: 305,
      text: "WHAT DO MONKEYS\nDO FOR A LIVING?\n--------------\n\nThey work\nin a\nbanana-split\nshift!\n\n...\n\nOkay, back\nto work now.\n\nOoh ooh aah!",
    },
    {
      title: "Coder Prayer - Notepad",
      w: 186,
      h: 318,
      text: "PROGRAMMER\nPRAYER\n--------------\n\nDear compiler,\nif my code\ncrashes again,\n\nplease tell me\nthe real line\nnumber...\n\ndon't say\n'Syntax Error'\non line 999\nwhen I only\nwrote 12 lines.",
    },
    {
      title: "Jungle Riddle - Notepad",
      w: 180,
      h: 295,
      text: "WHY DON'T\nMONKEYS PLAY\nCARDS?\n--------------\n\n\n\n\n\n\nToo many\ncheetahs in\nthe jungle!\n\n(Take a deep\nbreath and\nkeep coding!)",
    },
    {
      title: "Task Status - Notepad",
      w: 188,
      h: 310,
      text: "DAILY PROGRESS\n--------------\n\nMotivation:\n100%\n\nOpen Laptop:\n100%\n\nOpen VS Code:\n100%\n\nWatch monkey\nvideos for\n2 hours:\n1000%",
    },
    {
      title: "Banana Key - Notepad",
      w: 425,
      h: 116,
      text: "What kind of key opens a banana? A mon-key! (Now please drop one on my desktop.)",
    },
    {
      title: "WiFi Tragedy - Notepad",
      w: 415,
      h: 120,
      text: "My relationship with my neighbor's WiFi is tragic: so close, yet we can never connect.",
    },
    {
      title: "Fridge Logic - Notepad",
      w: 430,
      h: 118,
      text: "Opening the fridge 5 times in 10 minutes isn't hunger—it's checking if new bananas spawned.",
    },
    {
      title: "Deadline Energy - Notepad",
      w: 410,
      h: 122,
      text: "Procrastination isn't laziness; it's a live stress test to see how fast your brain overclocks.",
    },
    {
      title: "Coffee Logic - Notepad",
      w: 245,
      h: 165,
      text: "COFFEE PARADOX\n-----------------\nDrinks coffee to stay\nawake. Heart starts\nracing at 200 BPM,\nbut eyes stay closed.",
    },
    {
      title: "Math Book - Notepad",
      w: 255,
      h: 160,
      text: "WHY WAS THE MATH BOOK\nALWAYS SO SAD?\n-----------------------\nBecause it had way too\nmany problems to solve.",
    },
    {
      title: "Monkey Hacker - Notepad",
      w: 230,
      h: 150,
      text: "What do you call a monkey\nthat steals your mouse?\n\nA certified\nchimp-hacker!",
    },
    {
      title: "Wallet Check - Notepad",
      w: 265,
      h: 170,
      text: "SMALL BUT HEAVY\n-------------------\nMy wallet at the end\nof the month: nothing\ninside except old\nreceipts and coupons.",
    },
    {
      title: "Bed Gravity - Notepad",
      w: 240,
      h: 155,
      text: "The strongest gravity\non Earth isn't at the\npoles—it's your bed at\n6:00 AM on a Monday.",
    },
    {
      title: "Laptop Fan - Notepad",
      w: 275,
      h: 168,
      text: "JET ENGINE MODE\n---------------------\nOpens 2 browser tabs.\nLaptop fan immediately\nprepares for takeoff.",
    },
    {
      title: "Desktop Monkey - Notepad",
      w: 225,
      h: 145,
      text: "Why did the monkey swing\nacross your desktop?\n\nTo drag another note\nonto your screen!",
    },
    {
      title: "Battery Math - Notepad",
      w: 260,
      h: 162,
      text: "PHONE BATTERY LOGIC\n-----------------\n1% lasts 45 minutes.\n100% down to 20%:\nvanishes in 3 blinks.",
    },
  ];

  // ===========================================================================
  // PROFIL KEPRIBADIAN MONYET
  // ===========================================================================
  const KEPRIBADIAN_MONYET = {
    "Chill Monkey": {
      speed: 0.90,
      weights: { sit: 0.42, run: 0.14, hop: 0.22, leap: 0.22 },
      pull_styles: ["walk", "walk", "leap"],
      base_prank: 0.07,
    },
    "Hyper Chimp": {
      speed: 1.18,
      weights: { sit: 0.10, run: 0.44, hop: 0.30, leap: 0.16 },
      pull_styles: ["run", "hop", "walk"],
      base_prank: 0.12,
    },
    "Acrobat Monkey": {
      speed: 1.06,
      weights: { sit: 0.14, run: 0.16, hop: 0.22, leap: 0.48 },
      pull_styles: ["leap", "leap", "hop"],
      base_prank: 0.09,
    },
    "Cheeky Monkey": {
      speed: 1.10,
      weights: { sit: 0.15, run: 0.35, hop: 0.25, leap: 0.25 },
      pull_styles: ["leap", "run", "hop"],
      base_prank: 0.18,
    },
  };

  // ===========================================================================
  // CONTAINER OVERLAY & HELPER DRAG WINDOW
  // ===========================================================================
  const rootOverlay = document.createElement("div");
  rootOverlay.id = "monyet-swarm-overlay";
  Object.assign(rootOverlay.style, {
    position: "fixed",
    inset: "0",
    pointerEvents: "none",
    zIndex: "2147483645",
    overflow: "visible",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  });

  // Kursor palsu saat monyet membajak kursor di browser
  const cursorStyleTag = document.createElement("style");
  cursorStyleTag.textContent = `
    html.monyet-cursor-hijacked, html.monyet-cursor-hijacked * {
      cursor: none !important;
      user-select: none !important;
    }
    #monyet-swarm-overlay * {
      box-sizing: border-box;
    }
  `;
  document.head.appendChild(cursorStyleTag);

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
      el.style.zIndex = String(Date.now() % 100000 + 100);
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
  // 1. NOTEPAD NOTE (ENGLISH JOKES)
  // ===========================================================================
  class NotepadNote {
    constructor(parent, x, y, noteIdx, spec, onClose) {
      this.noteIdx = noteIdx;
      this.w = Math.round(spec.w);
      this.h = Math.round(spec.h);
      this.x = Number(x);
      this.y = Number(y);
      this.title = spec.title;
      this.text = spec.text;
      this.onClose = onClose;

      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        width: `${this.w}px`,
        height: `${this.h}px`,
        background: "#ffffff",
        border: "1px solid #64748b",
        boxShadow: "0 8px 20px rgba(15,23,42,0.22)",
        pointerEvents: "auto",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        userSelect: "none",
      });

      const header = document.createElement("div");
      Object.assign(header.style, {
        height: "28px",
        background: "#fef3c7",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 8px",
        cursor: "move",
        flexShrink: "0",
      });

      const titleWrap = document.createElement("div");
      Object.assign(titleWrap.style, {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        overflow: "hidden",
      });

      const icon = document.createElement("span");
      Object.assign(icon.style, {
        width: "12px",
        height: "14px",
        background: "#f59e0b",
        border: "1px solid #b45309",
        display: "inline-block",
        flexShrink: "0",
      });

      const titleSpan = document.createElement("span");
      titleSpan.textContent = this.title;
      Object.assign(titleSpan.style, {
        fontSize: "12px",
        color: "#0f172a",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      });

      titleWrap.append(icon, titleSpan);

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

      header.append(titleWrap, closeBtn);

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
      body.textContent = this.text;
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

      this.el.append(header, menuBar, body);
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
  // 2. MATH NOTEPAD TERKUNCI (TANPA TOMBOL X, HANYA BISA DIJAWAB A / B)
  // ===========================================================================
  class MathNotepad {
    constructor(parent, x, y, age, ownerMonkey, onClose, onWrong) {
      this.w = 278;
      this.h = 205;
      this.x = Number(x);
      this.y = Number(y);
      this.age = age;
      this.ownerMonkey = ownerMonkey;
      this.onClose = onClose;
      this.onWrong = onWrong;
      this.lockedInput = false;
      this.feedbackText = "";
      this.feedbackColor = "#64748b";
      this.qData = generateMathQuestion(this.age);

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

      const header = document.createElement("div");
      Object.assign(header.style, {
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
      Object.assign(this.titleEl.style, {
        fontSize: "12px",
        fontWeight: "bold",
        color: "#1e1b4b",
      });

      const lockBtn = document.createElement("span");
      lockBtn.textContent = "🔒";
      lockBtn.setAttribute("data-no-drag", "1");
      lockBtn.style.cursor = "pointer";
      lockBtn.addEventListener("click", () => this._onBlockedClose());

      header.append(this.titleEl, lockBtn);

      this.levelEl = document.createElement("div");
      Object.assign(this.levelEl.style, {
        height: "22px",
        lineHeight: "22px",
        padding: "0 10px",
        fontSize: "11px",
        color: "#4f46e5",
        borderBottom: "1px solid #e2e8f0",
        flexShrink: "0",
      });

      this.questionEl = document.createElement("div");
      Object.assign(this.questionEl.style, {
        flex: "1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "6px 12px",
        fontFamily: "Consolas, 'Courier New', monospace",
        fontSize: "14px",
        fontWeight: "bold",
        color: "#0f172a",
        whiteSpace: "pre-wrap",
      });

      const btnRow = document.createElement("div");
      Object.assign(btnRow.style, {
        display: "flex",
        gap: "12px",
        padding: "0 16px 6px 16px",
        height: "46px",
      });

      this.btnA = this._createChoiceBtn("A");
      this.btnB = this._createChoiceBtn("B");
      btnRow.append(this.btnA, this.btnB);

      this.footerEl = document.createElement("div");
      Object.assign(this.footerEl.style, {
        height: "22px",
        lineHeight: "20px",
        textAlign: "center",
        fontSize: "11px",
        fontWeight: "bold",
      });

      this.el.append(header, this.levelEl, this.questionEl, btnRow, this.footerEl);
      this.el.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        this._onBlockedClose();
      });

      parent.appendChild(this.el);

      this._cleanupDrag = enableDraggableWindow(
        this.el,
        header,
        () => ({ x: this.x, y: this.y }),
        (nx, ny) => this.setPos(nx, ny)
      );

      this._render();
      this.setPos(this.x, this.y);
    }

    _createChoiceBtn(key) {
      const btn = document.createElement("button");
      btn.type = "button";
      Object.assign(btn.style, {
        flex: "1",
        height: "38px",
        border: "2px solid #94a3b8",
        background: "#f1f5f9",
        color: "#0f172a",
        fontSize: "13px",
        fontWeight: "bold",
        cursor: "pointer",
        transition: "all 0.12s ease",
      });
      btn.addEventListener("mouseenter", () => {
        if (!this.lockedInput) {
          btn.style.background = "#4f46e5";
          btn.style.color = "#ffffff";
          btn.style.borderColor = "#4338ca";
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

    _onBlockedClose() {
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
        if (this.ownerMonkey) {
          this.ownerMonkey.addAnger(-10.0);
        }
        setTimeout(() => this.forceClose(), 420);
      } else {
        this.feedbackText = "❌ Wrong! Monkey is angry!";
        this.feedbackColor = "#dc2626";
        this.el.style.borderColor = "#dc2626";
        this._render();
        if (this.onWrong) {
          this.onWrong(this.ownerMonkey);
        }
        setTimeout(() => {
          this.qData = generateMathQuestion(this.age);
          this.lockedInput = false;
          this.feedbackText = "Try this one! (A or B)";
          this.feedbackColor = "#dc2626";
          this.el.style.borderColor = "#4f46e5";
          this._render();
        }, 850);
      }
    }

    _render() {
      this.titleEl.textContent = `Math Quiz - Notepad (Age ${this.qData.age})`;
      this.levelEl.textContent = `Level: ${this.qData.level}  |  Answer A or B only`;
      this.questionEl.textContent = this.qData.question;
      this.btnA.textContent = `A.  ${this.qData.A}`;
      this.btnB.textContent = `B.  ${this.qData.B}`;
      this.footerEl.textContent = this.feedbackText || "Wrong answer = Angry Monkey!";
      this.footerEl.style.color = this.feedbackColor;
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

  // ===========================================================================
  // 3. PHOTO CARD (KHUSUS MONYET1 - MONYET8 SESUAI MOOD)
  // ===========================================================================
  class PhotoCard {
    constructor(parent, x, y, filename, isAngryPhoto, cardW, cardH, onClose) {
      this.filename = filename;
      this.isAngryPhoto = isAngryPhoto;
      this.w = Math.round(cardW);
      this.h = Math.round(cardH);
      this.x = Number(x);
      this.y = Number(y);
      this.onClose = onClose;

      const borderCol = isAngryPhoto ? "#ef4444" : "#f59e0b";
      const headerBg = isAngryPhoto ? "#fee2e2" : "#fef3c7";
      const titleFg = isAngryPhoto ? "#991b1b" : "#92400e";
      const titleText = isAngryPhoto ? `💢 Angry Snap - ${filename}` : `🐒 Chill Snap - ${filename}`;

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
        content.innerHTML = `<div style="color:#dc2626;font-size:12px;font-weight:bold;text-align:center;">File not found:<br>img/${filename}</div>`;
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
  // 4. BANANA ITEM (PISANG JATUH, BISA DIPEGANG, DILEMPAR, & DIMAKAN MONYET)
  // ===========================================================================
  class BananaItem {
    constructor(manager) {
      this.mgr = manager;
      this.sw = manager.sw;
      this.sh = manager.sh;
      this.w = 64;
      this.h = 64;
      this.cx = 32.0;
      this.cy = 32.0;

      this.x = randInt(90, Math.max(160, this.sw - 150));
      this.y = -56.0;
      this.landY = randInt(Math.floor(this.sh * 0.48), Math.max(Math.floor(this.sh * 0.55), this.sh - 125));

      this.vx = 0.0;
      this.vy = 2.6;
      this.fallPhase = randUniform(0, 6.28);
      this.spinAngle = 0.0;
      this.glowPhase = 0.0;
      this.scale = 1.0;

      this.state = "falling";
      this.spottedByMonkey = false;
      this.unnoticedTimer = 155;
      this.wasPlayerHandled = false;
      this.eaterMonkey = null;
      this.alive = true;
      this.dragHistory = [];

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
        if (e.button !== 0 || !this.alive || this.state === "being_eaten") return;
        this.state = "held";
        this.wasPlayerHandled = true;
        this.spottedByMonkey = true;
        this.vx = 0.0;
        this.vy = 0.0;
        this.canvas.style.cursor = "grabbing";
        const now = performance.now() / 1000;
        this.dragHistory = [[e.clientX, e.clientY, now]];
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this._moveEl();
        this.canvas.style.zIndex = "500";
        this.mgr.alertMonkeysForBanana(this);
        e.preventDefault();
      };

      this._onMouseMove = (e) => {
        if (!this.alive || this.state !== "held") return;
        const now = performance.now() / 1000;
        this.dragHistory.push([e.clientX, e.clientY, now]);
        if (this.dragHistory.length > 6) this.dragHistory.shift();
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this.spinAngle += 0.12;
        this._moveEl();
      };

      this._onMouseUp = () => {
        if (!this.alive || this.state !== "held") return;
        this.canvas.style.cursor = "grab";
        let vx = 0.0;
        let vy = 0.0;
        if (this.dragHistory.length >= 2) {
          const [x0, y0, t0] = this.dragHistory[0];
          const [x1, y1, t1] = this.dragHistory[this.dragHistory.length - 1];
          const dt = Math.max(0.016, t1 - t0);
          vx = ((x1 - x0) / dt) * 0.042;
          vy = ((y1 - y0) / dt) * 0.042;
        }
        const speed = Math.hypot(vx, vy);
        const maxV = 32.0;
        if (speed > maxV) {
          const sc = maxV / speed;
          vx *= sc;
          vy *= sc;
        }
        this.vx = vx;
        this.vy = vy;
        this.landY = Math.max(120, Math.min(this.sh - 95, this.y + (speed < 4 ? 90 : 140)));
        this.state = "thrown";
        this.spottedByMonkey = true;
        this.mgr.alertMonkeysForBanana(this);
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

    update() {
      if (!this.alive) return;
      this.sw = this.mgr.sw;
      this.sh = this.mgr.sh;
      this.glowPhase += 0.20;

      if (this.state === "falling") {
        this.fallPhase += 0.14;
        this.x += Math.sin(this.fallPhase) * 1.4;
        this.y += this.vy;
        this.spinAngle = Math.sin(this.fallPhase) * 0.35;
        if (this.y >= this.landY) {
          this.y = this.landY;
          this.vy = -4.2;
          this.state = "thrown";
          this.vx = randUniform(-1.0, 1.0);
        }
        this._moveEl();
      } else if (this.state === "thrown") {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.96;
        this.vy += 0.68;
        this.spinAngle += this.vx >= 0 ? 0.28 : -0.28;

        if (this.x < 12) {
          this.x = 12;
          this.vx = Math.abs(this.vx) * 0.72;
        } else if (this.x > this.sw - this.w - 12) {
          this.x = this.sw - this.w - 12;
          this.vx = -Math.abs(this.vx) * 0.72;
        }

        if (this.y < 12) {
          this.y = 12;
          this.vy = Math.abs(this.vy) * 0.65;
        }

        const floorY = !this.wasPlayerHandled ? this.landY : this.sh - 92;
        if (this.y >= floorY) {
          this.y = floorY;
          if (Math.abs(this.vy) > 2.4) {
            this.vy = -this.vy * 0.52;
            this.vx *= 0.80;
          } else {
            this.vy = 0.0;
            this.vx *= 0.78;
            if (Math.abs(this.vx) < 0.4) {
              this.vx = 0.0;
              this.state = "ground";
            }
          }
        }
        this._moveEl();
      } else if (this.state === "ground") {
        if (!this.spottedByMonkey) {
          this.unnoticedTimer -= 1;
          if (this.unnoticedTimer <= 0) {
            this.spottedByMonkey = true;
            this.mgr.alertMonkeysForBanana(this);
          }
        }
      } else if (this.state === "being_eaten") {
        this.scale = Math.max(0.0, this.scale - 0.032);
        if (this.scale <= 0.02) {
          this.destroy();
        }
      }
    }

    draw() {
      if (!this.alive) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      const cx = this.cx;
      const cy = this.cy;
      const sc = this.scale;

      if (this.state === "ground" || this.state === "being_eaten") {
        ctx.beginPath();
        ctx.ellipse(cx, cy + 16 * sc, 14 * sc, 4 * sc, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
        ctx.fill();
      }

      const pulse = (Math.sin(this.glowPhase) + 1.0) * 0.5;
      if (this.state === "falling" || this.state === "ground" || this.state === "held") {
        const rGlow = (20 + pulse * 4) * sc;
        ctx.beginPath();
        ctx.arc(cx, cy, rGlow, 0, Math.PI * 2);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      if (_bananaProcessedCanvas) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(this.spinAngle);
        ctx.scale(sc, sc);
        ctx.drawImage(_bananaProcessedCanvas, -19, -19, 38, 38);
        ctx.restore();
      } else {
        const ang = this.spinAngle;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const rot = (px, py) => [
          cx + (px * ca - py * sa) * sc,
          cy + (px * sa + py * ca) * sc,
        ];

        const rawPts = [
          [-12, -10], [-4, -14], [7, -8], [14, 4],
          [11, 13], [4, 14], [4, 4], [-3, -4], [-12, -5],
        ];
        const pts = rawPts.map(([px, py]) => rot(px, py));

        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i][0], pts[i][1]);
        }
        ctx.closePath();
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.strokeStyle = "#a16207";
        ctx.lineWidth = 2;
        ctx.stroke();

        const [tx, ty] = rot(-13, -8);
        ctx.beginPath();
        ctx.arc(tx, ty, 2.5 * sc, 0, Math.PI * 2);
        ctx.fillStyle = "#713f12";
        ctx.fill();
      }

      if ((this.state === "held" || this.state === "thrown") && Math.floor(this.glowPhase * 2) % 2 === 0) {
        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 11px 'Segoe UI', sans-serif";
        ctx.fillText("✦", cx + 14 * sc, cy - 12 * sc);
      }
    }

    destroy() {
      this.alive = false;
      window.removeEventListener("mousemove", this._onMouseMove);
      window.removeEventListener("mouseup", this._onMouseUp);
      const idx = this.mgr.bananas.indexOf(this);
      if (idx !== -1) this.mgr.bananas.splice(idx, 1);
      this.canvas.remove();
    }
  }

  // ===========================================================================
  // 5. MONKEY AGENT (MONYET 360°, SISTEM MARAH, TARIK 33/33/33, KEJAR PISANG)
  // ===========================================================================
  class MonkeyAgent {
    constructor(manager, isPrimary = false, spawnSide = "left") {
      this.mgr = manager;
      this.isPrimary = isPrimary;
      this.sw = manager.sw;
      this.sh = manager.sh;

      this.winW = 136;
      this.winH = 136;
      this.cx = 68.0;
      this.cy = 94.0;

      const personaNames = Object.keys(KEPRIBADIAN_MONYET);
      this.personaName = randChoice(personaNames);
      this.persona = KEPRIBADIAN_MONYET[this.personaName];
      this.speedFactor = this.persona.speed * randUniform(0.95, 1.05);

      if (spawnSide === "left") {
        this.x = -144.0;
        this.y = randUniform(95, Math.max(165, this.sh - 205));
        this.targetX = randUniform(90, Math.max(160, this.sw * 0.34));
        this.targetY = this.y + randUniform(-35, 35);
        this.angle = 0.0;
      } else if (spawnSide === "right") {
        this.x = this.sw + 14;
        this.y = randUniform(95, Math.max(165, this.sh - 205));
        this.targetX = randUniform(Math.min(this.sw * 0.62, this.sw - 230), this.sw - 180);
        this.targetY = this.y + randUniform(-35, 35);
        this.angle = Math.PI;
      } else if (spawnSide === "top") {
        this.x = randUniform(110, Math.max(180, this.sw - 230));
        this.y = -144.0;
        this.targetX = this.x + randUniform(-45, 45);
        this.targetY = randUniform(85, Math.max(150, this.sh * 0.34));
        this.angle = Math.PI * 0.5;
      } else {
        this.x = randUniform(110, Math.max(180, this.sw - 230));
        this.y = this.sh + 14;
        this.targetX = this.x + randUniform(-45, 45);
        this.targetY = randUniform(Math.min(this.sh * 0.58, this.sh - 230), this.sh - 175);
        this.angle = -Math.PI * 0.5;
      }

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
      this.tailPhase = randUniform(0, Math.PI * 2);
      this.pullPhase = 0.0;
      this.wigglePhase = 0.0;
      this.armPhase = 0.0;
      this.armRaise = 0.0;
      this.sitAmount = 0.0;
      this.liftZ = 0.0;
      this.swayX = 0.0;
      this.swayVel = 0.0;
      this.mouthOpen = 0.0;
      this.munchPhase = 0.0;
      this.happyTimer = 0;
      this.heartParticles = [];

      this.state = "enter";
      this.pauseFrames = 0;
      this.activityTimer = 0;
      this.hopProgress = 0.0;
      this.hopVx = 0.0;
      this.hopVy = 0.0;
      this.paused = false;

      this.anger = randUniform(0.0, 15.0);
      this.angryPulse = 0.0;

      this.throwVx = 0.0;
      this.throwVy = 0.0;
      this.throwVz = 0.0;
      this.throwBounces = 0;
      this.dragHistory = [];
      this.lastMouseX = 0;

      this.hijackTimer = 0;
      this.hijackVx = 0.0;
      this.hijackVy = 0.0;
      this.hijackLeap = false;
      this.hijackPauseTimer = 0;
      this.hijackCooldown = randInt(140, 280);

      this.targetBanana = null;
      this.eatTimer = 0;
      this.eatCalmPerFrame = 0.0;

      this.pullKind = "photo";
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
      this.offscreenGrabWait = 0;
      this.nextPullTimer = randInt(360, 720);

      this._onHoverCheck = (e) => {
        if (this.state === "grabbed" || this.paused) return;
        const localX = Math.floor(e.clientX - this.x);
        const localY = Math.floor(e.clientY - this.y);
        if (localX < 0 || localY < 0 || localX >= this.winW || localY >= this.winH) {
          this.canvas.style.pointerEvents = "none";
          return;
        }
        try {
          const alpha = this.ctx.getImageData(localX, localY, 1, 1).data[3];
          this.canvas.style.pointerEvents = alpha > 15 ? "auto" : "none";
          this.canvas.style.cursor = alpha > 15 ? "grab" : "default";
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
        if (this.state === "grabbed" && !this.paused) {
          this.onGrabMove(e);
        }
      };

      this._onMouseUp = (e) => {
        if (this.state === "grabbed") {
          this.onGrabEnd(e);
        }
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
      this.canvas.style.zIndex = String((Date.now() % 100000) + 200);
    }

    get isAnnoyed() {
      return this.anger >= 35.0;
    }

    get isFurious() {
      return this.anger >= 70.0;
    }

    moodLabel() {
      if (this.anger >= 70.0) return "Furious";
      if (this.anger >= 35.0) return "Angry";
      return "Chill";
    }

    addAnger(amount) {
      this.anger = Math.max(0.0, Math.min(100.0, this.anger + amount));
      if (amount > 10) {
        this.mouthOpen = 4.2;
      }
    }

    _pickWaypoint() {
      this.targetX = randUniform(50, Math.max(120, this.sw - this.winW - 50));
      this.targetY = randUniform(60, Math.max(150, this.sh - this.winH - 60));
    }

    _turnToward(targetAngle, maxStep = 0.16) {
      const diff = ((targetAngle - this.angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      if (Math.abs(diff) <= maxStep) {
        this.angle = targetAngle;
      } else {
        this.angle += diff > 0 ? maxStep : -maxStep;
      }
    }

    noticeBanana(banana) {
      if (["grabbed", "thrown", "go_to_edge", "grab_offscreen", "drag_in", "eat_banana"].includes(this.state)) {
        return;
      }
      this.targetBanana = banana;
      this.state = "chase_banana";
      this.mouthOpen = 3.2;
      this._liftEl();
    }

    _pilihAktivitasKarakter() {
      const prankProb = Math.min(0.85, this.persona.base_prank + (this.anger / 100.0) * 0.72);
      if (this.hijackCooldown <= 0 && !this.mgr.isCursorHijacked() && Math.random() < prankProb) {
        this.startCursorChase();
        return;
      }

      const weights = { ...this.persona.weights };
      if (this.isFurious) {
        weights.sit = 0.02;
        weights.run += 0.35;
        weights.leap += 0.20;
      } else if (this.isAnnoyed) {
        weights.sit *= 0.35;
        weights.run += 0.18;
      } else {
        weights.sit += 0.18;
      }

      const opsi = Object.keys(weights);
      const bobot = Object.values(weights);
      const pilihan = weightedChoice(opsi, bobot);

      if (pilihan === "sit") this.startSit();
      else if (pilihan === "run") this.startRun();
      else if (pilihan === "hop") this.startHop();
      else if (pilihan === "leap") this.startLeap();
    }

    startSit() {
      if (["grabbed", "thrown", "go_to_edge", "grab_offscreen", "drag_in", "steal_cursor", "eat_banana"].includes(this.state)) {
        return;
      }
      this.state = "sit";
      this.activityTimer = randInt(90, 190);
    }

    startRun() {
      if (["grabbed", "thrown", "go_to_edge", "grab_offscreen", "drag_in", "steal_cursor", "eat_banana"].includes(this.state)) {
        return;
      }
      this.state = "run";
      this._pickWaypoint();
      this.activityTimer = randInt(60, 115);
    }

    startHop() {
      if (["grabbed", "thrown", "go_to_edge", "grab_offscreen", "drag_in", "hop", "steal_cursor", "eat_banana"].includes(this.state)) {
        return;
      }
      this.state = "hop";
      this.hopProgress = 0.0;
      this._pickWaypoint();
      const ang = Math.atan2(this.targetY - this.y, this.targetX - this.x);
      this.angle = ang;
      this.hopVx = Math.cos(ang) * 4.0;
      this.hopVy = Math.sin(ang) * 4.0;
      this.mouthOpen = 2.8;
    }

    startLeap() {
      if (["grabbed", "thrown", "go_to_edge", "grab_offscreen", "drag_in", "steal_cursor", "eat_banana"].includes(this.state)) {
        return;
      }
      this.state = "leap";
      this._pickWaypoint();
      this.activityTimer = randInt(95, 175);
    }

    startCursorChase() {
      if (["grabbed", "thrown", "go_to_edge", "grab_offscreen", "drag_in", "steal_cursor", "eat_banana"].includes(this.state)) {
        return;
      }
      this.state = "chase_cursor";
      this.activityTimer = 180;
      this.hijackLeap = Math.random() < (this.isAnnoyed ? 0.60 : 0.40);
    }

    releasePullTask() {
      this.activeItem = null;
      this.reservedRect = null;
      this.pendingSpec = null;
      this.pendingPhoto = null;
    }

    startPullSequence(kind = null) {
      if (["go_to_edge", "grab_offscreen", "drag_in", "grabbed", "thrown", "steal_cursor", "eat_banana"].includes(this.state)) {
        return;
      }

      if (kind === null) {
        kind = randChoice(["photo", "note", "math"]);
      }

      let dropX, dropY, side;

      if (kind === "photo") {
        const isAngryPic = this.isAnnoyed;
        const filename = this.mgr.ambilFotoSesuaiMood(isAngryPic);
        const [w, h] = this.mgr.getPhotoCardSize(filename);
        const slot = this.mgr.cariSlotLayar(w, h);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "photo";
        this.pendingPhoto = filename;
        this.pendingPhotoAngry = isAngryPic;
        this.pendingIdx = -1;
        this.pendingSpec = { w, h };
      } else if (kind === "math") {
        const w = 278;
        const h = 205;
        const slot = this.mgr.cariSlotLayar(w, h);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "math";
        this.pendingPhoto = null;
        this.pendingIdx = -1;
        this.pendingSpec = { w, h };
      } else {
        const [idx, spec] = this.mgr.ambilJokeUnik();
        const slot = this.mgr.cariSlotLayar(spec.w, spec.h);
        if (!slot) return;
        [dropX, dropY, side] = slot;
        this.pullKind = "note";
        this.pendingPhoto = null;
        this.pendingIdx = idx;
        this.pendingSpec = spec;
      }

      this.dropX = Number(dropX);
      this.dropY = Math.round(dropY);
      this.edgeSide = side;

      if (this.isFurious) {
        this.pullStyle = randChoice(["run", "leap", "run"]);
      } else if (this.isAnnoyed) {
        this.pullStyle = randChoice(["run", "leap", "hop"]);
      } else {
        this.pullStyle = randChoice(this.persona.pull_styles);
      }

      this.reservedRect = [
        Number(dropX),
        Number(dropY),
        Number(dropX + this.pendingSpec.w),
        Number(dropY + this.pendingSpec.h),
      ];

      this.state = "go_to_edge";
      this.pauseFrames = 0;

      if (side === "left") {
        this.targetX = -128.0;
        this.targetY = Number(dropY - 16);
      } else if (side === "right") {
        this.targetX = Number(this.sw + 10);
        this.targetY = Number(dropY - 16);
      } else if (side === "top") {
        this.targetX = Number(dropX + this.pendingSpec.w * 0.5 - this.cx);
        this.targetY = -128.0;
      } else {
        this.targetX = Number(dropX + this.pendingSpec.w * 0.5 - this.cx);
        this.targetY = Number(this.sh + 10);
      }
    }

    onGrabStart(event) {
      this.releasePullTask();
      this.targetBanana = null;
      this.state = "grabbed";
      this.canvas.style.pointerEvents = "auto";
      this.canvas.style.cursor = "grabbing";
      this.lastMouseX = event.clientX;
      this.swayVel = 0.0;
      this.addAnger(12.0);
      const now = performance.now() / 1000;
      this.dragHistory = [[event.clientX, event.clientY, now]];
      this._liftEl();
      this.x = event.clientX - this.cx;
      this.y = event.clientY - 56;
      this._moveEl();
    }

    onGrabMove(event) {
      if (this.state !== "grabbed") return;
      const dx = event.clientX - this.lastMouseX;
      this.lastMouseX = event.clientX;

      if (Math.abs(dx) > 6) {
        this.addAnger(0.75);
      }

      const now = performance.now() / 1000;
      this.dragHistory.push([event.clientX, event.clientY, now]);
      if (this.dragHistory.length > 6) this.dragHistory.shift();

      this.swayVel = Math.max(-14.0, Math.min(14.0, this.swayVel - dx * 0.45));
      if (Math.abs(dx) > 1.5) {
        this._turnToward(dx > 0 ? 0.0 : Math.PI, 0.14);
      }

      this.x = event.clientX - this.cx;
      this.y = event.clientY - 56;
      this._moveEl();
    }

    onGrabEnd() {
      if (this.state !== "grabbed") return;
      this.canvas.style.cursor = "grab";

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
      if (speed > 6.5) {
        const maxV = 34.0;
        if (speed > maxV) {
          const scale = maxV / speed;
          vx *= scale;
          vy *= scale;
        }
        this.throwVx = vx;
        this.throwVy = vy;
        this.throwVz = Math.min(12.0, speed * 0.35);
        this.throwBounces = 0;
        this.state = "thrown";
        this.mouthOpen = 4.2;
        this.addAnger(22.0 + Math.min(24.0, speed * 0.8));
      } else {
        this.state = "landing";
        this._pickWaypoint();
      }
    }

    update() {
      if (this.paused) return;
      this.sw = this.mgr.sw;
      this.sh = this.mgr.sh;

      this.tailPhase += 0.14 + (this.anger / 100.0) * 0.16;

      if (this.hijackCooldown > 0) this.hijackCooldown -= 1;
      if (this.happyTimer > 0) this.happyTimer -= 1;

      const newParticles = [];
      for (const p of this.heartParticles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        if (p.life > 0) newParticles.push(p);
      }
      this.heartParticles = newParticles;

      if (this.isAnnoyed) {
        this.angryPulse += 0.25 + (this.anger / 100.0) * 0.18;
      }

      if (this.state === "sit") {
        this.anger = Math.max(0.0, this.anger - 0.14);
      } else if (["wander", "leap", "hop", "enter"].includes(this.state)) {
        this.anger = Math.max(0.0, this.anger - 0.045);
      }

      const targetSit = this.state === "sit" ? 1.0 : 0.0;
      this.sitAmount += (targetSit - this.sitAmount) * 0.18;

      if (this.state === "chase_banana") {
        const banana = this.targetBanana;
        if (!banana || !banana.alive || (banana.state === "being_eaten" && banana.eaterMonkey !== this)) {
          this.targetBanana = null;
          this.state = "wander";
          this._pickWaypoint();
          return;
        }

        const [bx, by] = banana.centerWorld();
        const handX = this.x + this.cx + Math.cos(this.angle) * 20;
        const handY = this.y + this.cy - 10;
        const dx = bx - handX;
        const dy = by - handY;
        const dist = Math.hypot(dx, dy);

        this._turnToward(Math.atan2(dy, dx), 0.26);
        this.armRaise += (0.65 - this.armRaise) * 0.25;
        this.armPhase += 0.65;
        this.mouthOpen = 3.0;

        if (banana.state === "held") {
          if (dist > 44) {
            const spd = 6.2 * this.speedFactor;
            this.x += (dx / dist) * spd;
            this.y += (dy / dist) * spd;
            this.walkPhase += 0.80;
            this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.5)) * 10.0;
          } else {
            this.walkPhase += 0.48;
            this.liftZ = Math.abs(Math.sin(this.walkPhase)) * 14.0;
          }
        } else {
          if (dist < 34) {
            banana.state = "being_eaten";
            banana.eaterMonkey = this;
            this.state = "eat_banana";
            this.eatTimer = 34;
            this.munchPhase = 0.0;
            this.liftZ = 0.0;
            this.armRaise = 0.75;
            const totalCalm = banana.wasPlayerHandled ? 48.0 : 22.0;
            this.eatCalmPerFrame = totalCalm / this.eatTimer;
            this.happyTimer = 75;
            return;
          }

          const spd = 6.6 * this.speedFactor;
          this.x += (dx / Math.max(1.0, dist)) * spd;
          this.y += (dy / Math.max(1.0, dist)) * spd;
          this.walkPhase += 0.82;
          this.liftZ *= 0.7;
        }

        this._moveEl();
        return;
      }

      if (this.state === "eat_banana") {
        this.munchPhase += 0.65;
        this.liftZ = 0.0;
        this.armRaise = 0.65 + Math.abs(Math.sin(this.munchPhase * 0.5)) * 0.35;
        this.armPhase += 0.55;
        this.mouthOpen = 1.4 + Math.abs(Math.sin(this.munchPhase)) * 2.8;

        this.anger = Math.max(0.0, this.anger - this.eatCalmPerFrame);

        if (this.eatTimer % 5 === 0) {
          this.heartParticles.push({
            kind: "crumb",
            x: this.cx + Math.cos(this.angle) * 24 + randUniform(-4, 4),
            y: this.cy - 6,
            vx: randUniform(-1.8, 1.8),
            vy: randUniform(-2.6, -1.0),
            life: 16,
          });
        }
        if (this.eatTimer % 8 === 0) {
          this.heartParticles.push({
            kind: "heart",
            x: this.cx + randUniform(-12, 12),
            y: this.cy - 42,
            vx: randUniform(-0.4, 0.4),
            vy: -1.4,
            life: 26,
          });
        }

        this.eatTimer -= 1;
        if (this.eatTimer <= 0) {
          this.targetBanana = null;
          this.munchPhase = 0.0;
          this.mouthOpen = 0.0;
          this.state = this.anger < 35.0 ? "sit" : "wander";
          this.activityTimer = randInt(65, 110);
        }
        return;
      }

      if (this.state === "grabbed") {
        this.addAnger(0.18);
        this.liftZ += (22.0 - this.liftZ) * 0.30;
        this.armRaise += (1.0 - this.armRaise) * 0.35;
        this.armPhase += 0.95;
        this.wigglePhase += 0.60;
        this.swayVel += -this.swayX * 0.24;
        this.swayVel *= 0.80;
        this.swayX += this.swayVel;
        this.mouthOpen = 2.6 + Math.abs(Math.sin(this.wigglePhase * 0.6)) * 1.8;
        return;
      }

      if (this.state === "thrown") {
        this.armRaise = 1.0;
        this.armPhase += 1.05;
        this.wigglePhase += 0.75;
        this.angle += this.throwVx >= 0 ? 0.32 : -0.32;

        this.x += this.throwVx;
        this.y += this.throwVy;
        this.throwVx *= 0.97;
        this.throwVy = this.throwVy * 0.97 + 0.55;

        this.liftZ = Math.max(0.0, this.liftZ + this.throwVz);
        this.throwVz -= 0.85;
        if (this.liftZ <= 0.0 && this.throwVz < 0) {
          this.liftZ = 0.0;
          if (Math.abs(this.throwVz) > 2.5) {
            this.throwVz = -this.throwVz * 0.45;
          } else {
            this.throwVz = 0.0;
          }
        }

        const minX = 4.0;
        const maxX = this.sw - this.winW - 4;
        const minY = 4.0;
        const maxY = this.sh - this.winH - 4;
        let bounced = false;

        if (this.x < minX) {
          this.x = minX;
          this.throwVx = Math.abs(this.throwVx) * 0.72;
          bounced = true;
        } else if (this.x > maxX) {
          this.x = maxX;
          this.throwVx = -Math.abs(this.throwVx) * 0.72;
          bounced = true;
        }

        if (this.y < minY) {
          this.y = minY;
          this.throwVy = Math.abs(this.throwVy) * 0.72;
          bounced = true;
        } else if (this.y > maxY) {
          this.y = maxY;
          this.throwVy = -Math.abs(this.throwVy) * 0.65;
          this.throwVx *= 0.85;
          bounced = true;
        }

        if (bounced) {
          this.throwBounces += 1;
          this.addAnger(6.0);
          this.mouthOpen = 4.0;
        }

        this._moveEl();

        if ((Math.hypot(this.throwVx, this.throwVy) < 2.2 && this.liftZ <= 0.5) || this.throwBounces >= 5) {
          this.state = "landing";
          this._pickWaypoint();
        }
        return;
      }

      if (this.state === "landing") {
        this.liftZ *= 0.72;
        this.armRaise *= 0.78;
        this.armPhase += 0.45;
        this.swayX *= 0.70;
        this.mouthOpen *= 0.75;
        if (this.liftZ < 0.8) {
          this.liftZ = 0.0;
          this.armRaise = 0.0;
          this.swayX = 0.0;
          this.mouthOpen = 0.0;
          this.x = Math.max(10.0, Math.min(this.sw - this.winW - 10, this.x));
          this.y = Math.max(10.0, Math.min(this.sh - this.winH - 10, this.y));
          this.state = "wander";
          if (this.isFurious && !this.mgr.isCursorHijacked() && Math.random() < 0.65) {
            this.startCursorChase();
          }
        }
        this._moveEl();
        return;
      }

      if (this.state === "chase_cursor") {
        const px = this.mgr.mouseX;
        const py = this.mgr.mouseY;

        const handX = this.x + this.cx + Math.cos(this.angle) * 24;
        const handY = this.y + this.cy - 26 - this.liftZ;
        const dx = px - handX;
        const dy = py - handY;
        const dist = Math.hypot(dx, dy);

        if (this.hijackLeap) {
          this.liftZ = 12.0 + Math.abs(Math.sin(this.walkPhase * 0.6)) * 18.0;
          this.armRaise += (0.85 - this.armRaise) * 0.25;
          this.armPhase += 0.65;
        } else {
          this.liftZ *= 0.75;
          this.armRaise += (0.5 - this.armRaise) * 0.2;
          this.armPhase += 0.5;
        }

        if (dist < 26) {
          this.state = "steal_cursor";
          const angerRatio = this.anger / 100.0;
          const minHold = Math.floor(80 + angerRatio * 140);
          const maxHold = Math.floor(200 + angerRatio * 320);
          this.hijackTimer = randInt(minHold, maxHold);
          this.hijackPauseTimer = 0;
          this.hijackCooldown = Math.floor(randInt(280, 500) * (1.1 - angerRatio * 0.65));
          this.mouthOpen = 2.2;
          const escAng = randUniform(0, Math.PI * 2);
          const spd = 4.0 + angerRatio * 3.0;
          this.hijackVx = Math.cos(escAng) * spd;
          this.hijackVy = Math.sin(escAng) * spd;
          this._liftEl();
          this.mgr.setCursorHijackedVisual(true, handX, handY);
          return;
        }

        this._turnToward(Math.atan2(dy, dx), 0.24);
        const chaseSpeed = 5.0 + (this.anger / 100.0) * 2.8;
        this.x += (dx / Math.max(1.0, dist)) * chaseSpeed;
        this.y += (dy / Math.max(1.0, dist)) * chaseSpeed;
        this.walkPhase += 0.72;
        this.mouthOpen = 3.5;

        this.activityTimer -= 1;
        if (this.activityTimer <= 0) {
          this.hijackCooldown = 180;
          this.state = "wander";
          this._pickWaypoint();
        }

        this._moveEl();
        return;
      }

      if (this.state === "steal_cursor") {
        if (this.hijackLeap) {
          this.liftZ = 10.0 + Math.abs(Math.sin(this.walkPhase * 0.5)) * 18.0;
          this.armRaise = 0.85;
          this.armPhase += 0.72;
        } else {
          this.liftZ *= 0.75;
        }

        if (this.hijackPauseTimer > 0) {
          this.hijackPauseTimer -= 1;
          if (Math.random() < 0.05) {
            this._turnToward(this.angle + randUniform(-0.8, 0.8), 0.15);
          }
        } else {
          this.walkPhase += 0.65;
          this.x += this.hijackVx;
          this.y += this.hijackVy;

          if (this.x < 45 || this.x > this.sw - this.winW - 45) {
            this.hijackVx = -this.hijackVx;
          }
          if (this.y < 45 || this.y > this.sh - this.winH - 45) {
            this.hijackVy = -this.hijackVy;
          }

          if (Math.random() < 0.025) {
            const ang = randUniform(0, Math.PI * 2);
            const spd = 4.0 + (this.anger / 100.0) * 2.8;
            this.hijackVx = Math.cos(ang) * spd;
            this.hijackVy = Math.sin(ang) * spd;
          } else if (Math.random() < 0.015) {
            this.hijackPauseTimer = randInt(25, 65);
          }

          this._turnToward(Math.atan2(this.hijackVy, this.hijackVx), 0.22);
        }

        this._moveEl();

        const handWorldX = Math.max(15, Math.min(this.sw - 15, this.x + this.cx + Math.cos(this.angle) * 24));
        const handWorldY = Math.max(15, Math.min(this.sh - 15, this.y + this.cy - 26 - this.liftZ));
        this.mgr.setCursorHijackedVisual(true, handWorldX, handWorldY);

        this.hijackTimer -= 1;
        if (this.hijackTimer <= 0) {
          this.anger = Math.max(0.0, this.anger - 12.0);
          this.mouthOpen = 3.5;
          this.state = this.hijackLeap ? "landing" : "wander";
          this.mgr.setCursorHijackedVisual(false, handWorldX, handWorldY);
          this._pickWaypoint();
        }
        return;
      }

      if (this.state === "enter") {
        this.liftZ *= 0.75;
        this.armRaise *= 0.8;
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          this.state = "wander";
          this.pauseFrames = randInt(15, 35);
          this._pickWaypoint();
          return;
        }
        this._turnToward(Math.atan2(dy, dx), 0.16);
        const speed = 2.35 * this.speedFactor;
        this.x += (dx / dist) * speed;
        this.y += (dy / dist) * speed;
        this.walkPhase += 0.36;
      } else if (this.state === "wander") {
        this.liftZ *= 0.75;
        this.armRaise *= 0.82;
        this.swayX *= 0.75;
        this.mouthOpen *= 0.82;

        const totalWindows = this.mgr.notes.length + this.mgr.photos.length + this.mgr.mathNotes.length;
        if (totalWindows < this.mgr.maxItemsOnScreen) {
          if (this.nextPullTimer > 0) {
            this.nextPullTimer -= 1;
          } else {
            const cooldownScale = this.isFurious ? 0.65 : (this.isAnnoyed ? 0.85 : 1.0);
            this.nextPullTimer = Math.floor(randInt(600, 1150) * cooldownScale);
            this.startPullSequence(null);
            return;
          }
        }

        if (this.pauseFrames > 0) {
          this.pauseFrames -= 1;
          if (this.pauseFrames === 0) {
            if (Math.random() < 0.68) {
              this._pilihAktivitasKarakter();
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
          this.pauseFrames = randInt(25, 65);
          return;
        }

        this._turnToward(Math.atan2(dy, dx), 0.15);
        const angerBoost = (this.anger / 100.0) * 1.6;
        const speed = (2.7 + angerBoost) * this.speedFactor;
        this.x += Math.cos(this.angle) * speed;
        this.y += Math.sin(this.angle) * speed;
        this.walkPhase += 0.38 + (this.anger / 100.0) * 0.22;
      } else if (this.state === "sit") {
        this.liftZ *= 0.75;
        this.armRaise *= 0.80;
        this.mouthOpen *= 0.80;
        if (Math.random() < 0.03) {
          this._turnToward(this.angle + randUniform(-0.9, 0.9), 0.12);
        }
        this.activityTimer -= 1;
        if (this.activityTimer <= 0 || this.isFurious) {
          this.state = "wander";
          this._pickWaypoint();
        }
      } else if (this.state === "run") {
        this.liftZ *= 0.75;
        this.armRaise += (0.45 - this.armRaise) * 0.2;
        this.armPhase += 0.55;
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 16) {
          this._pickWaypoint();
        } else {
          this._turnToward(Math.atan2(dy, dx), 0.22);
          const speed = (5.6 + (this.anger / 100.0) * 1.2) * this.speedFactor;
          this.x += Math.cos(this.angle) * speed;
          this.y += Math.sin(this.angle) * speed;
          this.walkPhase += 0.78;
        }

        this.activityTimer -= 1;
        if (this.activityTimer <= 0) {
          this.state = "wander";
          this.pauseFrames = 20;
        }
      } else if (this.state === "hop") {
        this.hopProgress += 0.055;
        if (this.hopProgress >= 1.0) {
          this.hopProgress = 0.0;
          this.liftZ = 0.0;
          this.armRaise = 0.0;
          this.mouthOpen = 0.0;
          if (this.personaName === "Hyper Chimp" && Math.random() < 0.45) {
            this.startHop();
          } else {
            this.state = "wander";
            this.pauseFrames = 18;
          }
          return;
        }

        const arc = Math.sin(this.hopProgress * Math.PI);
        this.liftZ = arc * 28.0;
        this.armRaise = arc * 0.85;
        this.armPhase += 0.55;
        this.x = Math.max(10.0, Math.min(this.sw - this.winW - 10, this.x + this.hopVx));
        this.y = Math.max(10.0, Math.min(this.sh - this.winH - 10, this.y + this.hopVy));
      } else if (this.state === "leap") {
        this.walkPhase += 0.22;
        this.liftZ = 16.0 + Math.abs(Math.sin(this.walkPhase)) * 26.0;
        this.armRaise += (0.95 - this.armRaise) * 0.25;
        this.armPhase += 0.55;

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 24) {
          this._pickWaypoint();
        } else {
          this._turnToward(Math.atan2(dy, dx), 0.14);
          const speed = 4.6 * this.speedFactor;
          this.x += Math.cos(this.angle) * speed;
          this.y += Math.sin(this.angle) * speed;
        }

        this.activityTimer -= 1;
        if (this.activityTimer <= 0) {
          this.state = "landing";
          this._pickWaypoint();
        }
      } else if (this.state === "go_to_edge") {
        let speed;
        if (this.pullStyle === "leap") {
          this.pullPhase += 0.24;
          this.liftZ = 12.0 + Math.abs(Math.sin(this.pullPhase)) * 20.0;
          this.armRaise += (0.90 - this.armRaise) * 0.25;
          this.armPhase += 0.60;
          speed = 4.8 * this.speedFactor;
        } else if (this.pullStyle === "run") {
          this.liftZ *= 0.75;
          this.armRaise += (0.45 - this.armRaise) * 0.2;
          this.armPhase += 0.50;
          speed = 5.2 * this.speedFactor;
        } else if (this.pullStyle === "hop") {
          this.pullPhase += 0.28;
          this.liftZ = Math.abs(Math.sin(this.pullPhase)) * 22.0;
          this.armRaise = 0.75;
          this.armPhase += 0.55;
          speed = 4.2 * this.speedFactor;
        } else {
          this.liftZ *= 0.75;
          this.armRaise *= 0.80;
          speed = 3.3 * this.speedFactor;
        }

        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 8) {
          this.x = this.targetX;
          this.y = this.targetY;
          this._moveEl();
          this.offscreenGrabWait = 8;
          this.state = "grab_offscreen";
          return;
        }

        this._turnToward(Math.atan2(dy, dx), 0.22);
        this.x += (dx / dist) * speed;
        this.y += (dy / dist) * speed;
        this.walkPhase += 0.48;
      } else if (this.state === "grab_offscreen") {
        this.offscreenGrabWait -= 1;
        if (this.offscreenGrabWait > 0) return;

        const spec = this.pendingSpec;
        if (!spec) {
          this.releasePullTask();
          this.state = "wander";
          return;
        }

        const objW = spec.w;
        const objH = spec.h;
        const objX = this.dropX;
        const objY = this.dropY;
        let startX, startY;

        if (this.edgeSide === "left") {
          this.angle = Math.PI;
          startX = (this.x + 38) - objW;
          startY = objY;
        } else if (this.edgeSide === "right") {
          this.angle = 0.0;
          startX = this.x + 98;
          startY = objY;
        } else if (this.edgeSide === "top") {
          this.angle = -Math.PI * 0.5;
          startX = objX;
          startY = (this.y + 46) - objH;
        } else {
          this.angle = Math.PI * 0.5;
          startX = objX;
          startY = this.y + 86;
        }

        if (this.pullKind === "photo") {
          const card = new PhotoCard(
            rootOverlay,
            startX,
            startY,
            this.pendingPhoto,
            this.pendingPhotoAngry,
            objW,
            objH,
            (p) => this.mgr.onPhotoClosed(p)
          );
          this.mgr.photos.push(card);
          this.activeItem = card;
        } else if (this.pullKind === "math") {
          const mNote = new MathNotepad(
            rootOverlay,
            startX,
            startY,
            this.mgr.userAge,
            this,
            (mn) => this.mgr.onMathClosed(mn),
            (owner) => this.mgr.onMathWrong(owner)
          );
          this.mgr.mathNotes.push(mNote);
          this.activeItem = mNote;
        } else {
          const note = new NotepadNote(
            rootOverlay,
            startX,
            startY,
            this.pendingIdx,
            spec,
            (n) => this.mgr.onNoteClosed(n)
          );
          this.mgr.notes.push(note);
          this.activeItem = note;
        }

        this.pullPhase = 0.0;
        this.state = "drag_in";
        this._liftEl();
        return;
      } else if (this.state === "drag_in") {
        this.pullPhase += 0.25;
        this.mouthOpen = 2.4;

        let tugPulse;
        if (this.pullStyle === "leap") {
          this.liftZ = 8.0 + Math.abs(Math.sin(this.pullPhase)) * 16.0;
          this.armRaise = 0.85;
          this.armPhase += 0.65;
          tugPulse = 2.8 + Math.sin(this.pullPhase) * 0.6;
        } else if (this.pullStyle === "hop") {
          this.liftZ = Math.abs(Math.sin(this.pullPhase * 1.2)) * 18.0;
          this.armRaise = 0.75;
          this.armPhase += 0.55;
          tugPulse = 1.8 + Math.abs(Math.sin(this.pullPhase * 1.2)) * 2.5;
        } else if (this.pullStyle === "run") {
          this.liftZ *= 0.75;
          this.armRaise = 0.55;
          this.armPhase += 0.50;
          tugPulse = 3.1 + Math.max(0.0, Math.sin(this.pullPhase)) * 1.7;
        } else {
          this.liftZ *= 0.75;
          this.armRaise = 0.45;
          tugPulse = 1.9 + Math.max(0.0, Math.sin(this.pullPhase)) * 2.1;
        }

        const pulledObj = this.activeItem;
        let reached = true;

        if (this.edgeSide === "left") {
          this.angle = Math.PI;
          this.x += tugPulse;
          this.walkPhase -= 0.40;
          if (pulledObj) {
            const grabTipX = this.x + 38;
            const newNx = grabTipX - pulledObj.w;
            pulledObj.setPos(newNx, pulledObj.y);
            reached = newNx >= this.dropX;
          }
        } else if (this.edgeSide === "right") {
          this.angle = 0.0;
          this.x -= tugPulse;
          this.walkPhase -= 0.40;
          if (pulledObj) {
            const grabTipX = this.x + 98;
            pulledObj.setPos(grabTipX, pulledObj.y);
            reached = grabTipX <= this.dropX;
          }
        } else if (this.edgeSide === "top") {
          this.angle = -Math.PI * 0.5;
          this.y += tugPulse;
          this.walkPhase -= 0.40;
          if (pulledObj) {
            const grabTipY = this.y + 46;
            const newNy = grabTipY - pulledObj.h;
            pulledObj.setPos(pulledObj.x, newNy);
            reached = newNy >= this.dropY;
          }
        } else {
          this.angle = Math.PI * 0.5;
          this.y -= tugPulse;
          this.walkPhase -= 0.40;
          if (pulledObj) {
            const grabTipY = this.y + 86;
            pulledObj.setPos(pulledObj.x, grabTipY);
            reached = grabTipY <= this.dropY;
          }
        }

        if (reached) {
          const wasAirborne = this.liftZ > 4.0;
          this.releasePullTask();
          this.mouthOpen = 3.2;
          this.state = wasAirborne ? "landing" : "wander";
          this._pickWaypoint();
        }
      }

      this._moveEl();
    }

    _proj(fwd, right, z, fx, fy, rx, ry, bodySway) {
      const sx = this.cx + fwd * fx + right * rx + bodySway;
      const sy = this.cy + (fwd * fy + right * ry) * 0.58 - z;
      return [sx, sy];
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

    _smoothCurve(pts, color, width) {
      const ctx = this.ctx;
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
        const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last[0], last[1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    }

    _tkArc(cx, cy, rx, ry, startDeg, extentDeg, color, width) {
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

    draw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.winW, this.winH);

      const fx = Math.cos(this.angle);
      const fy = Math.sin(this.angle);
      const rx = -Math.sin(this.angle);
      const ry = Math.cos(this.angle);

      const isGrabbed = this.state === "grabbed" || this.state === "thrown";
      const isPulling = this.state === "drag_in";
      const isEating = this.state === "eat_banana";
      const isChasingBanana = this.state === "chase_banana";
      const isRunning =
        ["run", "chase_cursor", "chase_banana"].includes(this.state) ||
        (["go_to_edge", "drag_in"].includes(this.state) && this.pullStyle === "run");
      const isAirborne = this.liftZ > 5.0;
      const isMoving =
        !this.paused &&
        (["enter", "run", "go_to_edge", "drag_in", "chase_cursor", "steal_cursor", "chase_banana"].includes(this.state) ||
          (this.state === "wander" && this.pauseFrames === 0));

      let wiggle, bob, tugLean;
      if (isGrabbed) {
        wiggle = Math.sin(this.wigglePhase) * 5.8 + this.swayX * 0.65;
        bob = Math.cos(this.wigglePhase * 2.0) * 1.4;
        tugLean = 0.0;
      } else {
        wiggle = 0.0;
        bob = isMoving ? Math.abs(Math.sin(this.walkPhase)) * (isRunning ? 2.8 : 1.8) : 0.0;
        if (isPulling) tugLean = -3.0 * Math.max(0.0, Math.sin(this.pullPhase));
        else if (isRunning) tugLean = 2.6;
        else tugLean = 0.0;
      }

      const sitDrop = this.sitAmount * 6.0;
      const zBase = Math.max(0.0, this.liftZ + bob - sitDrop);

      const furOutline = this.isFurious ? "#991b1b" : (this.isAnnoyed ? "#7c2d12" : "#3e1f0d");
      const furMain = this.isFurious ? "#9a3412" : (this.isAnnoyed ? "#854d0e" : "#78350f");
      const furDark = this.isFurious ? "#7f1d1d" : "#5c280b";
      const skinFace = this.isFurious ? "#fecaca" : (this.isAnnoyed ? "#fed7aa" : "#fde68a");
      const skinOutline = this.isFurious ? "#dc2626" : "#b45309";

      const shScale = Math.max(0.45, 1.0 - this.liftZ / 65.0);
      this._oval(this.cx, this.cy + 6, 16 * shScale, 7.5 * shScale, "rgba(148, 163, 184, 0.72)");

      if (isRunning && !isAirborne && Math.floor(this.walkPhase * 2) % 2 === 0) {
        const [dxP, dyP] = this._proj(-16, randUniform(-4, 4), 2, fx, fy, rx, ry, 0.0);
        this._oval(dxP, dyP, 3.0, 2.0, "#cbd5e1");
      }

      const tailWag = Math.sin(this.tailPhase) * 5.5;
      const t0 = this._proj(-10 + tugLean, 0, zBase + 11, fx, fy, rx, ry, wiggle * 1.1);
      const t1 = this._proj(-19 + tugLean, tailWag * 0.4, zBase + 18, fx, fy, rx, ry, wiggle * 1.25);
      const t2 = this._proj(-24 + tugLean, tailWag * 0.8, zBase + 29, fx, fy, rx, ry, wiggle * 1.4);
      const t3 = this._proj(-19 + tugLean, tailWag * 1.0, zBase + 36, fx, fy, rx, ry, wiggle * 1.5);
      const t4 = this._proj(-14 + tugLean, tailWag * 0.7, zBase + 32, fx, fy, rx, ry, wiggle * 1.4);
      this._smoothCurve([t0, t1, t2, t3, t4], furOutline, 5.2);
      this._smoothCurve([t0, t1, t2, t3, t4], furMain, 3.0);

      if (this.sitAmount < 0.75) {
        for (const [side, phaseOff] of [[-1, 0.0], [1, Math.PI]]) {
          const [hipX, hipY] = this._proj(-2, side * 5.5, zBase + 7, fx, fy, rx, ry, wiggle * 0.85);
          let footX, footY;
          if (isGrabbed) {
            const kick = Math.sin(this.wigglePhase * 1.55 + phaseOff) * 9.0;
            footX = hipX + side * 4 + kick + wiggle * 0.45;
            footY = hipY + 13 + Math.cos(this.wigglePhase * 1.55 + phaseOff) * 3.0;
          } else if (isAirborne) {
            [footX, footY] = this._proj(-6, side * 5.0, Math.max(2.0, zBase - 3), fx, fy, rx, ry, 0.0);
          } else {
            const amp = isRunning ? 8.0 : 6.2;
            const stride = isMoving ? Math.sin(this.walkPhase + phaseOff) * amp : 0.0;
            const stepZ = isMoving
              ? Math.max(0.0, Math.cos(this.walkPhase + phaseOff)) * (isRunning ? 5.0 : 3.8)
              : 0.0;
            [footX, footY] = this._proj(stride, side * 5.8, stepZ, fx, fy, rx, ry, 0.0);
          }

          this._line(hipX, hipY, footX, footY, furOutline, 5.5);
          this._line(hipX, hipY, footX, footY, furMain, 3.4);
          this._oval(footX + fx * 2.5, footY + fy * 1.5, 3.6, 2.4, skinFace, skinOutline, 1);
        }
      }

      const munchDip = isEating ? (Math.sin(this.munchPhase) * 0.5 + 0.5) * 8.0 : 0.0;
      const munchFwd = isEating ? (Math.sin(this.munchPhase) * 0.5 + 0.5) * 4.5 : 0.0;

      const pelvisPt = this._proj(-5 + tugLean, 0, zBase + 11, fx, fy, rx, ry, wiggle);
      const torsoPt = this._proj(1 + tugLean * 0.8, 0, zBase + 15, fx, fy, rx, ry, wiggle * 0.85);
      const chestPt = this._proj(5 + tugLean * 0.6, 0, zBase + 19, fx, fy, rx, ry, wiggle * 0.7);

      const headFwd = (isPulling ? 11.5 : (isRunning ? 9.5 : 7.5)) + munchFwd;
      const headZ = (isPulling ? zBase + 29.0 : zBase + 31.5) - munchDip;
      const headSway = isGrabbed ? wiggle * 0.30 : 0.0;
      const headPt = this._proj(headFwd, 0, headZ, fx, fy, rx, ry, headSway);

      const drawArm = (side, phaseOff) => {
        const aSway = wiggle * 0.80;
        const sh = this._proj(4 + tugLean * 0.5, side * 8.5, zBase + 20.5, fx, fy, rx, ry, aSway);
        let hand;

        if (isGrabbed) {
          const wave = Math.sin(this.armPhase + phaseOff) * 7.0;
          hand = this._proj(2, side * 14.0, zBase + 34.0 + wave, fx, fy, rx, ry, aSway * 0.7);
        } else if (isEating) {
          const mBob = Math.sin(this.munchPhase + phaseOff) * 3.0;
          hand = this._proj(headFwd + 8.0, side * 4.5, headZ - 5.0 + mBob, fx, fy, rx, ry, headSway);
        } else if (isPulling) {
          hand = this._proj(headFwd + 10.0, side * 5.0, zBase + 16.0, fx, fy, rx, ry, aSway);
        } else if (this.armRaise > 0.25) {
          const swing = Math.sin(this.armPhase + phaseOff) * 5.0;
          hand = this._proj(
            6 + swing * 0.5,
            side * (11.0 + this.armRaise * 3.5),
            zBase + 18.0 + this.armRaise * 14.0 + swing,
            fx,
            fy,
            rx,
            ry,
            aSway
          );
        } else {
          const armSwing = isMoving ? -Math.sin(this.walkPhase + phaseOff) * (isRunning ? 6.5 : 4.8) : 0.0;
          hand = this._proj(armSwing + 2, side * 8.8, zBase + 10.0, fx, fy, rx, ry, 0.0);
        }

        this._line(sh[0], sh[1], hand[0], hand[1], furOutline, 5.2);
        this._line(sh[0], sh[1], hand[0], hand[1], furMain, 3.2);
        this._oval(hand[0], hand[1], 3.0, 2.8, skinFace, skinOutline, 1);
      };

      const drawBody = () => {
        this._oval(pelvisPt[0], pelvisPt[1], 11.2, 10.2, furOutline);
        this._oval(torsoPt[0], torsoPt[1], 12.2, 11.2, furOutline);
        this._oval(chestPt[0], chestPt[1], 10.5, 9.8, furOutline);

        this._oval(pelvisPt[0], pelvisPt[1], 9.6, 8.6, furMain);
        this._oval(torsoPt[0], torsoPt[1], 10.6, 9.6, furMain);
        this._oval(chestPt[0], chestPt[1], 9.0, 8.2, furMain);

        const bellyPt = this._proj(6.5 + tugLean * 0.6, 0, zBase + 15.5, fx, fy, rx, ry, wiggle * 0.75);
        if (fy > -0.35) {
          this._oval(bellyPt[0], bellyPt[1], 6.4, 7.2, skinFace);
        }
      };

      const drawEars = () => {
        for (const side of [-1, 1]) {
          const earPt = this._proj(headFwd - 0.5, side * 11.2, headZ + 1.0, fx, fy, rx, ry, headSway);
          this._oval(earPt[0], earPt[1], 4.6, 4.6, furMain, furOutline, 1.4);
          this._oval(earPt[0], earPt[1], 2.6, 2.6, skinFace);
        }
      };

      const drawHeadAndFace = () => {
        drawEars();
        this._oval(headPt[0], headPt[1], 11.5, 10.8, furMain, furOutline, 1.6);
        const tuft = this._proj(headFwd, 0, headZ + 11.2, fx, fy, rx, ry, headSway);
        this._oval(tuft[0], tuft[1], 3.2, 2.6, furDark, furOutline, 1.0);

        if (fy < -0.28) return;

        const faceTop = this._proj(headFwd + 4.8, 0, headZ + 1.8, fx, fy, rx, ry, headSway);
        const muzzle = this._proj(headFwd + 6.4, 0, headZ - 3.2, fx, fy, rx, ry, headSway);
        this._oval(faceTop[0], faceTop[1], 7.4, 5.4, skinFace);
        this._oval(muzzle[0], muzzle[1], 8.2, 6.2, skinFace, skinOutline, 1.2);

        for (const side of [-1, 1]) {
          const [nx, ny] = this._proj(headFwd + 8.8, side * 1.6, headZ - 1.2, fx, fy, rx, ry, headSway);
          this._oval(nx, ny, 1.0, 0.9, "#5c280b");
        }

        const [mx, my] = this._proj(headFwd + 7.6, 0, headZ - 5.2, fx, fy, rx, ry, headSway);
        if (this.mouthOpen > 0.7) {
          this._oval(mx, my, 3.6, Math.min(4.2, this.mouthOpen), "#7f1d1d", "#450a0a", 1);
        } else {
          this._tkArc(mx, my + 0.1, 3.6, 2.1, 195, 150, "#5c280b", 1.4);
        }

        for (const side of [-1, 1]) {
          const depth = 2.5 * fy + side * 4.4 * ry;
          if (depth > -0.6) {
            const [ex, ey] = this._proj(headFwd + 6.2, side * 4.0, headZ + 2.2, fx, fy, rx, ry, headSway);
            if (isEating || this.happyTimer > 0) {
              this._tkArc(ex, ey + 0.1, 2.6, 2.3, 15, 150, "#0f172a", 2);
              const [cxB, cyB] = this._proj(headFwd + 5.8, side * 5.6, headZ - 1.5, fx, fy, rx, ry, headSway);
              this._oval(cxB, cyB, 2.3, 1.5, "#f472b6");
            } else {
              this._oval(ex, ey, 2.2, 2.2, "#0f172a");
              this._oval(ex - 0.6, ey - 0.6, 0.7, 0.7, "#ffffff");
              if (this.isAnnoyed && !isChasingBanana) {
                const [cxB, cyB] = this._proj(headFwd + 5.8, side * 5.8, headZ - 1.5, fx, fy, rx, ry, headSway);
                this._oval(cxB, cyB, 2.6, 1.8, this.isFurious ? "#f87171" : "#fca5a5");
                const [bx1, by1] = this._proj(headFwd + 5.0, side * 5.8, headZ + 5.2, fx, fy, rx, ry, headSway);
                const [bx2, by2] = this._proj(headFwd + 7.2, side * 2.2, headZ + 3.4, fx, fy, rx, ry, headSway);
                this._line(bx1, by1, bx2, by2, "#dc2626", 2);
              }
            }
          }
        }
      };

      const armPairs = [
        [-1, 0.0],
        [1, Math.PI],
      ];
      const farArms = armPairs.filter(([s]) => s * ry < -0.15);
      const nearArms = armPairs.filter(([s]) => s * ry >= -0.15);

      for (const [s, ph] of farArms) drawArm(s, ph);
      drawBody();
      drawHeadAndFace();
      for (const [s, ph] of nearArms) drawArm(s, ph);

      if (isChasingBanana) {
        ctx.fillStyle = "#eab308";
        ctx.font = "bold 15px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", headPt[0], headPt[1] - 14);
      }

      if (this.isAnnoyed && !isEating && !isChasingBanana) {
        const pulse = Math.sin(this.angryPulse) * 1.6;
        const ax = headPt[0] - fx * 8 + 6;
        const ay = headPt[1] - 14 + pulse;
        const col = this.isFurious ? "#dc2626" : "#ea580c";
        this._line(ax - 3, ay - 3, ax - 1, ay - 1, col, 2);
        this._line(ax + 3, ay - 3, ax + 1, ay - 1, col, 2);
        this._line(ax - 3, ay + 3, ax - 1, ay + 1, col, 2);
        this._line(ax + 3, ay + 3, ax + 1, ay + 1, col, 2);

        if (this.isFurious) {
          const puffOff = (this.angryPulse * 4.0) % 14.0;
          this._oval(
            headPt[0] - 6,
            headPt[1] - 15 - puffOff,
            2.6 + puffOff * 0.12,
            2.2 + puffOff * 0.1,
            "#fecaca"
          );
        }
      }

      for (const p of this.heartParticles) {
        if (p.kind === "heart") {
          ctx.fillStyle = "#ec4899";
          ctx.font = "bold 14px 'Segoe UI', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("♥", p.x, p.y);
        } else {
          this._oval(p.x, p.y, 2.4, 2.4, "#facc15");
        }
      }
    }

    destroy() {
      this.releasePullTask();
      window.removeEventListener("mousemove", this._onHoverCheck);
      window.removeEventListener("mousemove", this._onMouseMove);
      window.removeEventListener("mouseup", this._onMouseUp);
      this.canvas.remove();
    }
  }

  // ===========================================================================
  // 6. MONKEY SWARM MANAGER (PENGELOLA KAWANAN, MENU KLIK KANAN, & TIMER)
  // ===========================================================================
  class MonkeySwarmManager {
    constructor() {
      this.sw = window.innerWidth;
      this.sh = window.innerHeight;

      const screenArea = this.sw * this.sh;
      this.maxItemsOnScreen = Math.max(10, Math.min(22, Math.floor(screenArea / 95000)));
      this.maxMonkeys = 10;

      this.userAge = 15;
      this.mouseX = this.sw * 0.5;
      this.mouseY = this.sh * 0.5;

      this.notes = [];
      this.photos = [];
      this.mathNotes = [];
      this.bananas = [];

      this.bananaSpawnInterval = 300.0;
      this.nextBananaSpawnTs = Date.now() / 1000 + this.bananaSpawnInterval;

      this.jokeDeck = [];
      this.lastJokeIdx = -1;
      this.angryPhotoDeck = [];
      this.chillPhotoDeck = [];
      this.photoSizeCache = {};

      this.monkeys = [];
      this.selectedMonkey = null;
      this.cursorHijacked = false;
      this.active = true;

      this.timerMode = "idle";
      this.timerEndTs = 0.0;
      this.overtimeStartedTs = 0.0;
      this.lastOvertimeSpawnTs = 0.0;
      this.overtimeSpawnInterval = 12.0;

      loadBananaSprite();
      this._preloadPhotoSizes();
      this._buildContextMenu();
      this._bindGlobalEvents();

      try {
        if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
          chrome.storage.local.get(["monyet_user_age"], (res) => {
            if (res && res.monyet_user_age) {
              this.userAge = Math.max(6, Math.min(99, parseInt(res.monyet_user_age, 10) || 15));
            }
          });
        }
      } catch (_) {}

      const primary = new MonkeyAgent(this, true, "left");
      this.monkeys.push(primary);

      this._intervalId = setInterval(() => this._tick(), 40);
    }

    setPaused(paused) {
      const isPaused = Boolean(paused);
      this.active = !isPaused;
      rootOverlay.style.display = isPaused ? "none" : "block";
      for (const m of this.monkeys) {
        m.paused = isPaused;
      }
      if (isPaused) {
        this.setCursorHijackedVisual(false, 0, 0);
        this.hideMenu();
      } else {
        this.nextBananaSpawnTs = Date.now() / 1000 + this.bananaSpawnInterval;
      }
    }

    _preloadPhotoSizes() {
      for (const fname of [...ANGRY_PHOTOS, ...CHILL_PHOTOS]) {
        const img = new Image();
        img.onload = () => {
          const iw = img.naturalWidth || 220;
          const ih = img.naturalHeight || 220;
          const scale = Math.min(220.0 / Math.max(1, iw), 220.0 / Math.max(1, ih), 1.0);
          const w = Math.max(165, Math.round(iw * scale) + 16);
          const h = Math.max(135, Math.round(ih * scale) + 44);
          this.photoSizeCache[fname] = [w, h];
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
        if (e.key === "Escape") {
          this.hideMenu();
        }
      });

      window.addEventListener("mousedown", (e) => {
        if (this.menuEl && !this.menuEl.contains(e.target)) {
          this.hideMenu();
        }
      });
    }

    setCursorHijackedVisual(active, hx, hy) {
      this.cursorHijacked = active;
      if (active) {
        document.documentElement.classList.add("monyet-cursor-hijacked");
        fakeCursorEl.style.display = "block";
        fakeCursorEl.style.transform = `translate3d(${Math.round(hx)}px, ${Math.round(hy)}px, 0)`;
      } else {
        document.documentElement.classList.remove("monyet-cursor-hijacked");
        fakeCursorEl.style.display = "none";
      }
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
        minWidth: "260px",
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
        Object.assign(hr.style, {
          height: "1px",
          background: "#334155",
          margin: "4px 0",
        });
        menu.appendChild(hr);
      };

      const addItem = (label, onClick) => {
        const btn = document.createElement("div");
        btn.textContent = label;
        Object.assign(btn.style, {
          padding: "5px 12px",
          cursor: "pointer",
          whiteSpace: "nowrap",
        });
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
      addItem("Pull Random (33% Photo / 33% Joke / 33% Math)", () => this.triggerPull(null));
      addItem("Pull Photo Now (Monyet 1-8 Mood)", () => this.triggerPull("photo"));
      addItem("Pull English Joke Notepad", () => this.triggerPull("note"));
      addItem("Pull Math Notepad (A/B Quiz)", () => this.triggerPull("math"));
      this.menuAgeItemEl = addItem("Set Math Age...", () => {
        const input = window.prompt("Enter User Age (6 - 25):", String(this.userAge));
        if (input !== null) {
          this.setUserAge(input);
        }
      });
      addSep();
      addItem("🍌 Drop Banana Now (Auto: 5 min)", () => this.dropBananaNow());
      addItem("Mood: Make Angrier (+40%)", () => this.cmdMonkey("anger_up"));
      addItem("Mood: Calm Down (0% Chill)", () => this.cmdMonkey("calm"));
      addItem("Action: Steal Cursor Now", () => this.cmdMonkey("steal"));
      addSep();
      addItem("Activity: Acrobat Leap", () => this.cmdMonkey("leap"));
      addItem("Activity: Hop", () => this.cmdMonkey("hop"));
      addItem("Activity: Run", () => this.cmdMonkey("run"));
      addItem("Activity: Sit & Chill", () => this.cmdMonkey("sit"));
      addSep();
      addItem("Spawn 1 New Monkey (from Outside)", () => this.spawnMonkeyFromOutside());
      addItem("Overtime Timer: 10s Demo", () => this.startTimer(10));
      addItem("Reset Timer & Extra Monkeys", () => this.resetTimerAndExtraMonkeys());
      addSep();
      addItem("Close Photos & Joke Notepads", () => this.closeNonMathItems());
      addItem("Quit All Monkeys", () => this.quitAll());

      rootOverlay.appendChild(menu);
      this.menuEl = menu;
    }

    showMenu(event, monkey = null) {
      this.selectedMonkey = monkey;
      const target = monkey || (this.monkeys.length > 0 ? this.monkeys[0] : null);
      if (target) {
        this.menuStatusEl.textContent = `${target.personaName} | Anger: ${Math.floor(target.anger)}% (${target.moodLabel()}) | Age: ${this.userAge}`;
      }
      this.menuAgeItemEl.textContent = `Set Math Age (Now: ${this.userAge} yrs • ${getAgeLevelLabel(this.userAge)})`;

      this.menuEl.style.display = "block";
      const mw = this.menuEl.offsetWidth || 260;
      const mh = this.menuEl.offsetHeight || 380;
      const px = Math.min(this.sw - mw - 8, Math.max(8, event.clientX));
      const py = Math.min(this.sh - mh - 8, Math.max(8, event.clientY));
      this.menuEl.style.left = `${px}px`;
      this.menuEl.style.top = `${py}px`;
    }

    hideMenu() {
      if (this.menuEl) this.menuEl.style.display = "none";
    }

    setUserAge(newAge) {
      const parsed = Math.max(6, Math.min(99, parseInt(newAge, 10) || this.userAge));
      this.userAge = parsed;
      try {
        if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({ monyet_user_age: parsed });
        }
      } catch (_) {}
    }

    cmdMonkey(action) {
      const target = this.selectedMonkey || (this.monkeys.length > 0 ? this.monkeys[0] : null);
      if (!target) return;
      if (action === "leap") target.startLeap();
      else if (action === "hop") target.startHop();
      else if (action === "run") target.startRun();
      else if (action === "sit") target.startSit();
      else if (action === "anger_up") target.addAnger(40.0);
      else if (action === "calm") target.anger = 0.0;
      else if (action === "steal") target.startCursorChase();
    }

    isCursorHijacked() {
      return this.monkeys.some((m) => m.state === "chase_cursor" || m.state === "steal_cursor");
    }

    dropBananaNow() {
      if (this.bananas.length >= 2) return;
      const banana = new BananaItem(this);
      this.bananas.push(banana);
      this.nextBananaSpawnTs = Date.now() / 1000 + this.bananaSpawnInterval;
    }

    alertMonkeysForBanana(banana) {
      for (const m of this.monkeys) {
        m.noticeBanana(banana);
      }
    }

    startTimer(seconds) {
      const now = Date.now() / 1000;
      this.timerMode = "countdown";
      this.timerEndTs = now + Math.max(1, Number(seconds));
      this.overtimeStartedTs = 0.0;
      this.lastOvertimeSpawnTs = 0.0;
    }

    triggerOvertimeMode() {
      const now = Date.now() / 1000;
      if (this.timerMode !== "overtime") {
        this.timerMode = "overtime";
        this.overtimeStartedTs = now;
        this.lastOvertimeSpawnTs = now;
        for (const m of this.monkeys) {
          m.addAnger(35.0);
        }
        this.spawnMonkeyFromOutside();
      }
    }

    resetTimerAndExtraMonkeys() {
      this.timerMode = "idle";
      for (const m of this.monkeys.slice(1)) {
        m.destroy();
      }
      this.monkeys = this.monkeys.slice(0, 1);
      if (this.monkeys.length > 0) {
        this.monkeys[0].anger = 0.0;
      }
    }

    spawnMonkeyFromOutside() {
      if (this.monkeys.length >= this.maxMonkeys) return;
      const sisi = randChoice(["left", "right", "top", "bottom"]);
      const monkey = new MonkeyAgent(this, false, sisi);
      if (this.timerMode === "overtime") {
        monkey.anger = randUniform(45.0, 80.0);
      }
      this.monkeys.push(monkey);
    }

    triggerPull(kind) {
      const busy = ["go_to_edge", "grab_offscreen", "drag_in", "grabbed", "thrown", "steal_cursor", "eat_banana"];
      const target = this.selectedMonkey;
      if (target && !busy.includes(target.state)) {
        target.startPullSequence(kind);
        return;
      }
      const idleMonkeys = this.monkeys.filter((m) => !busy.includes(m.state));
      if (idleMonkeys.length > 0) {
        randChoice(idleMonkeys).startPullSequence(kind);
      }
    }

    getPhotoCardSize(filename) {
      if (this.photoSizeCache[filename]) {
        return this.photoSizeCache[filename];
      }
      return [236, 240];
    }

    ambilFotoSesuaiMood(isAngry = false) {
      const pool = isAngry ? ANGRY_PHOTOS : CHILL_PHOTOS;
      const deck = isAngry ? this.angryPhotoDeck : this.chillPhotoDeck;
      const openFiles = new Set(this.photos.map((p) => p.filename));

      for (let i = deck.length - 1; i >= 0; i--) {
        if (openFiles.has(deck[i])) deck.splice(i, 1);
      }
      if (deck.length === 0) {
        let kandidat = pool.filter((f) => !openFiles.has(f));
        if (kandidat.length === 0) kandidat = [...pool];
        shuffleArray(kandidat);
        deck.push(...kandidat);
      }
      return deck.shift();
    }

    ambilJokeUnik() {
      const aktifIdx = new Set(this.notes.map((n) => n.noteIdx));
      this.jokeDeck = this.jokeDeck.filter((i) => !aktifIdx.has(i));

      if (this.jokeDeck.length === 0) {
        const allIndices = ENGLISH_JOKES.map((_, i) => i);
        let kandidat = allIndices.filter((i) => !aktifIdx.has(i) && i !== this.lastJokeIdx);
        if (kandidat.length === 0) {
          kandidat = allIndices.filter((i) => !aktifIdx.has(i));
          if (kandidat.length === 0) kandidat = allIndices;
        }
        shuffleArray(kandidat);
        this.jokeDeck = kandidat;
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

    cariSlotLayar(objW, objH) {
      const marginX = 34;
      const marginY = 42;
      const maxX = Math.max(marginX + 10, this.sw - objW - marginX);
      const maxY = Math.max(marginY + 10, this.sh - objH - 56);

      const occupied = [
        ...this.notes.map((n) => n.getRect(16)),
        ...this.photos.map((p) => p.getRect(16)),
        ...this.mathNotes.map((m) => m.getRect(16)),
      ];
      for (const m of this.monkeys) {
        if (m.reservedRect !== null) {
          const [rx1, ry1, rx2, ry2] = m.reservedRect;
          occupied.push([rx1 - 16, ry1 - 16, rx2 + 16, ry2 + 16]);
        }
      }

      let bestCandidate = null;
      let bestScore = Infinity;

      for (let attempt = 0; attempt < 150; attempt++) {
        const cx = randInt(marginX, maxX);
        const cy = randInt(marginY, maxY);
        const cand = [cx, cy, cx + objW, cy + objH];
        const ovDest = occupied.reduce((sum, occ) => sum + MonkeySwarmManager.overlapArea(cand, occ), 0);
        if (ovDest > 0) continue;

        const corridors = {
          left: [0, cy, cx + objW, cy + objH],
          right: [cx, cy, this.sw, cy + objH],
          top: [cx, 0, cx + objW, cy + objH],
          bottom: [cx, cy, cx + objW, this.sh],
        };
        const distances = {
          left: cx,
          right: this.sw - (cx + objW),
          top: cy,
          bottom: this.sh - (cy + objH),
        };

        for (const side of Object.keys(corridors)) {
          const corr = corridors[side];
          const ovPath = occupied.reduce((sum, occ) => sum + MonkeySwarmManager.overlapArea(corr, occ), 0);
          const score = ovPath * 100.0 + distances[side] * 0.25;
          if (score < bestScore) {
            bestScore = score;
            bestCandidate = [cx, cy, side];
          }
        }

        if (bestCandidate && bestScore < 120) break;
      }

      if (bestCandidate !== null) return bestCandidate;

      const cx = randInt(marginX, maxX);
      const cy = randInt(marginY, maxY);
      const side = cx < this.sw * 0.5 ? "left" : "right";
      return [cx, cy, side];
    }

    onNoteClosed(note) {
      const idx = this.notes.indexOf(note);
      if (idx !== -1) this.notes.splice(idx, 1);
      for (const m of this.monkeys) {
        if (m.activeItem === note) {
          m.releasePullTask();
          m.state = "wander";
          m._pickWaypoint();
        }
      }
    }

    onPhotoClosed(photo) {
      const idx = this.photos.indexOf(photo);
      if (idx !== -1) this.photos.splice(idx, 1);
      for (const m of this.monkeys) {
        if (m.activeItem === photo) {
          m.releasePullTask();
          m.state = "wander";
          m._pickWaypoint();
        }
      }
    }

    onMathClosed(mNote) {
      const idx = this.mathNotes.indexOf(mNote);
      if (idx !== -1) this.mathNotes.splice(idx, 1);
      for (const m of this.monkeys) {
        if (m.activeItem === mNote) {
          m.releasePullTask();
          m.state = "wander";
          m._pickWaypoint();
        }
      }
    }

    onMathWrong(ownerMonkey) {
      const targets = this.monkeys.includes(ownerMonkey) ? [ownerMonkey] : this.monkeys;
      for (const m of targets) {
        m.anger = Math.min(100.0, Math.max(m.anger + 38.0, 62.0));
        m.mouthOpen = 4.2;
        if (m.state === "sit") m.state = "wander";
      }
    }

    closeNonMathItems() {
      for (const m of this.monkeys) {
        if (m.pullKind !== "math") {
          m.releasePullTask();
          if (["go_to_edge", "grab_offscreen", "drag_in"].includes(m.state)) {
            m.state = "wander";
            m._pickWaypoint();
          }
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
      this.closeNonMathItems();
      for (const mn of [...this.mathNotes]) mn.forceClose();
      this.mathNotes = [];
      for (const b of [...this.bananas]) b.destroy();
      this.bananas = [];
      for (const m of [...this.monkeys]) m.destroy();
      this.monkeys = [];
      this.hideMenu();
    }

    getStatus() {
      const primary = this.monkeys[0] || null;
      return {
        active: this.active,
        monkeyCount: this.monkeys.length,
        persona: primary ? primary.personaName : "-",
        anger: primary ? Math.round(primary.anger) : 0,
        mood: primary ? primary.moodLabel() : "Off",
        userAge: this.userAge,
        ageLevel: getAgeLevelLabel(this.userAge),
        timerMode: this.timerMode,
        itemsCount: this.notes.length + this.photos.length + this.mathNotes.length,
      };
    }

    _updateTimer() {
      const now = Date.now() / 1000;
      if (this.timerMode === "countdown") {
        if (now >= this.timerEndTs) {
          this.triggerOvertimeMode();
        }
      } else if (this.timerMode === "overtime") {
        if (now - this.lastOvertimeSpawnTs >= this.overtimeSpawnInterval) {
          this.lastOvertimeSpawnTs = now;
          this.spawnMonkeyFromOutside();
        }
      }
    }

    _tick() {
      if (!this.active) return;
      try {
        this._updateTimer();

        const nowTs = Date.now() / 1000;
        if (this.bananas.length === 0 && nowTs >= this.nextBananaSpawnTs) {
          this.dropBananaNow();
        } else if (this.bananas.length > 0) {
          this.nextBananaSpawnTs = Math.max(this.nextBananaSpawnTs, nowTs + this.bananaSpawnInterval);
        }

        for (const b of [...this.bananas]) {
          b.update();
          b.draw();
        }

        for (const m of this.monkeys) {
          m.update();
          m.draw();
        }
      } catch (_) {}
    }
  }

  // ===========================================================================
  // KONTROL DARI WEB: monyet hanya berjalan selama sesi fokus aktif
  // ===========================================================================
  let swarm = null;

  function setRunning(run) {
    if (run) {
      if (swarm && swarm.active) return;
      if (swarm) swarm.quitAll();
      document.documentElement.appendChild(rootOverlay);
      swarm = new MonkeySwarmManager();
    } else if (swarm) {
      swarm.quitAll();
      swarm = null;
      rootOverlay.remove();
    }
  }

  function syncRunningState() {
    chrome.storage.local.get(["monkeyEnabled", "monkeyAlwaysOn", "monkeyOverride"], (res) => {
      const running =
        res.monkeyOverride === "on" ||
        (res.monkeyOverride !== "off" && (res.monkeyEnabled === true || res.monkeyAlwaysOn === true));
      setRunning(running);
    });
  }

  syncRunningState();

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && (changes.monkeyEnabled || changes.monkeyAlwaysOn || changes.monkeyOverride)) {
      syncRunningState();
    }
  });

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (event.source !== window || data?.source !== "PAWFOCUS_WEB" || data.type !== "SYNC_PET") return;

    const p = data.payload || {};
    const run = p.enabled === true && String(p.pet).toLowerCase() === "monyet";
    chrome.storage.local.get(["monkeyEnabled"], (res) => {
      const prevEnabled = res.monkeyEnabled === true;
      const patch = {
        monkeyEnabled: run,
        monkeyUsageTimerState: {
          elapsedSeconds: 0,
          isPlaying: run,
          lastTickTs: run ? p.sessionStartTs : 0,
        },
        monkeyWebUrl: location.href.split("#")[0],
      };
      if (run && !prevEnabled) patch.monkeyOverride = null;
      chrome.storage.local.set(patch);
    });
  });

  window.postMessage({ source: "PAWFOCUS_EXT", type: "EXT_READY" }, "*");
})();
(() => {
  if (window.__bebekExtensionLoaded) return;
  window.__bebekExtensionLoaded = true;

  const STORAGE_KEY = "bebekUsageState";
  const OVERRIDE_KEY = "bebekOverride";
  const AUTO_PHASE_INTERVAL_SECONDS = 90; // Gap antar phase: 90 detik (1.5 menit)
  const MAX_AUTO_PHASE_LEVEL = 6;         // Batas phase otomatis agar tidak terlalu ramai

  const DEFAULT_DUCK_NAMES = [
    "Kwek", "Mochi", "Puddle", "Biscuit", "Pip",
    "Nugget", "Sunny", "Waddles", "Tofu", "Boba",
    "Pebble", "Ciko", "Lumi", "Goby", "Milo",
    "Quacky", "Yuzu", "Ollie", "Coco", "Dodo"
  ];

  const DUCK_PERSONALITIES = {
    "Chill Duck": {
      speed: 0.9,
      weights: { sit: 0.42, run: 0.14, hop: 0.2, fly: 0.24 },
      pullStyles: ["walk", "walk", "fly"]
    },
    "Hyper Duck": {
      speed: 1.12,
      weights: { sit: 0.14, run: 0.42, hop: 0.29, fly: 0.15 },
      pullStyles: ["run", "hop", "walk"]
    },
    "Sky Duck": {
      speed: 1.04,
      weights: { sit: 0.16, run: 0.16, hop: 0.2, fly: 0.48 },
      pullStyles: ["fly", "fly", "hop"]
    },
    "Cheeky Duck": {
      speed: 1.08,
      weights: { sit: 0.16, run: 0.34, hop: 0.25, fly: 0.25 },
      pullStyles: ["fly", "run", "hop"]
    }
  };

  const JOKES = [
    { title: "Duck Joke", text: "Why do ducks have feathers?\nTo cover their butt quacks!\n\nTake a quick stretch break!" },
    { title: "Quick Riddle", text: "What fish can stop time?\nA pause-fish.\n\nBlink & rest your eyes!" },
    { title: "Coffee Logic", text: "Drinks coffee to stay awake.\nHeart races at 200 BPM,\neyes stay closed." },
    { title: "Desktop Duck", text: "Why did the duck cross\nyour browser tab?\n\nTo keep you company!" }
  ];

  const QUIZ_BANK = [
    { subject: "Math", q: "8 + 7 = ?", a: "15", b: "13", correct: "A" },
    { subject: "Science", q: "Which planet is the Red Planet?", a: "Mars", b: "Venus", correct: "A" },
    { subject: "Geography", q: "Capital city of Indonesia?", a: "Jakarta", b: "Surabaya", correct: "A" },
    { subject: "English", q: "Opposite of 'HOT'?", a: "Cold", b: "Warm", correct: "A" },
    { subject: "History", q: "Indonesia independence year?", a: "1945", b: "1950", correct: "A" },
    { subject: "Logic", q: "Days in one full week?", a: "7 days", b: "5 days", correct: "A" }
  ];

  function getMoodTier(mood) {
    if (mood <= -51) return "angry";
    if (mood <= -1) return "grumpy";
    if (mood <= 50) return "neutral";
    return "happy";
  }

  function pickWeighted(weightsObj) {
    const entries = Object.entries(weightsObj);
    const total = entries.reduce((acc, [, w]) => acc + Math.max(0, w), 0);
    let r = Math.random() * (total || 1);
    for (const [k, w] of entries) {
      r -= Math.max(0, w);
      if (r <= 0) return k;
    }
    return entries[0][0];
  }

  class SeedItem {
    constructor(mgr) {
      this.mgr = mgr;
      this.w = 56;
      this.h = 56;
      this.cx = 28;
      this.cy = 28;
      this.x = 90 + Math.random() * Math.max(120, window.innerWidth - 220);
      this.y = -48;
      this.landY = Math.min(window.innerHeight - 85, window.innerHeight * 0.62);
      this.vx = 0;
      this.vy = 2.6;
      this.fallPhase = Math.random() * Math.PI * 2;
      this.spinAngle = 0;
      this.glowPhase = 0;
      this.scale = 1;
      this.state = "falling";
      this.wasPlayerHandled = false;
      this.eaterDuck = null;
      this.alive = true;
      this.dragHistory = [];

      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        left: `${this.x}px`,
        top: `${this.y}px`,
        width: `${this.w}px`,
        height: `${this.h}px`,
        pointerEvents: "auto",
        cursor: "grab",
        userSelect: "none"
      });

      this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      this.svg.setAttribute("width", String(this.w));
      this.svg.setAttribute("height", String(this.h));
      this.el.appendChild(this.svg);

      this.el.addEventListener("pointerdown", (e) => {
        if (!this.alive || this.state === "being_eaten" || e.button !== 0) return;
        this.state = "held";
        this.wasPlayerHandled = true;
        this.vx = 0;
        this.vy = 0;
        this.dragHistory = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this.el.setPointerCapture(e.pointerId);
        this.mgr.alertDucksForSeed(this);
      });

      this.el.addEventListener("pointermove", (e) => {
        if (!this.alive || this.state !== "held") return;
        this.dragHistory.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (this.dragHistory.length > 6) this.dragHistory.shift();
        this.x = e.clientX - this.cx;
        this.y = e.clientY - this.cy;
        this.spinAngle += 0.1;
      });

      this.el.addEventListener("pointerup", () => {
        if (!this.alive || this.state !== "held") return;
        let vx = 0;
        let vy = 0;
        if (this.dragHistory.length >= 2) {
          const p0 = this.dragHistory[0];
          const p1 = this.dragHistory[this.dragHistory.length - 1];
          const dt = Math.max(16, p1.t - p0.t) / 16.67;
          vx = ((p1.x - p0.x) / dt) * 0.45;
          vy = ((p1.y - p0.y) / dt) * 0.45;
        }
        const spd = Math.hypot(vx, vy);
        if (spd > 28) {
          vx = (vx / spd) * 28;
          vy = (vy / spd) * 28;
        }
        this.vx = vx;
        this.vy = vy;
        this.landY = Math.max(100, Math.min(window.innerHeight - 85, this.y + (spd < 4 ? 85 : 130)));
        this.state = "thrown";
        this.mgr.alertDucksForSeed(this);
      });

      this.mgr.host.appendChild(this.el);
    }

    centerWorld() {
      return { x: this.x + this.cx, y: this.y + this.cy };
    }

    update(step) {
      if (!this.alive) return;
      this.glowPhase += 0.2 * step;
      const maxW = window.innerWidth;
      const maxH = window.innerHeight;

      if (this.state === "falling") {
        this.fallPhase += 0.14 * step;
        this.x += Math.sin(this.fallPhase) * 1.4 * step;
        this.y += this.vy * step;
        this.spinAngle = Math.sin(this.fallPhase) * 0.35;
        if (this.y >= this.landY) {
          this.y = this.landY;
          this.vy = -4.2;
          this.vx = (Math.random() - 0.5) * 2.0;
          this.state = "thrown";
        }
      } else if (this.state === "thrown") {
        this.x += this.vx * step;
        this.y += this.vy * step;
        this.vx *= Math.pow(0.96, step);
        this.vy = this.vy * Math.pow(0.97, step) + 0.68 * step;
        this.spinAngle += (this.vx >= 0 ? 0.28 : -0.28) * step;

        if (this.x < 12) { this.x = 12; this.vx = Math.abs(this.vx) * 0.72; }
        else if (this.x > maxW - this.w - 12) { this.x = maxW - this.w - 12; this.vx = -Math.abs(this.vx) * 0.72; }

        const floorY = this.wasPlayerHandled ? maxH - 84 : this.landY;
        if (this.y >= floorY) {
          this.y = floorY;
          if (Math.abs(this.vy) > 2.4) {
            this.vy = -this.vy * 0.52;
            this.vx *= 0.8;
          } else {
            this.vy = 0;
            this.vx *= Math.pow(0.78, step);
            if (Math.abs(this.vx) < 0.4) {
              this.vx = 0;
              this.state = "ground";
            }
          }
        }
      } else if (this.state === "being_eaten") {
        this.scale = Math.max(0, this.scale - 0.032 * step);
        if (this.scale <= 0.02) {
          this.destroy();
          return;
        }
      }

      this.el.style.left = `${this.x}px`;
      this.el.style.top = `${this.y}px`;
    }

    draw() {
      if (!this.alive) return;
      const sc = this.scale;
      const pulse = (Math.sin(this.glowPhase) + 1) * 0.5;
      const rGlow = (17 + pulse * 3.5) * sc;
      const deg = (this.spinAngle * 180) / Math.PI;
      this.svg.innerHTML = `
        <circle cx="${this.cx}" cy="${this.cy}" r="${rGlow.toFixed(1)}" fill="none" stroke="#4ade80" stroke-width="1.5" opacity="0.85" />
        <g transform="translate(${this.cx},${this.cy}) rotate(${deg.toFixed(1)}) scale(${sc.toFixed(2)})">
          <path d="M0,-12 C8,-4 9,6 0,12 C-9,6 -8,-4 0,-12 Z" fill="#22c55e" stroke="#14532d" stroke-width="2" />
          <path d="M0,-11 C2,-3 2,5 0,11" fill="none" stroke="#86efac" stroke-width="1.2" />
        </g>
      `;
    }

    destroy() {
      this.alive = false;
      this.mgr.seeds = this.mgr.seeds.filter((s) => s !== this);
      this.el.remove();
    }
  }

  class DuckAgent {
    constructor(mgr, name, isPrimary, spawnSide, initialMood = null) {
      this.mgr = mgr;
      this.name = (name || "Kwek").slice(0, 14);
      this.isPrimary = isPrimary;
      this.winW = 144;
      this.winH = 152;
      this.cx = 72;
      this.cy = 112;

      const personaKeys = Object.keys(DUCK_PERSONALITIES);
      this.personaName = personaKeys[Math.floor(Math.random() * personaKeys.length)];
      this.persona = DUCK_PERSONALITIES[this.personaName];
      this.speedFactor = this.persona.speed * (0.96 + Math.random() * 0.08);

      this.placeAtEdge(spawnSide || "left");

      this.walkPhase = Math.random() * Math.PI * 2;
      this.pullPhase = 0;
      this.wigglePhase = 0;
      this.wingPhase = 0;
      this.wingOpen = 0;
      this.sitAmount = 0;
      this.liftZ = 0;
      this.swayX = 0;
      this.swayVel = 0;
      this.mouthOpen = 0;
      this.peckPhase = 0;
      this.happyTimer = 0;
      this.petSquish = 0;
      this.petRubAccum = 0;
      this.lastHover = null;
      this.fxParticles = [];

      this.state = "enter";
      this.pauseFrames = 0;
      this.activityTimer = 0;
      this.hopProgress = 0;
      this.hopVx = 0;
      this.hopVy = 0;
      this.paused = false;

      this.peekSide = spawnSide === "right" ? "right" : "left";
      this.peekStartX = this.x;
      this.peekProgress = 0;
      this.peekTimer = 0;

      this.mood = initialMood === null ? Math.floor(-100 + Math.random() * 201) : Math.max(-100, Math.min(100, initialMood));
      this.angryPulse = 0;

      this.fightPartner = null;
      this.fightTimer = 0;
      this.fightPhase = 0;
      this.fightCooldown = 70 + Math.random() * 90;
      this._fightFxAcc = 0;

      this.throwVx = 0;
      this.throwVy = 0;
      this.throwVz = 0;
      this.throwBounces = 0;
      this.dragHistory = [];
      this.lastMouseX = 0;

      this.hijackTimer = 0;
      this.hijackVx = 0;
      this.hijackVy = 0;
      this.hijackFly = false;
      this.hijackPauseTimer = 0;
      this.hijackCooldown = 160 + Math.random() * 140;

      this.targetSeed = null;
      this.eatTimer = 0;
      this.eatMoodPerStep = 0;
      this._eatParticleAcc = 0;

      this.pullKind = "photo";
      this.edgeSide = "left";
      this.pullStyle = "walk";
      this.dropX = 140;
      this.dropY = 140;
      this.pendingSpec = null;
      this.reservedRect = null;
      this.activeCard = null;
      this.offscreenGrabWait = 0;
      this.nextPullTimer = 380 + Math.random() * 300;

      this.el = document.createElement("div");
      Object.assign(this.el.style, {
        position: "fixed",
        left: `${this.x}px`,
        top: `${this.y}px`,
        width: `${this.winW}px`,
        height: `${this.winH}px`,
        pointerEvents: "auto",
        cursor: "grab",
        userSelect: "none"
      });

      this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      this.svg.setAttribute("width", String(this.winW));
      this.svg.setAttribute("height", String(this.winH));
      this.el.appendChild(this.svg);

      this.bindEvents();
      this.mgr.host.appendChild(this.el);
      this.pickWaypoint();
    }

    placeAtEdge(side) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (side === "right") {
        this.x = w + 14;
        this.y = 110 + Math.random() * Math.max(120, h - 230);
        this.angle = Math.PI;
      } else if (side === "top") {
        this.x = 110 + Math.random() * Math.max(120, w - 240);
        this.y = -156;
        this.angle = Math.PI * 0.5;
      } else if (side === "bottom") {
        this.x = 110 + Math.random() * Math.max(120, w - 240);
        this.y = h + 14;
        this.angle = -Math.PI * 0.5;
      } else {
        this.x = -152;
        this.y = 110 + Math.random() * Math.max(120, h - 230);
        this.angle = 0;
      }
      this.targetX = Math.max(80, Math.min(w - 220, this.x + (this.x < w * 0.5 ? 180 : -180)));
      this.targetY = Math.max(80, Math.min(h - 220, this.y));
    }

    get moodTier() {
      return getMoodTier(this.mood);
    }

    get isAngry() {
      return this.mood <= -51;
    }

    get isGrumpy() {
      return this.mood > -51 && this.mood <= -1;
    }

    get isAnnoyed() {
      return this.mood <= -1;
    }

    get isHappy() {
      return this.mood >= 51;
    }

    get angerIntensity() {
      return Math.max(0, Math.min(1, -this.mood / 100));
    }

    changeMood(delta) {
      this.mood = Math.max(-100, Math.min(100, this.mood + delta));
      if (delta < -10) this.mouthOpen = 3.6;
    }

    centerWorld() {
      return { x: this.x + this.cx, y: this.y + this.cy - 18 };
    }

    pickWaypoint() {
      this.targetX = 50 + Math.random() * Math.max(120, window.innerWidth - this.winW - 50);
      this.targetY = 60 + Math.random() * Math.max(140, window.innerHeight - this.winH - 60);
    }

    turnToward(targetAngle, maxStep = 0.16) {
      const diff = ((targetAngle - this.angle + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      this.angle = Math.abs(diff) <= maxStep ? targetAngle : this.angle + (diff > 0 ? maxStep : -maxStep);
    }

    bindEvents() {
      this.el.addEventListener("pointermove", (e) => {
        if (this.state === "grabbed") {
          const dx = e.clientX - this.lastMouseX;
          this.lastMouseX = e.clientX;
          if (Math.abs(dx) > 6) this.changeMood(-0.85);
          this.dragHistory.push({ x: e.clientX, y: e.clientY, t: performance.now() });
          if (this.dragHistory.length > 6) this.dragHistory.shift();
          this.swayVel = Math.max(-14, Math.min(14, this.swayVel - dx * 0.45));
          if (Math.abs(dx) > 1.5) this.turnToward(dx > 0 ? 0 : Math.PI, 0.14);
          this.x = e.clientX - this.cx;
          this.y = e.clientY - 74;
          return;
        }
        if (["thrown", "leave_screen", "fight_chase", "fighting"].includes(this.state)) return;
        if (!this.lastHover) {
          this.lastHover = { x: e.offsetX, y: e.offsetY };
          return;
        }
        const dist = Math.hypot(e.offsetX - this.lastHover.x, e.offsetY - this.lastHover.y);
        this.lastHover = { x: e.offsetX, y: e.offsetY };
        if (dist > 1.5 && dist < 38) {
          this.petRubAccum += dist;
          if (this.petRubAccum >= 24) {
            this.petRubAccum = 0;
            this.happyTimer = 55;
            this.petSquish = 1;
            this.changeMood(8);
            if (["wander", "peek_hold"].includes(this.state)) {
              this.pauseFrames = Math.max(this.pauseFrames, 24);
            }
          }
        }
      });

      this.el.addEventListener("pointerdown", (e) => {
        if (e.button === 2) {
          e.preventDefault();
          this.mgr.openContextMenu(e.clientX, e.clientY, this);
          return;
        }
        if (e.button !== 0 || this.state === "leave_screen") return;
        this.cancelFight(70);
        this.releasePullTask();
        this.targetSeed = null;
        this.state = "grabbed";
        this.lastMouseX = e.clientX;
        this.swayVel = 0;
        this.changeMood(-12);
        this.dragHistory = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
        this.x = e.clientX - this.cx;
        this.y = e.clientY - 74;
        this.el.setPointerCapture(e.pointerId);
      });

      this.el.addEventListener("pointerup", () => {
        if (this.state !== "grabbed") return;
        let vx = 0;
        let vy = 0;
        if (this.dragHistory.length >= 2) {
          const p0 = this.dragHistory[0];
          const p1 = this.dragHistory[this.dragHistory.length - 1];
          const dt = Math.max(16, p1.t - p0.t) / 16.67;
          vx = ((p1.x - p0.x) / dt) * 0.4;
          vy = ((p1.y - p0.y) / dt) * 0.4;
        }
        const spd = Math.hypot(vx, vy);
        if (spd > 6) {
          if (spd > 36) {
            vx = (vx / spd) * 36;
            vy = (vy / spd) * 36;
          }
          this.throwVx = vx;
          this.throwVy = vy;
          this.throwVz = Math.min(12, spd * 0.35);
          this.throwBounces = 0;
          this.state = "thrown";
          this.mouthOpen = 4;
          this.changeMood(-(22 + Math.min(24, spd * 0.8)));
        } else {
          this.state = "landing";
          this.pickWaypoint();
        }
      });

      this.el.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        this.mgr.openContextMenu(e.clientX, e.clientY, this);
      });
    }

    startPeekCompanion() {
      const side = Math.random() < 0.5 ? "left" : "right";
      this.peekSide = side;
      this.y = 140 + Math.random() * Math.max(120, window.innerHeight - 260);
      if (side === "left") {
        this.x = -136;
        this.targetX = -24;
        this.angle = 0;
      } else {
        this.x = window.innerWidth + 10;
        this.targetX = window.innerWidth - 118;
        this.angle = Math.PI;
      }
      this.peekStartX = this.x;
      this.peekProgress = 0;
      this.targetY = this.y;
      this.state = "peek_in";
    }

    startLeaveScreen() {
      this.cancelFight(0);
      this.releasePullTask();
      this.targetSeed = null;
      const side = ["left", "right", "top", "bottom"][Math.floor(Math.random() * 4)];
      if (side === "left") this.targetX = -165;
      else if (side === "right") this.targetX = window.innerWidth + 35;
      else if (side === "top") this.targetY = -165;
      else this.targetY = window.innerHeight + 35;
      this.state = "leave_screen";
    }

    canJoinFight() {
      return ["wander", "run", "sit", "hop", "fly"].includes(this.state) && !this.fightPartner && this.fightCooldown <= 0 && !this.paused;
    }

    startFightWith(partner) {
      this.releasePullTask();
      this.targetSeed = null;
      this.fightPartner = partner;
      this.state = "fight_chase";
      this.fightTimer = 155;
      this.fightPhase = 0;
      this.mouthOpen = 3.2;
    }

    cancelFight(cooldown = 60) {
      const partner = this.fightPartner;
      this.fightPartner = null;
      this.fightCooldown = Math.max(this.fightCooldown, cooldown);
      if (["fight_chase", "fighting"].includes(this.state)) {
        this.state = "wander";
        this.liftZ = 0;
        this.mouthOpen = 0;
        this.pickWaypoint();
      }
      if (partner && partner.fightPartner === this) {
        partner.fightPartner = null;
        partner.fightCooldown = Math.max(partner.fightCooldown, cooldown);
        if (["fight_chase", "fighting"].includes(partner.state)) {
          partner.state = "wander";
          partner.liftZ = 0;
          partner.mouthOpen = 0;
          partner.pickWaypoint();
        }
      }
    }

    noticeSeed(seed) {
      if (["grabbed", "thrown", "eat_seed", "leave_screen"].includes(this.state)) return;
      this.cancelFight(40);
      this.releasePullTask();
      this.targetSeed = seed;
      this.state = "chase_seed";
      this.mouthOpen = 2.8;
    }

    isBusy() {
      return [
        "peek_in", "peek_hold", "grabbed", "thrown", "go_to_edge", "grab_offscreen",
        "drag_in", "steal_cursor", "eat_seed", "leave_screen", "fight_chase", "fighting"
      ].includes(this.state);
    }

    releasePullTask() {
      this.activeCard = null;
      this.reservedRect = null;
      this.pendingSpec = null;
    }

    pickActivity() {
      if (this.mgr.phaseLevel >= 3) {
        const prankProb = Math.min(0.85, 0.08 + this.angerIntensity * 0.72);
        if (this.hijackCooldown <= 0 && !this.mgr.isCursorHijacked() && Math.random() < prankProb) {
          this.state = "chase_cursor";
          this.activityTimer = 180;
          this.hijackFly = Math.random() < (this.isAnnoyed ? 0.6 : 0.4);
          return;
        }
      }
      const w = { ...this.persona.weights };
      if (this.isAngry) { w.sit = 0.02; w.run += 0.35; w.fly += 0.2; }
      else if (this.isGrumpy) { w.sit *= 0.45; w.run += 0.16; }
      else if (this.isHappy) { w.hop += 0.22; w.fly += 0.1; }
      else { w.sit += 0.16; }

      const act = pickWeighted(w);
      if (act === "sit") { this.state = "sit"; this.activityTimer = 90 + Math.random() * 95; }
      else if (act === "run") { this.state = "run"; this.activityTimer = 60 + Math.random() * 55; this.pickWaypoint(); }
      else if (act === "hop") {
        this.state = "hop";
        this.hopProgress = 0;
        this.pickWaypoint();
        const ang = Math.atan2(this.targetY - this.y, this.targetX - this.x);
        this.angle = ang;
        this.hopVx = Math.cos(ang) * 3.8;
        this.hopVy = Math.sin(ang) * 3.8;
        this.mouthOpen = 2.6;
      } else { this.state = "fly"; this.activityTimer = 95 + Math.random() * 80; this.pickWaypoint(); }
    }

    startPullSequence(kind = null, immediateOffscreen = false) {
      if (this.isBusy() && !immediateOffscreen) return;
      this.cancelFight(30);
      const chosenKind = kind || (this.mgr.phaseLevel <= 2 ? ["note", "photo"][Math.floor(Math.random() * 2)] : ["note", "photo", "math"][Math.floor(Math.random() * 3)]);
      const spec = chosenKind === "math"
        ? { w: 280, h: 196, kind: "math" }
        : chosenKind === "photo"
          ? { w: 220, h: 185, kind: "photo", angry: this.isAnnoyed }
          : { w: 230, h: 150, kind: "note", ...JOKES[Math.floor(Math.random() * JOKES.length)] };

      const slot = this.mgr.findScreenSlot(spec.w, spec.h);
      this.pullKind = chosenKind;
      this.pendingSpec = spec;
      this.dropX = slot.x;
      this.dropY = slot.y;
      this.edgeSide = slot.side;
      this.pullStyle = this.isAngry ? "run" : this.persona.pullStyles[Math.floor(Math.random() * this.persona.pullStyles.length)];
      this.reservedRect = { x1: slot.x, y1: slot.y, x2: slot.x + spec.w, y2: slot.y + spec.h };

      if (slot.side === "left") { this.targetX = -136; this.targetY = slot.y - 24; }
      else if (slot.side === "right") { this.targetX = window.innerWidth + 10; this.targetY = slot.y - 24; }
      else if (slot.side === "top") { this.targetX = slot.x + spec.w * 0.5 - this.cx; this.targetY = -140; }
      else { this.targetX = slot.x + spec.w * 0.5 - this.cx; this.targetY = window.innerHeight + 10; }

      if (immediateOffscreen) {
        this.x = this.targetX;
        this.y = this.targetY;
        this.offscreenGrabWait = 4;
        this.state = "grab_offscreen";
        this.syncEl();
      } else {
        this.state = "go_to_edge";
        this.pauseFrames = 0;
      }
    }

    update(step) {
      if (this.paused) return;
      const maxW = window.innerWidth;
      const maxH = window.innerHeight;

      if (this.hijackCooldown > 0) this.hijackCooldown = Math.max(0, this.hijackCooldown - step);
      if (this.fightCooldown > 0) this.fightCooldown = Math.max(0, this.fightCooldown - step);
      if (this.happyTimer > 0) this.happyTimer = Math.max(0, this.happyTimer - step);
      if (this.petSquish > 0.01) this.petSquish *= Math.pow(0.8, step);
      else this.petSquish = 0;

      this.fxParticles = this.fxParticles
        .map((p) => ({ ...p, x: p.x + p.vx * step, y: p.y + p.vy * step, life: p.life - step }))
        .filter((p) => p.life > 0);

      if (this.isAnnoyed) this.angryPulse += (0.24 + this.angerIntensity * 0.2) * step;
      if (this.mgr.phaseLevel < 5 && this.mood < 0) {
        this.mood = Math.min(0, this.mood + (this.state === "sit" ? 0.09 : 0.025) * step);
      }
      this.sitAmount += ((this.state === "sit" ? 1 : 0) - this.sitAmount) * (1 - Math.pow(0.82, step));

      if (this.state === "peek_in") {
        this.peekProgress = Math.min(1, this.peekProgress + 0.032 * step);
        const ease = 1 - Math.pow(1 - this.peekProgress, 3);
        this.x = this.peekStartX + (this.targetX - this.peekStartX) * ease;
        this.walkPhase += 0.25 * step;
        if (this.peekProgress >= 1) {
          this.state = "peek_hold";
          this.peekTimer = 55;
          this.mgr.spawnNoteCard(
            this.peekSide === "left" ? 86 : Math.max(30, maxW - 310),
            Math.max(40, Math.min(maxH - 200, this.y - 20)),
            { title: "Hi Friend! - Duck", text: `Quack! I'm ${this.name}.\nPet me or right-click to rename!` }
          );
        }
        this.syncEl();
        return;
      }

      if (this.state === "peek_hold") {
        this.peekTimer -= step;
        if (this.peekTimer <= 0) {
          this.state = "enter";
          this.targetX = this.peekSide === "left" ? 120 : Math.max(80, maxW - 250);
          this.targetY = this.y;
        }
        this.syncEl();
        return;
      }

      if (this.state === "leave_screen") {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 12) {
          this.mgr.removeExtraDuck(this);
          return;
        }
        this.turnToward(Math.atan2(dy, dx), 0.22 * step);
        this.liftZ += (26 - this.liftZ) * (1 - Math.pow(0.85, step));
        this.wingOpen += (1 - this.wingOpen) * (1 - Math.pow(0.78, step));
        this.wingPhase += 0.65 * step;
        this.x += (dx / dist) * 5.6 * step;
        this.y += (dy / dist) * 5.6 * step;
        this.syncEl();
        return;
      }

      if (this.state === "fight_chase" || this.state === "fighting") {
        const p = this.fightPartner;
        if (!p || !this.mgr.ducks.includes(p) || p.fightPartner !== this) {
          this.cancelFight(40);
          return;
        }
        const cw = this.centerWorld();
        const pw = p.centerWorld();
        const dx = pw.x - cw.x;
        const dy = pw.y - cw.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const ux = dx / dist;
        const uy = dy / dist;

        this.turnToward(Math.atan2(dy, dx), 0.36 * step);
        this.wingOpen = 0.95;
        this.wingPhase += 1.15 * step;
        this.walkPhase += 0.95 * step;
        this.mouthOpen = 3.5;

        if (this.state === "fight_chase") {
          if (dist <= 68) {
            this.state = "fighting";
            this.fightTimer = 110;
            p.state = "fighting";
            p.fightTimer = 110;
            p.fightPhase = Math.PI;
          } else {
            this.x = Math.max(10, Math.min(maxW - this.winW - 10, this.x + ux * 6.5 * this.speedFactor * step));
            this.y = Math.max(10, Math.min(maxH - this.winH - 10, this.y + uy * 6.5 * this.speedFactor * step));
            this.liftZ = Math.abs(Math.sin(this.walkPhase * 0.5)) * 7.5;
          }
        } else {
          const prevCyc = this.fightPhase % (Math.PI * 2);
          this.fightPhase += 0.38 * step;
          const cyc = this.fightPhase % (Math.PI * 2);
          let desiredDist = 62;
          if (cyc < 0.85 * Math.PI) {
            desiredDist = 66;
            this.liftZ = Math.abs(Math.sin(cyc * 2.4)) * 4.5;
          } else if (cyc < 1.38 * Math.PI) {
            desiredDist = 24;
            const strikeT = (cyc - 0.85 * Math.PI) / (0.53 * Math.PI);
            this.liftZ = Math.sin(strikeT * Math.PI) * 20;
          } else {
            desiredDist = 60;
            this.liftZ = 6;
          }
          const radial = (dist - desiredDist) * 0.25;
          this.x = Math.max(12, Math.min(maxW - this.winW - 12, this.x + ux * radial * step));
          this.y = Math.max(12, Math.min(maxH - this.winH - 12, this.y + uy * radial * step));

          if (prevCyc < 1.05 * Math.PI && cyc >= 1.05 * Math.PI) {
            const hx = this.cx + Math.cos(this.angle) * 24;
            const hy = this.cy - 24 - this.liftZ * 0.35;
            this.fxParticles.push({
              kind: "impact",
              label: ["BONK!", "POW!", "WHACK!", "QUACK!"][Math.floor(Math.random() * 4)],
              x: hx,
              y: hy - 10,
              vx: (Math.random() - 0.5) * 1.4,
              vy: -1.7,
              life: 18
            });
          } else {
            this._fightFxAcc += step;
            if (this._fightFxAcc >= 8) {
              this._fightFxAcc -= 8;
              this.fxParticles.push({
                kind: "feather",
                x: this.cx + (Math.random() - 0.5) * 24,
                y: this.cy - 18,
                vx: (Math.random() - 0.5) * 3,
                vy: -1.5 - Math.random(),
                life: 16
              });
            }
          }
          this.fightTimer -= step;
          if (this.fightTimer <= 0) this.cancelFight(90);
        }
        this.syncEl();
        return;
      }

      if (this.state === "chase_seed") {
        const s = this.targetSeed;
        if (!s || !s.alive || (s.state === "being_eaten" && s.eaterDuck !== this)) {
          this.targetSeed = null;
          this.state = "wander";
          this.pickWaypoint();
          this.syncEl();
          return;
        }
        const sw = s.centerWorld();
        const dx = sw.x - (this.x + this.cx);
        const dy = sw.y - (this.y + this.cy - 10);
        const dist = Math.hypot(dx, dy);
        this.turnToward(Math.atan2(dy, dx), 0.26 * step);
        this.wingOpen = 0.55;
        this.wingPhase += 0.65 * step;
        this.mouthOpen = 2.6;
        if (dist < 34 && s.state !== "held") {
          s.state = "being_eaten";
          s.eaterDuck = this;
          this.state = "eat_seed";
          this.eatTimer = 34;
          this.eatMoodPerStep = (s.wasPlayerHandled ? 60 : 30) / 34;
          this.happyTimer = 75;
          this.liftZ = 0;
        } else {
          const spd = 6.2 * this.speedFactor * step;
          this.x += (dx / Math.max(1, dist)) * spd;
          this.y += (dy / Math.max(1, dist)) * spd;
          this.walkPhase += 0.78 * step;
        }
        this.syncEl();
        return;
      }

      if (this.state === "eat_seed") {
        this.peckPhase += 0.65 * step;
        this.mouthOpen = 1.2 + Math.abs(Math.sin(this.peckPhase)) * 2.4;
        this.changeMood(this.eatMoodPerStep * step);
        this._eatParticleAcc += step;
        if (this._eatParticleAcc >= 5) {
          this._eatParticleAcc -= 5;
          this.fxParticles.push({
            kind: "crumb",
            x: this.cx + Math.cos(this.angle) * 24,
            y: this.cy - 4,
            vx: (Math.random() - 0.5) * 3.5,
            vy: -1.8,
            life: 16
          });
        }
        this.eatTimer -= step;
        if (this.eatTimer <= 0) {
          this.targetSeed = null;
          this.peckPhase = 0;
          this.mouthOpen = 0;
          this.state = this.isAnnoyed ? "wander" : "sit";
          this.activityTimer = 75;
        }
        this.syncEl();
        return;
      }

      if (this.state === "grabbed") {
        this.changeMood(-0.22 * step);
        this.liftZ += (22 - this.liftZ) * (1 - Math.pow(0.7, step));
        this.wingOpen = 1;
        this.wingPhase += 0.95 * step;
        this.wigglePhase += 0.6 * step;
        this.swayVel = (this.swayVel - this.swayX * 0.24 * step) * Math.pow(0.8, step);
        this.swayX += this.swayVel * step;
        this.mouthOpen = 2.6;
        this.syncEl();
        return;
      }

      if (this.state === "thrown") {
        this.wingOpen = 1;
        this.wingPhase += 1.05 * step;
        this.angle += (this.throwVx >= 0 ? 0.3 : -0.3) * step;
        this.x += this.throwVx * step;
        this.y += this.throwVy * step;
        this.throwVx *= Math.pow(0.97, step);
        this.throwVy = this.throwVy * Math.pow(0.97, step) + 0.55 * step;
        this.liftZ = Math.max(0, this.liftZ + this.throwVz * step);
        this.throwVz -= 0.85 * step;

        let bounced = false;
        if (this.x < 6) { this.x = 6; this.throwVx = Math.abs(this.throwVx) * 0.72; bounced = true; }
        else if (this.x > maxW - this.winW - 6) { this.x = maxW - this.winW - 6; this.throwVx = -Math.abs(this.throwVx) * 0.72; bounced = true; }
        if (this.y < 6) { this.y = 6; this.throwVy = Math.abs(this.throwVy) * 0.72; bounced = true; }
        else if (this.y > maxH - this.winH - 6) { this.y = maxH - this.winH - 6; this.throwVy = -Math.abs(this.throwVy) * 0.65; bounced = true; }
        if (bounced) {
          this.throwBounces += 1;
          this.changeMood(-7);
        }

        if ((Math.hypot(this.throwVx, this.throwVy) < 2.2 && this.liftZ <= 0.5) || this.throwBounces >= 5) {
          this.state = "landing";
          this.pickWaypoint();
        }
        this.syncEl();
        return;
      }

      if (this.state === "landing") {
        this.liftZ *= Math.pow(0.72, step);
        this.wingOpen *= Math.pow(0.78, step);
        this.swayX *= Math.pow(0.7, step);
        this.mouthOpen *= Math.pow(0.75, step);
        if (this.liftZ < 0.8) {
          this.liftZ = this.wingOpen = this.swayX = this.mouthOpen = 0;
          this.state = "wander";
        }
        this.syncEl();
        return;
      }

      if (this.state === "chase_cursor" || this.state === "steal_cursor") {
        const ptr = this.mgr.pointerPos;
        const dx = ptr.x - (this.x + this.cx);
        const dy = ptr.y - (this.y + this.cy - 28 - this.liftZ);
        const dist = Math.hypot(dx, dy);
        if (this.hijackFly) {
          this.liftZ += (24 - this.liftZ) * (1 - Math.pow(0.8, step));
          this.wingOpen = 1;
          this.wingPhase += 0.68 * step;
        }
        if (this.state === "chase_cursor" && dist < 28) {
          this.state = "steal_cursor";
          this.hijackTimer = 110 + this.angerIntensity * 140;
          this.hijackCooldown = 320;
          const ang = Math.random() * Math.PI * 2;
          const spd = 3.8 + this.angerIntensity * 2.5;
          this.hijackVx = Math.cos(ang) * spd;
          this.hijackVy = Math.sin(ang) * spd;
        } else if (this.state === "chase_cursor") {
          this.turnToward(Math.atan2(dy, dx), 0.24 * step);
          const spd = (4.8 + this.angerIntensity * 2.5) * step;
          this.x += (dx / Math.max(1, dist)) * spd;
          this.y += (dy / Math.max(1, dist)) * spd;
          this.walkPhase += 0.7 * step;
          this.activityTimer -= step;
          if (this.activityTimer <= 0) this.state = "wander";
        } else {
          this.x += this.hijackVx * step;
          this.y += this.hijackVy * step;
          if (this.x < 40 || this.x > maxW - this.winW - 40) this.hijackVx *= -1;
          if (this.y < 40 || this.y > maxH - this.winH - 40) this.hijackVy *= -1;
          this.turnToward(Math.atan2(this.hijackVy, this.hijackVx), 0.22 * step);
          this.hijackTimer -= step;
          if (this.hijackTimer <= 0) {
            if (this.mgr.phaseLevel < 5) this.changeMood(12);
            this.state = this.hijackFly ? "landing" : "wander";
            this.pickWaypoint();
          }
        }
        this.syncEl();
        return;
      }

      if (this.state === "enter") {
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 10) {
          this.state = "wander";
          this.pauseFrames = 20;
          this.pickWaypoint();
        } else {
          this.turnToward(Math.atan2(dy, dx), 0.16 * step);
          this.x += (dx / dist) * 2.5 * this.speedFactor * step;
          this.y += (dy / dist) * 2.5 * this.speedFactor * step;
          this.walkPhase += 0.34 * step;
        }
      } else if (this.state === "wander") {
        this.liftZ *= Math.pow(0.75, step);
        this.wingOpen *= Math.pow(0.82, step);
        this.mouthOpen *= Math.pow(0.82, step);

        if (this.mgr.phaseLevel >= 3 && this.mgr.cards.length < this.mgr.maxCardsOnScreen) {
          if (this.nextPullTimer > 0) this.nextPullTimer -= step;
          else {
            const scale = Math.max(0.45, 1 - (this.mgr.phaseLevel - 2) * 0.15);
            this.nextPullTimer = (460 + Math.random() * 340) * scale;
            this.startPullSequence();
            this.syncEl();
            return;
          }
        }

        if (this.pauseFrames > 0) {
          this.pauseFrames -= step;
          if (this.pauseFrames <= 0) {
            if (Math.random() < 0.65) {
              this.pickActivity();
              this.syncEl();
              return;
            }
            this.pickWaypoint();
          }
        } else {
          const dx = this.targetX - this.x;
          const dy = this.targetY - this.y;
          if (Math.hypot(dx, dy) < 12) this.pauseFrames = 25 + Math.random() * 40;
          else {
            this.turnToward(Math.atan2(dy, dx), 0.15 * step);
            const spd = (2.6 + this.angerIntensity * 1.5 + (this.isHappy ? 0.35 : 0)) * this.speedFactor * step;
            this.x += Math.cos(this.angle) * spd;
            this.y += Math.sin(this.angle) * spd;
            this.walkPhase += (0.36 + this.angerIntensity * 0.2) * step;
          }
        }
      } else if (this.state === "sit") {
        this.liftZ *= Math.pow(0.75, step);
        this.wingOpen *= Math.pow(0.8, step);
        this.activityTimer -= step;
        if (this.activityTimer <= 0 || this.isAngry) {
          this.state = "wander";
          this.pickWaypoint();
        }
      } else if (this.state === "run") {
        this.wingOpen = 0.35;
        this.wingPhase += 0.45 * step;
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        if (Math.hypot(dx, dy) < 16) this.pickWaypoint();
        else {
          this.turnToward(Math.atan2(dy, dx), 0.22 * step);
          const spd = (5.4 + this.angerIntensity * 1.3) * this.speedFactor * step;
          this.x += Math.cos(this.angle) * spd;
          this.y += Math.sin(this.angle) * spd;
          this.walkPhase += 0.75 * step;
        }
        this.activityTimer -= step;
        if (this.activityTimer <= 0) { this.state = "wander"; this.pauseFrames = 20; }
      } else if (this.state === "hop") {
        this.hopProgress += 0.055 * step;
        if (this.hopProgress >= 1) {
          this.hopProgress = this.liftZ = this.wingOpen = this.mouthOpen = 0;
          this.state = "wander";
          this.pauseFrames = 18;
        } else {
          const arc = Math.sin(this.hopProgress * Math.PI);
          this.liftZ = arc * 26;
          this.wingOpen = arc * 0.75;
          this.wingPhase += 0.55 * step;
          this.x = Math.max(10, Math.min(maxW - this.winW - 10, this.x + this.hopVx * step));
          this.y = Math.max(10, Math.min(maxH - this.winH - 10, this.y + this.hopVy * step));
        }
      } else if (this.state === "fly") {
        this.liftZ += (38 - this.liftZ) * (1 - Math.pow(0.86, step));
        this.wingOpen = 1;
        this.wingPhase += 0.62 * step;
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        if (Math.hypot(dx, dy) < 24) this.pickWaypoint();
        else {
          this.turnToward(Math.atan2(dy, dx), 0.12 * step);
          const spd = 4.4 * this.speedFactor * step;
          this.x += Math.cos(this.angle) * spd;
          this.y += Math.sin(this.angle) * spd;
        }
        this.activityTimer -= step;
        if (this.activityTimer <= 0) { this.state = "landing"; this.pickWaypoint(); }
      } else if (this.state === "go_to_edge") {
        if (this.pullStyle === "fly") {
          this.liftZ += (28 - this.liftZ) * (1 - Math.pow(0.82, step));
          this.wingOpen = 1;
          this.wingPhase += 0.65 * step;
        }
        const spd = (this.pullStyle === "fly" ? 4.6 : this.pullStyle === "run" ? 5.0 : 3.2) * this.speedFactor * step;
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 8) {
          this.x = this.targetX;
          this.y = this.targetY;
          this.offscreenGrabWait = 8;
          this.state = "grab_offscreen";
        } else {
          this.turnToward(Math.atan2(dy, dx), 0.22 * step);
          this.x += (dx / dist) * spd;
          this.y += (dy / dist) * spd;
          this.walkPhase += 0.48 * step;
        }
      } else if (this.state === "grab_offscreen") {
        this.offscreenGrabWait -= step;
        if (this.offscreenGrabWait <= 0 && this.pendingSpec) {
          const sp = this.pendingSpec;
          let sx = sp.x || this.dropX;
          let sy = sp.y || this.dropY;
          if (this.edgeSide === "left") { this.angle = Math.PI; sx = this.x + 42 - sp.w; sy = this.dropY; }
          else if (this.edgeSide === "right") { this.angle = 0; sx = this.x + 102; sy = this.dropY; }
          else if (this.edgeSide === "top") { this.angle = Math.PI * 0.5; sx = this.dropX; sy = this.y + 66 - sp.h; }
          else { this.angle = -Math.PI * 0.5; sx = this.dropX; sy = this.y + 104; }

          this.activeCard = this.mgr.spawnPulledSpec(sp, sx, sy, this);
          this.pullPhase = 0;
          this.state = "drag_in";
        }
      } else if (this.state === "drag_in") {
        this.pullPhase += 0.25 * step;
        this.mouthOpen = 2;
        const tug = (2.4 + Math.max(0, Math.sin(this.pullPhase)) * 1.8) * step;
        const obj = this.activeCard;
        let reached = true;
        if (this.edgeSide === "left") {
          this.angle = Math.PI;
          this.x += tug;
          if (obj) { obj.setPos(this.x + 42 - obj.w, obj.y); reached = obj.x >= this.dropX; }
        } else if (this.edgeSide === "right") {
          this.angle = 0;
          this.x -= tug;
          if (obj) { obj.setPos(this.x + 102, obj.y); reached = obj.x <= this.dropX; }
        } else if (this.edgeSide === "top") {
          this.angle = Math.PI * 0.5;
          this.y += tug;
          if (obj) { obj.setPos(obj.x, this.y + 66 - obj.h); reached = obj.y >= this.dropY; }
        } else {
          this.angle = -Math.PI * 0.5;
          this.y -= tug;
          if (obj) { obj.setPos(obj.x, this.y + 104); reached = obj.y <= this.dropY; }
        }
        if (reached) {
          const wasFlying = this.liftZ > 4;
          this.releasePullTask();
          this.state = wasFlying ? "landing" : "wander";
          this.pickWaypoint();
        }
      }

      this.syncEl();
    }

    syncEl() {
      this.el.style.left = `${this.x}px`;
      this.el.style.top = `${this.y}px`;
    }

    proj(fwd, right, z, fx, fy, rx, ry, sway) {
      return {
        x: this.cx + fwd * fx + right * rx + sway,
        y: this.cy + (fwd * fy + right * ry) * 0.58 - z
      };
    }

    draw() {
      const fx = Math.cos(this.angle);
      const fy = Math.sin(this.angle);
      const rx = -fy;
      const ry = fx;
      const tier = this.moodTier;
      const isGrabbed = ["grabbed", "thrown"].includes(this.state);
      const isFighting = this.state === "fighting";
      const isEating = this.state === "eat_seed";
      const isRunning = ["run", "chase_cursor", "chase_seed", "fight_chase", "fighting"].includes(this.state);
      const isFlying = this.liftZ > 5;
      const isMoving = !this.paused && (["enter", "peek_in", "run", "go_to_edge", "drag_in", "chase_cursor", "steal_cursor", "chase_seed", "fight_chase", "fighting"].includes(this.state) || (this.state === "wander" && this.pauseFrames <= 0));

      const wiggle = isGrabbed ? Math.sin(this.wigglePhase) * 5.5 + this.swayX * 0.65 : (isFighting ? Math.sin(this.fightPhase * 6) * 2 : 0);
      const bob = isMoving ? Math.abs(Math.sin(this.walkPhase)) * (isRunning ? 2.8 : 2.0) : 0;
      const zBase = Math.max(0, this.liftZ + bob - (this.sitAmount * 6.5 + this.petSquish * 3.8));
      const shScale = Math.max(0.45, 1 - this.liftZ / 65);

      const peckDip = isEating ? ((Math.sin(this.peckPhase) * 0.5 + 0.5) * 14) : 0;
      const peckFwd = isEating ? ((Math.sin(this.peckPhase) * 0.5 + 0.5) * 7) : 0;

      const tail = this.proj(-17, 0, zBase + 14, fx, fy, rx, ry, wiggle * 1.15);
      const rear = this.proj(-8, 0, zBase + 12, fx, fy, rx, ry, wiggle);
      const mid = this.proj(0, 0, zBase + 12, fx, fy, rx, ry, wiggle * 0.85);
      const chest = this.proj(8, 0, zBase + 14, fx, fy, rx, ry, wiggle * 0.65);
      const neck = this.proj(10 + peckFwd * 0.4, 0, zBase + 16 - peckDip * 0.3, fx, fy, rx, ry, wiggle * 0.45);
      const headFwd = 14 + peckFwd;
      const headZ = zBase + 30 - peckDip - this.petSquish * 2.5;
      const head = this.proj(headFwd, 0, headZ, fx, fy, rx, ry, isGrabbed ? wiggle * 0.25 : 0);

      const beakTip = this.proj(headFwd + 14, 0, headZ - 2.5, fx, fy, rx, ry, 0);
      const beakL = this.proj(headFwd + 6, -4.2, headZ - 1.5, fx, fy, rx, ry, 0);
      const beakR = this.proj(headFwd + 6, 4.2, headZ - 1.5, fx, fy, rx, ry, 0);

      const outCol = tier === "angry" || isFighting ? "#dc2626" : tier === "grumpy" ? "#f97316" : "#64748b";
      const fillCol = tier === "angry" || isFighting ? "#ffe4e6" : tier === "grumpy" ? "#fff7ed" : "#ffffff";

      let legsSvg = "";
      if (this.sitAmount < 0.75) {
        for (const [side, off] of [[-1, 0], [1, Math.PI]]) {
          const hip = this.proj(1, side * 5.5, zBase + 7, fx, fy, rx, ry, wiggle * 0.85);
          let foot;
          if (isGrabbed) {
            const kick = Math.sin(this.wigglePhase * 1.55 + off) * 9.5;
            foot = { x: hip.x + side * 4 + kick, y: hip.y + 13 };
          } else if (isFlying) {
            foot = this.proj(-8, side * 4.5, Math.max(2, zBase - 2), fx, fy, rx, ry, 0);
          } else {
            const stride = isMoving ? Math.sin(this.walkPhase + off) * (isRunning ? 8.5 : 6.8) : 0;
            const stepZ = isMoving ? Math.max(0, Math.cos(this.walkPhase + off)) * 4 : 0;
            foot = this.proj(stride, side * 6, stepZ, fx, fy, rx, ry, 0);
          }
          const lCol = side === -1 ? "#ea580c" : "#f97316";
          legsSvg += `<line x1="${hip.x.toFixed(1)}" y1="${hip.y.toFixed(1)}" x2="${foot.x.toFixed(1)}" y2="${foot.y.toFixed(1)}" stroke="${lCol}" stroke-width="3" stroke-linecap="round" />`;
        }
      }

      const renderWing = (side) => {
        const flap = this.wingOpen > 0.05 ? Math.sin(this.wingPhase) : 0;
        const spread = this.wingOpen * (9.5 + flap * 2.5);
        const lift = this.wingOpen * (flap * 13.5 + 3);
        const sh = this.proj(2, side * 10.2, zBase + 14.5, fx, fy, rx, ry, wiggle * 0.85);
        const wMid = this.proj(-2, side * (12.2 + spread * 0.75), zBase + 13 + lift * 0.6, fx, fy, rx, ry, wiggle * 0.85);
        const wTip = this.proj(-11, side * (10.5 + spread * 1.25), zBase + 12 + lift, fx, fy, rx, ry, wiggle * 0.85);
        const wBack = this.proj(-9, side * 9, zBase + 11.5, fx, fy, rx, ry, wiggle * 0.85);
        return `<polygon points="${sh.x.toFixed(1)},${sh.y.toFixed(1)} ${wMid.x.toFixed(1)},${wMid.y.toFixed(1)} ${wTip.x.toFixed(1)},${wTip.y.toFixed(1)} ${wBack.x.toFixed(1)},${wBack.y.toFixed(1)}" fill="${fillCol}" stroke="${outCol}" stroke-width="1.4" />`;
      };

      const bodySvg = `
        <ellipse cx="${tail.x.toFixed(1)}" cy="${tail.y.toFixed(1)}" rx="6.5" ry="5" fill="${fillCol}" stroke="${outCol}" stroke-width="1.4" />
        <ellipse cx="${rear.x.toFixed(1)}" cy="${rear.y.toFixed(1)}" rx="12.5" ry="10.5" fill="${fillCol}" stroke="${outCol}" stroke-width="1.4" />
        <ellipse cx="${mid.x.toFixed(1)}" cy="${mid.y.toFixed(1)}" rx="13.5" ry="11" fill="${fillCol}" stroke="${outCol}" stroke-width="1.4" />
        <ellipse cx="${chest.x.toFixed(1)}" cy="${chest.y.toFixed(1)}" rx="11" ry="9.5" fill="${fillCol}" stroke="${outCol}" stroke-width="1.4" />
        <line x1="${neck.x.toFixed(1)}" y1="${neck.y.toFixed(1)}" x2="${head.x.toFixed(1)}" y2="${head.y.toFixed(1)}" stroke="${outCol}" stroke-width="14" stroke-linecap="round" />
        <line x1="${neck.x.toFixed(1)}" y1="${neck.y.toFixed(1)}" x2="${head.x.toFixed(1)}" y2="${head.y.toFixed(1)}" stroke="${fillCol}" stroke-width="11.2" stroke-linecap="round" />
        <ellipse cx="${head.x.toFixed(1)}" cy="${head.y.toFixed(1)}" rx="9.2" ry="8.8" fill="${fillCol}" stroke="${outCol}" stroke-width="1.4" />
      `;

      const beakSvg = `
        ${this.mouthOpen > 0.6 ? `<polygon points="${beakL.x.toFixed(1)},${(beakL.y + this.mouthOpen * 0.6).toFixed(1)} ${beakTip.x.toFixed(1)},${(beakTip.y + this.mouthOpen).toFixed(1)} ${beakR.x.toFixed(1)},${(beakR.y + this.mouthOpen * 0.6).toFixed(1)}" fill="#ea580c" stroke="#c2410c" stroke-width="1" />` : ""}
        <polygon points="${beakL.x.toFixed(1)},${beakL.y.toFixed(1)} ${beakTip.x.toFixed(1)},${beakTip.y.toFixed(1)} ${beakR.x.toFixed(1)},${beakR.y.toFixed(1)}" fill="#f97316" stroke="#c2410c" stroke-width="1" />
      `;

      let eyesSvg = "";
      const showHappy = isEating || (!isFighting && (tier === "happy" || (this.happyTimer > 0 && !this.isAnnoyed)));
      for (const side of [-1, 1]) {
        const eye = this.proj(headFwd + 2.8, side * 4.8, headZ + 2, fx, fy, rx, ry, 0);
        if (showHappy) {
          eyesSvg += `<path d="M${(eye.x - 2.6).toFixed(1)},${eye.y.toFixed(1)} Q${eye.x.toFixed(1)},${(eye.y - 3.2).toFixed(1)} ${(eye.x + 2.6).toFixed(1)},${eye.y.toFixed(1)}" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round" />`;
        } else if (tier === "angry" || isFighting) {
          eyesSvg += `<circle cx="${eye.x.toFixed(1)}" cy="${eye.y.toFixed(1)}" r="2.1" fill="#0f172a" />`;
          eyesSvg += `<line x1="${(eye.x - side * 2.5).toFixed(1)}" y1="${(eye.y - 5.2).toFixed(1)}" x2="${(eye.x + side * 2.2).toFixed(1)}" y2="${(eye.y - 2.8).toFixed(1)}" stroke="#dc2626" stroke-width="2.1" />`;
        } else if (tier === "grumpy") {
          eyesSvg += `<ellipse cx="${eye.x.toFixed(1)}" cy="${(eye.y + 0.5).toFixed(1)}" rx="2" ry="1.4" fill="#0f172a" />`;
          eyesSvg += `<line x1="${(eye.x - side * 2).toFixed(1)}" y1="${(eye.y - 3.8).toFixed(1)}" x2="${(eye.x + side * 1.8).toFixed(1)}" y2="${(eye.y - 2.6).toFixed(1)}" stroke="#c2410c" stroke-width="1.6" />`;
        } else {
          eyesSvg += `<circle cx="${eye.x.toFixed(1)}" cy="${eye.y.toFixed(1)}" r="2" fill="#0f172a" />`;
        }
      }

      let fxSvg = "";
      for (const p of this.fxParticles) {
        if (p.kind === "impact") {
          fxSvg += `
            <ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="21" ry="9.5" fill="#fef08a" stroke="#dc2626" stroke-width="1.5" />
            <text x="${p.x.toFixed(1)}" y="${(p.y + 3).toFixed(1)}" text-anchor="middle" fill="#b91c1c" font-size="8.5" font-weight="800" font-family="Segoe UI, sans-serif">${p.label}</text>
          `;
        } else if (p.kind === "crumb") {
          fxSvg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.4" fill="#4ade80" />`;
        } else {
          fxSvg += `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="3.4" ry="1.8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1" />`;
        }
      }

      const tagBorder = tier === "angry" ? "#ef4444" : tier === "grumpy" ? "#f97316" : tier === "happy" ? "#22c55e" : "#475569";
      const tagX = Math.max(32, Math.min(this.winW - 32, head.x));
      const tagY = Math.max(12, head.y - 22);
      const tagW = Math.max(38, this.name.length * 6.2 + 10);

      this.svg.innerHTML = `
        <ellipse cx="${this.cx}" cy="${this.cy + 6}" rx="${(17 * shScale).toFixed(1)}" ry="${(8 * shScale).toFixed(1)}" fill="#94a3b8" opacity="0.65" />
        ${legsSvg}
        ${renderWing(-1)}
        ${fy < -0.25 ? beakSvg + bodySvg + eyesSvg : bodySvg + beakSvg + eyesSvg}
        ${renderWing(1)}
        ${fxSvg}
        <rect x="${(tagX - tagW * 0.5).toFixed(1)}" y="${(tagY - 8).toFixed(1)}" width="${tagW.toFixed(1)}" height="14" rx="7" fill="#0f172a" stroke="${tagBorder}" stroke-width="1.2" />
        <text x="${tagX.toFixed(1)}" y="${(tagY + 2).toFixed(1)}" text-anchor="middle" fill="#f8fafc" font-size="8" font-weight="700" font-family="Segoe UI, sans-serif">${this.name}</text>
      `;
    }

    destroy() {
      this.cancelFight(0);
      this.releasePullTask();
      this.el.remove();
    }
  }

  class BebekContentEngine {
    constructor() {
      this.enabled = false; // default MATI, hanya nyala jika web mengirim Start Focus + bebek
      this._raf = null;
      this.phaseLevel = 1;
      this.autoPhaseTimer = AUTO_PHASE_INTERVAL_SECONDS;
      this.maxCardsOnScreen = Math.max(6, Math.min(12, Math.floor((window.innerWidth * window.innerHeight) / 130000)));
      this.ducks = [];
      this.seeds = [];
      this.cards = [];
      this.pointerPos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
      this._fightTimer = 65;
      this._lastTs = performance.now();

      this.host = document.createElement("div");
      this.host.id = "bebek-extension-root";
      Object.assign(this.host.style, {
        position: "fixed",
        inset: "0",
        pointerEvents: "none",
        zIndex: "2147483647",
        overflow: "hidden",
        display: "none"
      });
      document.documentElement.appendChild(this.host);

      this.menuEl = document.createElement("div");
      Object.assign(this.menuEl.style, {
        position: "fixed",
        display: "none",
        background: "#1e293b",
        color: "#f8fafc",
        border: "1px solid #475569",
        borderRadius: "8px",
        padding: "6px",
        fontFamily: '"Segoe UI", system-ui, sans-serif',
        fontSize: "12px",
        pointerEvents: "auto",
        boxShadow: "0 10px 25px rgba(0,0,0,0.35)",
        minWidth: "170px"
      });
      this.host.appendChild(this.menuEl);

      window.addEventListener("pointermove", (e) => {
        this.pointerPos = { x: e.clientX, y: e.clientY };
      }, { passive: true });

      window.addEventListener("resize", () => {
        this.maxCardsOnScreen = Math.max(6, Math.min(12, Math.floor((window.innerWidth * window.innerHeight) / 130000)));
      });

      window.addEventListener("click", (e) => {
        if (!this.menuEl.contains(e.target)) this.hideContextMenu();
      });

      this.bindStorageAndMessages();
      this.init();
    }

    async init() {
      const data = await chrome.storage.local.get([STORAGE_KEY, OVERRIDE_KEY]);
      this.applyOverride(data[STORAGE_KEY], data[OVERRIDE_KEY]);
    }

    bindStorageAndMessages() {
      // Satu-satunya sumber status: chrome.storage (ditulis dari halaman web kontrol / popup)
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "local") return;
        if (!changes[STORAGE_KEY] && !changes[OVERRIDE_KEY]) return;
        chrome.storage.local.get([STORAGE_KEY, OVERRIDE_KEY], (res) => {
          this.applyOverride(res[STORAGE_KEY], res[OVERRIDE_KEY]);
        });
      });
    }

    applyOverride(saved, override) {
      if (override === "on") this.applyEnabled(true);
      else if (override === "off") this.applyEnabled(false);
      else this.applyEnabled(Boolean(saved && saved.enabled));
    }

    applyEnabled(enabled) {
      enabled = Boolean(enabled);
      if (enabled === this.enabled) return;
      this.enabled = enabled;
      if (enabled) this.startup();
      else this.shutdown();
    }

    startup() {
      this.phaseLevel = 1;
      this.autoPhaseTimer = AUTO_PHASE_INTERVAL_SECONDS;
      this._fightTimer = 65;
      this.host.style.display = "block";
      this.applyPhaseVisuals();
      this.setDuckCount(1, false);
      this.ducks[0].startPeekCompanion();
      this._lastTs = performance.now();
      if (this._raf) cancelAnimationFrame(this._raf);
      this._raf = requestAnimationFrame((t) => this.loop(t));
    }

    shutdown() {
      if (this._raf) cancelAnimationFrame(this._raf);
      this._raf = null;
      this.hideContextMenu();
      [...this.ducks].forEach((d) => d.destroy());
      [...this.seeds].forEach((s) => s.destroy());
      [...this.cards].forEach((c) => c.remove());
      this.ducks = [];
      this.seeds = [];
      this.cards = [];
      this.phaseLevel = 1;
      document.documentElement.style.filter = "";
      this.host.style.display = "none";
    }

    isCursorHijacked() {
      return this.ducks.some((d) => ["chase_cursor", "steal_cursor"].includes(d.state));
    }

    pickUniqueName() {
      const used = new Set(this.ducks.map((d) => d.name.toLowerCase()));
      const avail = DEFAULT_DUCK_NAMES.filter((n) => !used.has(n.toLowerCase()));
      if (avail.length > 0) return avail[Math.floor(Math.random() * avail.length)];
      return `Bebek ${this.ducks.length + 1}`;
    }

    setDuckCount(count, forceAngry = false) {
      const target = Math.max(1, Math.min(8, count));
      while (this.ducks.filter((d) => d.state !== "leave_screen").length < target) {
        const isFirst = this.ducks.length === 0;
        const name = isFirst ? "Kwek" : this.pickUniqueName();
        const sides = ["left", "right", "top", "bottom"];
        const side = sides[Math.floor(Math.random() * sides.length)];
        const mood = forceAngry ? -Math.floor(65 + Math.random() * 36) : null;
        this.ducks.push(new DuckAgent(this, name, isFirst, side, mood));
      }
      const active = this.ducks.filter((d) => d.state !== "leave_screen");
      while (active.length > target && active.length > 1) {
        const extra = active.pop();
        if (!extra.isPrimary) extra.startLeaveScreen();
      }
    }

    removeExtraDuck(duck) {
      if (!duck.isPrimary) {
        duck.destroy();
        this.ducks = this.ducks.filter((d) => d !== duck);
      }
    }

    triggerAutoPull(kind) {
      if (this.cards.length >= this.maxCardsOnScreen) return;
      const active = this.ducks.filter((d) => d.state !== "leave_screen");
      if (active.length === 0) return;
      const idle = active.filter((d) => !d.isBusy());
      const chosen = idle.length > 0 ? idle[Math.floor(Math.random() * idle.length)] : active[Math.floor(Math.random() * active.length)];
      chosen.cancelFight(30);
      chosen.releasePullTask();
      chosen.state = "wander";
      chosen.startPullSequence(kind, true);
    }

    setPhaseLevel(lv) {
      this.phaseLevel = Math.max(1, Math.min(8, Number(lv) || 1));
      this.autoPhaseTimer = AUTO_PHASE_INTERVAL_SECONDS;
      this.applyPhaseVisuals();
      const isChaos = this.phaseLevel >= 5;
      this.setDuckCount(this.phaseLevel, isChaos);
      if (isChaos) {
        this.ducks.forEach((d) => {
          if (d.state !== "leave_screen") d.mood = -Math.floor(65 + Math.random() * 36);
        });
        this._fightTimer = 20;
        setTimeout(() => { if (this.enabled) this.triggerDuckFight(false); }, 450);
      }
      if (this.phaseLevel === 3) {
        this.triggerAutoPull("math");
      } else if (this.phaseLevel === 4) {
        this.triggerAutoPull("photo");
      } else if (this.phaseLevel >= 5) {
        this.triggerAutoPull(null);
      }
    }

    applyPhaseVisuals() {
      const grayMap = { 1: 0, 2: 0.3, 3: 0.6, 4: 0.85, 5: 1, 6: 1, 7: 1, 8: 1 };
      const g = grayMap[this.phaseLevel] || 0;
      document.documentElement.style.filter = g > 0 ? `grayscale(${g})` : "";
    }

    dropSeedNow() {
      if (this.seeds.length >= 3) return;
      const seed = new SeedItem(this);
      this.seeds.push(seed);
      this.alertDucksForSeed(seed);
    }

    alertDucksForSeed(seed) {
      this.ducks.forEach((d) => {
        if (d.state !== "leave_screen") d.noticeSeed(seed);
      });
    }

    triggerDuckFight(force = false) {
      const active = this.ducks.filter((d) => d.state !== "leave_screen");
      if (active.length < 2) return;
      const cands = force ? active.filter((d) => !["grabbed", "thrown", "leave_screen"].includes(d.state)) : active.filter((d) => d.canJoinFight());
      if (cands.length < 2) return;
      const [d1, d2] = cands;
      if (force) {
        d1.mood = Math.min(d1.mood, -75);
        d2.mood = Math.min(d2.mood, -75);
      }
      d1.startFightWith(d2);
      d2.startFightWith(d1);
    }

    findScreenSlot(w, h) {
      const mx = 36;
      const my = 44;
      const maxX = Math.max(mx + 20, window.innerWidth - w - mx);
      const maxY = Math.max(my + 20, window.innerHeight - h - 60);
      const x = mx + Math.random() * (maxX - mx);
      const y = my + Math.random() * (maxY - my);
      const side = x < window.innerWidth * 0.5 ? "left" : "right";
      return { x, y, side };
    }

    spawnNoteCard(x, y, spec) {
      return this.createCard(x, y, spec.w || 230, spec.h || 150, spec.title || "Note", spec.text.replace(/\n/g, "<br>"), [
        { label: "Close", onClick: (c) => c.remove() }
      ]);
    }

    spawnPulledSpec(sp, x, y, ownerDuck) {
      if (sp.kind === "math") {
        const item = QUIZ_BANK[Math.floor(Math.random() * QUIZ_BANK.length)];
        return this.createCard(
          x,
          y,
          sp.w,
          sp.h,
          `🧠 ${item.subject} Quiz`,
          `<strong>${item.q}</strong><div style="font-size:11px;color:#64748b;margin-top:4px;">Pick A or B to close</div>`,
          [
            {
              label: `A. ${item.a}`,
              onClick: (card, err) => {
                if (item.correct === "A") { ownerDuck.changeMood(15); card.remove(); }
                else { err.textContent = "Wrong! Duck gets angrier!"; ownerDuck.changeMood(-35); }
              }
            },
            {
              label: `B. ${item.b}`,
              onClick: (card, err) => {
                if (item.correct === "B") { ownerDuck.changeMood(15); card.remove(); }
                else { err.textContent = "Wrong! Duck gets angrier!"; ownerDuck.changeMood(-35); }
              }
            }
          ],
          "#4f46e5"
        );
      }
      if (sp.kind === "photo") {
        const badge = sp.angry ? "💢 Angry Duck Snap" : "🦆 Chill Duck Snap";
        const accent = sp.angry ? "#ef4444" : "#38bdf8";
        return this.createCard(
          x,
          y,
          sp.w,
          sp.h,
          badge,
          `<div style="text-align:center;font-size:40px;line-height:1.2;padding:6px 0;">${sp.angry ? "🤬🦆" : "😎🦆"}</div><div style="text-align:center;color:#475569;font-size:11px;">${ownerDuck.name} • Mood ${Math.round(ownerDuck.mood)}</div>`,
          [{ label: "Close", onClick: (c) => c.remove() }],
          accent
        );
      }
      return this.spawnNoteCard(x, y, sp);
    }

    createCard(x, y, w, h, title, htmlBody, buttons, borderColor = "#64748b") {
      const card = {
        x,
        y,
        w,
        h,
        el: document.createElement("div"),
        setPos(nx, ny) {
          this.x = nx;
          this.y = ny;
          this.el.style.left = `${nx}px`;
          this.el.style.top = `${ny}px`;
        },
        remove() {
          this.el.remove();
          engine.cards = engine.cards.filter((c) => c !== this);
        }
      };
      const engine = this;
      Object.assign(card.el.style, {
        position: "fixed",
        left: `${x}px`,
        top: `${y}px`,
        width: `${w}px`,
        minHeight: `${h}px`,
        background: "#ffffff",
        color: "#0f172a",
        border: `2px solid ${borderColor}`,
        borderRadius: "10px",
        padding: "10px 12px",
        boxShadow: "0 12px 28px rgba(0,0,0,0.28)",
        pointerEvents: "auto",
        fontFamily: '"Segoe UI", system-ui, sans-serif',
        fontSize: "12px",
        boxSizing: "border-box"
      });

      const hdr = document.createElement("div");
      hdr.style.cssText = "font-weight:700;margin-bottom:6px;cursor:move;display:flex;justify-content:space-between;";
      hdr.textContent = title;

      let dragOff = null;
      hdr.addEventListener("pointerdown", (e) => {
        dragOff = { x: e.clientX - card.x, y: e.clientY - card.y };
        hdr.setPointerCapture(e.pointerId);
      });
      hdr.addEventListener("pointermove", (e) => {
        if (!dragOff) return;
        card.setPos(e.clientX - dragOff.x, e.clientY - dragOff.y);
      });
      hdr.addEventListener("pointerup", () => { dragOff = null; });

      const body = document.createElement("div");
      body.style.marginBottom = "8px";
      body.innerHTML = htmlBody;

      const err = document.createElement("div");
      err.style.cssText = "font-size:11px;color:#dc2626;font-weight:700;margin-bottom:6px;";

      const row = document.createElement("div");
      row.style.cssText = "display:flex;gap:6px;";
      buttons.forEach((b) => {
        const btn = document.createElement("button");
        btn.textContent = b.label;
        btn.style.cssText = "flex:1;padding:6px 8px;border:none;border-radius:6px;background:#4f46e5;color:#fff;font-weight:700;cursor:pointer;font-size:11px;";
        btn.addEventListener("click", () => b.onClick(card, err));
        row.appendChild(btn);
      });

      card.el.append(hdr, body, err, row);
      this.host.appendChild(card.el);
      this.cards.push(card);
      return card;
    }

    openContextMenu(x, y, duck) {
      this.menuEl.innerHTML = "";
      const info = document.createElement("div");
      info.style.cssText = "padding:4px 8px;color:#94a3b8;font-size:11px;border-bottom:1px solid #334155;margin-bottom:4px;";
      info.textContent = `${duck.name} • Mood ${Math.round(duck.mood)} • P${this.phaseLevel}`;
      this.menuEl.appendChild(info);

      const addItem = (label, fn) => {
        const item = document.createElement("div");
        item.textContent = label;
        item.style.cssText = "padding:6px 8px;border-radius:6px;cursor:pointer;";
        item.addEventListener("mouseenter", () => { item.style.background = "#334155"; });
        item.addEventListener("mouseleave", () => { item.style.background = "transparent"; });
        item.addEventListener("click", () => { fn(); this.hideContextMenu(); });
        this.menuEl.appendChild(item);
      };

      addItem("✏️ Rename Duck", () => {
        const nextName = prompt("Rename duck (max 14 chars):", duck.name);
        if (nextName && nextName.trim()) {
          duck.name = nextName.trim().slice(0, 14);
        }
      });
      addItem("🌱 Drop Seed", () => this.dropSeedNow());
      addItem("🧠 Pull Quiz", () => duck.startPullSequence("math"));
      addItem("⚔️ Trigger Fight", () => this.triggerDuckFight(true));
      addItem("▶ Next Phase (+1 🦆)", () => this.setPhaseLevel(this.phaseLevel + 1));
      addItem("◀ Prev Phase (-1 🦆)", () => this.setPhaseLevel(this.phaseLevel - 1));

      this.menuEl.style.left = `${Math.min(window.innerWidth - 190, Math.max(8, x))}px`;
      this.menuEl.style.top = `${Math.min(window.innerHeight - 210, Math.max(8, y))}px`;
      this.menuEl.style.display = "block";
    }

    hideContextMenu() {
      this.menuEl.style.display = "none";
    }

    loop(now = performance.now()) {
      if (!this.enabled) { this._raf = null; return; }
      const dt = Math.min(0.05, Math.max(0.004, (now - this._lastTs) / 1000));
      this._lastTs = now;
      const step = dt / 0.04;

      if (this.enabled) {
        if (this.phaseLevel < MAX_AUTO_PHASE_LEVEL) {
          this.autoPhaseTimer -= dt;
          if (this.autoPhaseTimer <= 0) {
            this.setPhaseLevel(this.phaseLevel + 1);
          }
        }

        this._fightTimer -= step;
        if (this._fightTimer <= 0) {
          this._fightTimer = this.phaseLevel >= 5 ? 45 + Math.random() * 35 : 110 + Math.random() * 60;
          if (Math.random() < (this.phaseLevel >= 5 ? 0.72 : 0.3)) {
            this.triggerDuckFight(false);
          }
        }

        for (const s of [...this.seeds]) {
          s.update(step);
          s.draw();
        }
        for (const d of [...this.ducks]) {
          d.update(step);
          d.draw();
        }
      }

      this._raf = requestAnimationFrame((t) => this.loop(t));
    }
  }

  // =========================================================
  // KONTROL DARI WEB (Halaman3.html)
  // Tambahkan domain webmu ke daftar ini jika sudah online.
  // =========================================================
  const CONTROL_HOSTNAMES = ["localhost", "127.0.0.1"];

  function isControlPage() {
    return location.protocol === "file:" || CONTROL_HOSTNAMES.includes(location.hostname);
  }

  if (isControlPage()) {
    window.addEventListener("message", async (event) => {
      const msg = event.data;
      if (event.source !== window || !msg || msg.source !== "PAWFOCUS_WEB" || msg.type !== "SYNC_PET") return;

      const p = msg.payload || {};
      const duckOn = Boolean(p.sessionActive) && String(p.pet || "").toLowerCase() === "bebek";
      const next = {
        enabled: duckOn,
        sessionStartTs: duckOn ? (Number(p.sessionStartTs) || Date.now()) : 0,
        controlUrl: location.href.split("#")[0]
      };

      try {
        const res = await chrome.storage.local.get([STORAGE_KEY, OVERRIDE_KEY]);
        const prev = res[STORAGE_KEY] || {};
        const shouldClearOverride = duckOn && prev.enabled !== true && res[OVERRIDE_KEY] != null;
        if (prev.enabled === next.enabled && prev.sessionStartTs === next.sessionStartTs && prev.controlUrl === next.controlUrl && !shouldClearOverride) return;
        const patch = { [STORAGE_KEY]: next };
        if (duckOn && prev.enabled !== true) patch[OVERRIDE_KEY] = null;
        await chrome.storage.local.set(patch);
      } catch (_e) {}
    });

    // Minta web mengirim ulang status (kalau web terbuka lebih dulu dari ekstensi)
    window.postMessage({ source: "PAWFOCUS_EXT", type: "EXT_READY" }, "*");
  }

  new BebekContentEngine();
})();
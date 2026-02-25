/* ════════════════════════════════════════════════
   HAPPY 2ND MONTHSARY – Number Sequence Game
   Numbers fly around. Tap 1→17 in order.
   Each correct tap reveals the matching letter.
   script.js
════════════════════════════════════════════════ */

// ── Target phrase & letter mapping ──────────────
const TARGET         = "HAPPY 2ND MONTHSARY";
const LETTERS        = TARGET.split("").filter(c => c !== " ");
// H-A-P-P-Y = 5, 2-N-D = 3, M-O-N-T-H-S-A-R-Y = 9  → total = 17
const TOTAL          = LETTERS.length; // 17

let caughtCount = 0; // next number she must tap = caughtCount + 1

/* ─────────────────────────────────────────────
   BACKGROUND SONG  ★ change filename below ★
──────────────────────────────────────────────*/
const bgMusic = new Audio("IMAGES/2nd.mp3"); // ← put your MP3 filename here
bgMusic.loop   = false;  // play once only
bgMusic.volume = 0.75;   // 0.0 – 1.0

/* ─────────────────────────────────────────────
   BUILD SLOTS (word groups, hidden letters)
──────────────────────────────────────────────*/
function buildSlots() {
  const row   = document.getElementById("cup-label-row");
  const words = TARGET.split(" ");
  let si = 0;

  words.forEach((word, wi) => {
    const group = document.createElement("div");
    group.className = "word-group";

    word.split("").forEach(() => {
      const div = document.createElement("div");
      div.className = "letter-slot";
      div.id = `slot-${si}`;
      si++;
      group.appendChild(div);
    });

    row.appendChild(group);

    if (wi < words.length - 1) {
      const gap = document.createElement("div");
      gap.style.width = "10px";
      row.appendChild(gap);
    }
  });
}

/* ─────────────────────────────────────────────
   NEXT NUMBER DISPLAY
──────────────────────────────────────────────*/
function updateNextDisplay() {
  const el = document.getElementById("next-display");
  if (caughtCount < TOTAL) {
    el.textContent = caughtCount + 1;
  } else {
    el.textContent = "🎉";
  }
}

/* ─────────────────────────────────────────────
   BACKGROUND SPARKS
──────────────────────────────────────────────*/
function spawnSparks() {
  const container = document.getElementById("bg-particles");
  for (let i = 0; i < 30; i++) {
    const s = document.createElement("div");
    s.className = "spark";
    s.style.left = Math.random() * 100 + "vw";
    s.style.top  = Math.random() * 100 + "vh";
    s.style.width = s.style.height = (Math.random() * 5 + 3) + "px";
    s.style.animationDuration = (Math.random() * 3 + 2) + "s";
    s.style.animationDelay    = (Math.random() * 4) + "s";
    container.appendChild(s);
  }
}

/* ─────────────────────────────────────────────
   FLYING NUMBERS  (physics bounce)
──────────────────────────────────────────────*/
const fliers = [];

function spawnFliers() {
  const field       = document.getElementById("letters-field");
  const W           = window.innerWidth;
  const H           = window.innerHeight;
  const SAFE_BOTTOM = 160;

  for (let num = 1; num <= TOTAL; num++) {
    const el = document.createElement("div");
    el.className   = "fly-letter";
    el.textContent = num;
    el.dataset.num = num;

    const x = 36 + Math.random() * (W - 90);
    const y = 90 + Math.random() * (H - SAFE_BOTTOM - 130);

    const speed = 1.6 + Math.random() * 2.2;
    const angle = Math.random() * Math.PI * 2;

    el.style.left = x + "px";
    el.style.top  = y + "px";

    const numVal = num;
    el.addEventListener("click",      () => onNumberClick(numVal));
    el.addEventListener("touchstart", (e) => { e.preventDefault(); onNumberClick(numVal); }, { passive: false });

    field.appendChild(el);
    fliers.push({
      el, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      num: numVal,
      caught: false
    });
  }
}

// Physics loop
let lastTime = null;
function physicsLoop(ts) {
  if (!lastTime) lastTime = ts;
  const dt = Math.min((ts - lastTime) / 16, 3);
  lastTime = ts;

  const W = window.innerWidth;
  const H = window.innerHeight;
  const SAFE_BOTTOM = 165;
  const R = 28;

  fliers.forEach(f => {
    if (f.caught) return;

    f.x += f.vx * dt;
    f.y += f.vy * dt;

    if (f.x < R)      { f.x = R;           f.vx =  Math.abs(f.vx); }
    if (f.x > W - R)  { f.x = W - R;       f.vx = -Math.abs(f.vx); }
    if (f.y < 80)     { f.y = 80;          f.vy =  Math.abs(f.vy); }
    if (f.y > H - SAFE_BOTTOM - R) {
      f.y = H - SAFE_BOTTOM - R;
      f.vy = -Math.abs(f.vy);
    }

    f.vx += (Math.random() - 0.5) * 0.07;
    f.vy += (Math.random() - 0.5) * 0.07;

    const spd = Math.hypot(f.vx, f.vy);
    if (spd > 3.5) { f.vx *= 3.5 / spd; f.vy *= 3.5 / spd; }
    if (spd < 0.7) { f.vx *= 1.3; f.vy *= 1.3; }

    f.el.style.left = (f.x - R) + "px";
    f.el.style.top  = (f.y - R) + "px";
  });

  requestAnimationFrame(physicsLoop);
}

/* ─────────────────────────────────────────────
   CLICK HANDLER – must tap numbers in order
──────────────────────────────────────────────*/
function onNumberClick(num) {
  const fier = fliers.find(f => f.num === num && !f.caught);
  if (!fier) return;

  const expected = caughtCount + 1;

  if (num !== expected) {
    // Wrong number – flash red
    fier.el.classList.remove("wrong-flash");
    void fier.el.offsetWidth;
    fier.el.classList.add("wrong-flash");
    fier.el.addEventListener("animationend", () => fier.el.classList.remove("wrong-flash"), { once: true });
    return;
  }

  // ✅ Correct number!
  fier.caught = true;
  fier.el.classList.add("caught");

  const revealedLetter = LETTERS[caughtCount];

  showCatchPop(num, revealedLetter, fier.x, fier.y);
  playPop();
  fillSlot(caughtCount, revealedLetter);

  caughtCount++;
  updateNextDisplay();

  if (caughtCount === TOTAL) {
    setTimeout(triggerReveal, 900);
  }
}

/* ─────────────────────────────────────────────
   FILL SLOT with revealed letter
──────────────────────────────────────────────*/
function fillSlot(index, letter) {
  const slot = document.getElementById(`slot-${index}`);
  if (!slot) return;
  slot.textContent = letter;
  slot.classList.add("filled");
}

/* ─────────────────────────────────────────────
   CATCH POP  "+3 → P"  animation
──────────────────────────────────────────────*/
function showCatchPop(num, letter, x, y) {
  const container = document.getElementById("catch-pop");
  const el = document.createElement("div");
  el.className   = "pop-text";
  el.textContent = `${num} → ${letter} ✨`;
  el.style.left  = Math.max(10, x - 40) + "px";
  el.style.top   = (y - 20) + "px";
  container.appendChild(el);
  el.addEventListener("animationend", () => el.remove());
}

/* ─────────────────────────────────────────────
   TRANSITION TO REVEAL  +  PLAY SONG ONCE
──────────────────────────────────────────────*/
function triggerReveal() {
  const s1 = document.getElementById("screen1");
  const s2 = document.getElementById("screen2");
  s1.classList.remove("active");
  setTimeout(() => {
    s2.classList.add("active");
    launchConfetti();

    // ★ Play the song once when the reveal screen appears
    bgMusic.currentTime = 0;
    bgMusic.play().catch(() => {
      // Autoplay blocked on some browsers – attach a one-time click fallback
      const unlock = () => {
        bgMusic.play().catch(() => {});
        document.removeEventListener("click",      unlock);
        document.removeEventListener("touchstart", unlock);
      };
      document.addEventListener("click",      unlock, { once: true });
      document.addEventListener("touchstart", unlock, { once: true });
    });

  }, 500);
}

/* ─────────────────────────────────────────────
   CONFETTI
──────────────────────────────────────────────*/
function launchConfetti() {
  const colors = ["#ff6fa0","#ffb3cc","#fff","#ffd6e7","#ff1493","#ffc0cb","#f9a8d4","#ffe4f0"];
  function burst(count) {
    const ctn = document.getElementById("confetti-container");
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      p.className = "cf";
      p.style.left            = Math.random() * 100 + "vw";
      p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      p.style.width           = (Math.random() * 9 + 5) + "px";
      p.style.height          = (Math.random() * 9 + 5) + "px";
      p.style.borderRadius    = Math.random() > .45 ? "50%" : "2px";
      p.style.animationDuration = (Math.random() * 2.5 + 2) + "s";
      p.style.animationDelay    = (Math.random() * 1.2) + "s";
      ctn.appendChild(p);
      p.addEventListener("animationend", () => p.remove());
    }
  }
  burst(140);
  let n = 0;
  const id = setInterval(() => { burst(70); if (++n >= 4) clearInterval(id); }, 900);
}

/* ─────────────────────────────────────────────
   WEB AUDIO POP (tap feedback)
──────────────────────────────────────────────*/
function playPop() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.connect(g); g.connect(ctx.destination);
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(980, ctx.currentTime + 0.09);
    g.gain.setValueAtTime(0.25, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.start(); osc.stop(ctx.currentTime + 0.18);
  } catch (_) {}
}

/* ─────────────────────────────────────────────
   INIT
──────────────────────────────────────────────*/
window.addEventListener("DOMContentLoaded", () => {
  buildSlots();
  updateNextDisplay();
  spawnSparks();
  spawnFliers();
  requestAnimationFrame(physicsLoop);
});
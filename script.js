// --- Interactive Spring Lanyard Physics + Click to Flip ---
const stage = document.getElementById("lanyardStage");
const rig = document.getElementById("cardRig");
const flipper = document.getElementById("cardFlipper");
const flipBtn = document.getElementById("flipBtn");
const strapMain = document.getElementById("strapMain");
const strapShadow = document.getElementById("strapShadow");
const strapStitch = document.getElementById("strapStitch");

// Posisi diam (relatif terhadap tengah atas stage)
const restX = 0;
let restY = window.innerWidth <= 520 ? 74 : 96;

let x = restX,
  y = restY;
let vx = 0,
  vy = 0;
let dragging = false;
let startPointerX = 0,
  startPointerY = 0;
let dragOffsetX = 0,
  dragOffsetY = 0;
let movedDist = 0;

// Ayunan awal yang lembut
vx = 3.5;

function updateStrap() {
  const stageW = stage.clientWidth;
  const anchorX = stageW / 2;
  const anchorY = 12;

  const cardTopX = anchorX + x;
  const cardTopY = y;

  // Titik kontrol untuk lengkungan tali yang natural
  const ctrlX = anchorX + x * 0.42;
  const ctrlY = (anchorY + cardTopY) * 0.52;

  const d = `M ${anchorX} ${anchorY} Q ${ctrlX} ${ctrlY} ${cardTopX} ${cardTopY}`;
  strapMain.setAttribute("d", d);
  strapStitch.setAttribute("d", d);
  strapShadow.setAttribute(
    "d",
    `M ${anchorX + 3} ${anchorY + 4} Q ${ctrlX + 3} ${ctrlY + 4} ${cardTopX + 3} ${cardTopY + 4}`,
  );
}

function animate() {
  if (!dragging) {
    const stiffness = 0.045;
    const damping = 0.88;
    const ax = (restX - x) * stiffness;
    const ay = (restY - y) * stiffness;
    vx = (vx + ax) * damping;
    vy = (vy + ay) * damping;
    x += vx;
    y += vy;
  }

  const angle = Math.max(-24, Math.min(24, x * 0.14 + vx * 0.6));
  rig.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;
  updateStrap();
  requestAnimationFrame(animate);
}

rig.addEventListener("pointerdown", (e) => {
  if (e.target.closest("a")) return;
  dragging = true;
  movedDist = 0;
  rig.setPointerCapture(e.pointerId);
  startPointerX = e.clientX;
  startPointerY = e.clientY;
  dragOffsetX = e.clientX - x;
  dragOffsetY = e.clientY - y;
  vx = 0;
  vy = 0;
});

rig.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const nextX = e.clientX - dragOffsetX;
  const nextY = e.clientY - dragOffsetY;

  movedDist += Math.hypot(e.clientX - startPointerX, e.clientY - startPointerY);
  startPointerX = e.clientX;
  startPointerY = e.clientY;

  const maxX = window.innerWidth <= 520 ? 110 : 180;
  x = Math.max(-maxX, Math.min(maxX, nextX));
  y = Math.max(36, Math.min(200, nextY));
});

rig.addEventListener("pointerup", (e) => {
  if (!dragging) return;
  dragging = false;
  rig.releasePointerCapture(e.pointerId);

  if (movedDist < 10) {
    flipper.classList.toggle("is-flipped");
  }
});

flipBtn.addEventListener("click", () => {
  flipper.classList.toggle("is-flipped");
  vx += 6;
});

// --- Mood switcher ---
const moodBtns = document.querySelectorAll(".mood-btn");
const moodNote = document.getElementById("moodNote");
moodBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    moodBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    moodNote.textContent = btn.dataset.msg;
  });
});

// --- Mini Cozy Player (visual toggle) ---
const vinylDisc = document.getElementById("vinylDisc");
const playToggleBtn = document.getElementById("playToggleBtn");
const progressFill = document.getElementById("progressFill");
let isPlaying = false;
let progress = 32;
let progressTimer = null;

playToggleBtn.addEventListener("click", () => {
  isPlaying = !isPlaying;
  vinylDisc.classList.toggle("is-playing", isPlaying);
  playToggleBtn.textContent = isPlaying ? "Pause ⏸" : "Play Vibe ▶";

  if (isPlaying) {
    progressTimer = setInterval(() => {
      progress = progress >= 100 ? 0 : progress + 1;
      progressFill.style.width = `${progress}%`;
    }, 350);
  } else {
    clearInterval(progressTimer);
  }
});

// --- Random Little Reminder Quotes ---
const quotes = [
  "“Tetap jadi diri sendiri yang hangat dan ceria. Hal-hal baik sedang pelan-pelan datang menghampiri.”",
  "“Nggak perlu terburu-buru. Bunga juga mekar di waktunya sendiri, dan kamu sedang tumbuh dengan sangat baik.”",
  "“Semoga hari ini ada satu alasan kecil yang bikin kamu senyum lebih lebar dari biasanya.”",
  "“Minum matcha dingin, tarik napas pelan, dan nikmati hal-hal sederhana di sekitar kamu.”",
];
let quoteIdx = 0;
const quoteText = document.getElementById("quoteText");
const nextQuoteBtn = document.getElementById("nextQuoteBtn");

nextQuoteBtn.addEventListener("click", () => {
  quoteIdx = (quoteIdx + 1) % quotes.length;
  quoteText.textContent = quotes[quoteIdx];
});

// --- Scroll Reveal ---
const reveals = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.12 },
);

reveals.forEach((el) => observer.observe(el));

window.addEventListener("resize", () => {
  restY = window.innerWidth <= 520 ? 74 : 96;
  updateStrap();
});
animate();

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
  if (!stage || !strapMain || !strapShadow || !strapStitch) return;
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
  if (rig) {
    rig.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;
  }
  updateStrap();
  requestAnimationFrame(animate);
}

if (rig) {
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

    movedDist += Math.hypot(
      e.clientX - startPointerX,
      e.clientY - startPointerY,
    );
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

    if (movedDist < 10 && flipper) {
      flipper.classList.toggle("is-flipped");
    }
  });
}

if (flipBtn) {
  flipBtn.addEventListener("click", () => {
    if (flipper) flipper.classList.toggle("is-flipped");
    vx += 6;
  });
}

// --- Mood switcher ---
const moodBtns = document.querySelectorAll(".mood-btn");
const moodNote = document.getElementById("moodNote");
moodBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    moodBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    if (moodNote) moodNote.textContent = btn.dataset.msg;
  });
});

// --- Mini Cozy Player (Audio + Playlist + Visual Toggle) ---
const vinylDisc = document.getElementById("vinylDisc");
const playToggleBtn = document.getElementById("playToggleBtn");
const nextTrackBtn = document.getElementById("nextTrackBtn");
const progressFill = document.getElementById("progressFill");
const trackTitle = document.getElementById("trackTitle");
const trackArtist = document.getElementById("trackArtist");
const bgAudio = document.getElementById("bgAudio");

const playlist = [
  {
    title: "Do You Want To Know A Secret - Remastered 2009",
    artist: "The Beatles",
    src: "audio/Do You Want To Know A Secret (Remastered 2009).mp3",
  },
  {
    title: "Soft Afternoon",
    artist: "Lo-fi & Matcha Playlist",
    src: "audio/lagu-2.mp3",
  },
];

let trackIndex = 0;
let isPlaying = false;
let fallbackProgress = 0;
let progressTimer = null;

function stopFallbackProgress() {
  clearInterval(progressTimer);
  progressTimer = null;
}

function startFallbackProgress() {
  stopFallbackProgress();
  progressTimer = setInterval(() => {
    fallbackProgress = fallbackProgress >= 100 ? 0 : fallbackProgress + 0.8;
    if (progressFill) progressFill.style.width = `${fallbackProgress}%`;
  }, 400);
}

function syncPlayerUI(playing) {
  isPlaying = playing;
  if (vinylDisc) vinylDisc.classList.toggle("is-playing", playing);
  if (playToggleBtn)
    playToggleBtn.textContent = playing ? "Pause ⏸" : "Play Vibe ▶";
}

function playCurrentAudio() {
  if (!bgAudio) {
    startFallbackProgress();
    return;
  }

  bgAudio.muted = false;
  bgAudio.volume = 1;

  bgAudio
    .play()
    .then(() => {
      stopFallbackProgress();
    })
    .catch((err) => {
      console.warn("Audio gagal diputar:", err);
      // Tetap jalankan animasi progress jika file belum ada atau diblokir browser
      startFallbackProgress();
    });
}

function loadTrack(index, shouldPlay = false) {
  const item = playlist[index];
  if (trackTitle) trackTitle.textContent = item.title;
  if (trackArtist) trackArtist.textContent = item.artist;
  fallbackProgress = 0;
  if (progressFill) progressFill.style.width = "0%";

  if (bgAudio) {
    const encodedSrc = encodeURI(item.src);
    if (bgAudio.getAttribute("src") !== encodedSrc) {
      bgAudio.src = encodedSrc;
      bgAudio.load();
    }
  }

  if (shouldPlay) {
    syncPlayerUI(true);
    playCurrentAudio();
  } else {
    stopFallbackProgress();
    if (bgAudio) bgAudio.pause();
    syncPlayerUI(false);
  }
}

if (bgAudio) {
  bgAudio.addEventListener("timeupdate", () => {
    if (bgAudio.duration && progressFill) {
      stopFallbackProgress();
      progressFill.style.width = `${(bgAudio.currentTime / bgAudio.duration) * 100}%`;
    }
  });

  bgAudio.addEventListener("ended", () => {
    if (bgAudio.loop) return;
    trackIndex = (trackIndex + 1) % playlist.length;
    loadTrack(trackIndex, true);
  });

  bgAudio.addEventListener("error", () => {
    console.warn(
      "File audio tidak ditemukan/tidak didukung:",
      bgAudio.currentSrc,
    );
  });
}

if (playToggleBtn) {
  playToggleBtn.addEventListener("click", () => {
    if (!isPlaying) {
      syncPlayerUI(true);
      playCurrentAudio();
    } else {
      syncPlayerUI(false);
      stopFallbackProgress();
      if (bgAudio) bgAudio.pause();
    }
  });
}

if (nextTrackBtn) {
  nextTrackBtn.addEventListener("click", () => {
    trackIndex = (trackIndex + 1) % playlist.length;
    loadTrack(trackIndex, isPlaying);
  });
}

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

if (nextQuoteBtn && quoteText) {
  nextQuoteBtn.addEventListener("click", () => {
    quoteIdx = (quoteIdx + 1) % quotes.length;
    quoteText.textContent = quotes[quoteIdx];
  });
}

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

loadTrack(0, false);
animate();

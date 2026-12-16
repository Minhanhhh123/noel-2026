/**
 * Interactive Christmas Tree Website Controller
 * - Places all 4 user photos both on the tree branches and floating/drifting in the starry night sky
 * - Floating frosted wish bubbles around the lower tree (matching TikTok video)
 * - Dark-emerald glassmorphism modal with typewriter Vietnamese greeting ("Chào Công Chúa")
 * - Full-resolution photo lightbox + click sparkle bursts + greeting customizer
 */

(function () {
  /* ========================================================================
     1. USER PHOTOS & DEFAULT WISHES
     ======================================================================== */
  const USER_PHOTOS = [
    {
      src: "images/photo1.jpg",
      caption: "Nụ cười dịu dàng giữa vườn hoa ✨",
    },
    {
      src: "images/photo2.jpg",
      caption: "Mùa đông ấm áp cùng chiếc khăn choàng xinh ❄️",
    },
    {
      src: "images/photo3.jpg",
      caption: "Khoảnh khắc đáng yêu không thể quên ❤️",
    },
    {
      src: "images/photo4.jpg",
      caption: "Giáng sinh an lành và mãi rạng rỡ nhé 🎄",
    },
  ];

  const DEFAULT_GREETING = {
    title: "Chào Công Chúa",
    message:
      "Noel này chẳng ước gì cao sang, chỉ mong những mùa đông sau này, khi gió lạnh ùa về, người nắm chặt tay anh vẫn luôn là em. Chúc em một đêm Giáng sinh ngọt ngào như chính nụ cười của em vậy. Yêu em! ❤️",
  };

  const WISH_BUBBLES = [
    { text: "Merry Christmas 🎄", x: "66%", y: "77%", dur: "4.4s", delay: "0s" },
    { text: "Giáng sinh an lành ❄️", x: "35%", y: "80%", dur: "4.9s", delay: "0.7s" },
    { text: "Chúc em mãi hạnh phúc", heart: true, x: "64%", y: "86%", dur: "5.2s", delay: "1.3s" },
    { text: "Mùa Noel ấm áp ✨", x: "38%", y: "88%", dur: "4.6s", delay: "0.4s" },
  ];

  const STORAGE_KEY = "merry_christmas_greeting_v1";

  function loadGreeting() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.title && saved.message) return saved;
    } catch (_) {
      // ignore storage errors
    }
    return { ...DEFAULT_GREETING };
  }

  function saveGreeting(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // ignore storage errors
    }
  }

  let currentGreeting = loadGreeting();

  /* ========================================================================
     2. DOM REFERENCES
     ======================================================================== */
  const sceneEl = document.getElementById("scene");
  const treeCanvas = document.getElementById("treeCanvas");
  const treePhotosLayer = document.getElementById("treePhotosLayer");
  const floatingPhotosLayer = document.getElementById("floatingPhotosLayer");
  const wishBubblesLayer = document.getElementById("wishBubblesLayer");
  const giftsTrigger = document.getElementById("giftsTrigger");
  const snowPrompt = document.getElementById("snowPrompt");
  const treeWrapper = document.getElementById("treeWrapper");
  const penguinTallEl = document.getElementById("penguinTall");
  const penguinShortEl = document.getElementById("penguinShort");

  const musicBtn = document.getElementById("musicBtn");
  const musicBtnLabel = document.getElementById("musicBtnLabel");

  const replayIntroBtn = document.getElementById("replayIntroBtn");
  const toggleButterfliesBtn = document.getElementById("toggleButterfliesBtn");
  const bloomPhotosBtn = document.getElementById("bloomPhotosBtn");
  const editWishBtn = document.getElementById("editWishBtn");

  // Letter Modal
  const letterModal = document.getElementById("letterModal");
  const letterTitleEl = document.getElementById("letterTitle");
  const letterTextEl = document.getElementById("letterText");
  const closeLetterBtn = document.getElementById("closeLetterBtn");
  const letterActionBtn = document.getElementById("letterActionBtn");

  // Lightbox Modal
  const photoLightbox = document.getElementById("photoLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const closeLightboxBtn = document.getElementById("closeLightboxBtn");
  const prevPhotoBtn = document.getElementById("prevPhotoBtn");
  const nextPhotoBtn = document.getElementById("nextPhotoBtn");

  // Edit Wish Modal
  const editModal = document.getElementById("editModal");
  const closeEditBtn = document.getElementById("closeEditBtn");
  const editWishForm = document.getElementById("editWishForm");
  const inputTitle = document.getElementById("inputTitle");
  const inputMessage = document.getElementById("inputMessage");
  const resetWishBtn = document.getElementById("resetWishBtn");

  /* ========================================================================
     3. RENDER TREE PHOTO ORNAMENTS & FLOATING WISH BUBBLES
     ======================================================================== */
  // Coordinates nestled cleanly inside the Christmas tree silhouette (matching video 13s & 44s)
  const TREE_PHOTO_SLOTS = [
    { left: "48%", top: "40%", rot: "-6deg", dur: "4.2s" },
    { left: "40%", top: "58%", rot: "-9deg", dur: "4.7s" },
    { left: "60%", top: "56%", rot: "8deg", dur: "4.4s" },
    { left: "51%", top: "71%", rot: "4deg", dur: "5.0s" },
  ];

  function renderTreePhotos() {
    treePhotosLayer.innerHTML = "";
    USER_PHOTOS.forEach((photo, idx) => {
      const slot = TREE_PHOTO_SLOTS[idx % TREE_PHOTO_SLOTS.length];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "tree-photo-ornament";
      card.style.left = slot.left;
      card.style.top = slot.top;
      card.style.setProperty("--rot", slot.rot);
      card.style.setProperty("--dur", slot.dur);
      card.style.setProperty("--intro-delay", `${idx * 0.11}s`);
      card.setAttribute("aria-label", `Xem ảnh ${idx + 1}`);
      card.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" loading="eager" />`;
      card.addEventListener("click", (e) => {
        e.stopPropagation();
        spawnSparkles(e.clientX, e.clientY, 12);
        openLightbox(idx);
      });
      treePhotosLayer.appendChild(card);
    });
  }

  function renderWishBubbles() {
    wishBubblesLayer.innerHTML = "";
    WISH_BUBBLES.forEach((item) => {
      const pill = document.createElement("div");
      pill.className = "wish-bubble";
      pill.style.left = item.x;
      pill.style.top = item.y;
      pill.style.setProperty("--bdur", item.dur);
      pill.style.setProperty("--bdelay", item.delay);
      pill.innerHTML = item.heart
        ? `<span>${item.text}</span><span class="heart">❤️</span>`
        : `<span>${item.text}</span>`;
      wishBubblesLayer.appendChild(pill);
    });
  }

  /* ========================================================================
     4. SKY-FLOATING USER PHOTOS (matching video 13s & 44s)
     Each of the 4 photos rises & floats gracefully around the tree in the sky
     ======================================================================== */
  // Target anchor regions framing the Christmas tree on left, upper-left, upper-right, right
  const SKY_SLOTS = [
    { xPct: 0.20, yPct: 0.34, rot: -8, floatAmpY: 16, floatAmpX: 10, phase: 0.0 },
    { xPct: 0.78, yPct: 0.24, rot: 7, floatAmpY: 14, floatAmpX: 12, phase: 1.5 },
    { xPct: 0.16, yPct: 0.67, rot: 6, floatAmpY: 15, floatAmpX: 9, phase: 3.1 },
    { xPct: 0.83, yPct: 0.56, rot: -6, floatAmpY: 18, floatAmpX: 11, phase: 4.5 },
  ];

  const skyPhotoState = [];

  function initSkyPhotos() {
    floatingPhotosLayer.innerHTML = "";
    skyPhotoState.length = 0;

    USER_PHOTOS.forEach((photo, idx) => {
      const slot = SKY_SLOTS[idx % SKY_SLOTS.length];
      const el = document.createElement("div");
      el.className = "sky-photo-card";
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-label", `Mở ảnh ${idx + 1}`);
      el.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" loading="eager" />`;

      const openThis = (e) => {
        e.stopPropagation();
        const rect = el.getBoundingClientRect();
        spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
        openLightbox(idx);
      };

      el.addEventListener("click", openThis);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openThis(e);
        }
      });

      floatingPhotosLayer.appendChild(el);
      skyPhotoState.push({
        el,
        slot,
        idx,
        progress: 0, // 0 = emerging from tree center, 1 = orbiting gently at sky anchor
        delayMs: 350 + idx * 240,
        startTime: performance.now(),
      });
    });
  }

  function triggerPhotoBloom() {
    const now = performance.now();
    skyPhotoState.forEach((item, idx) => {
      item.progress = 0;
      item.delayMs = idx * 180;
      item.startTime = now;
    });
    // Celebratory sparkles from tree center
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.48;
    spawnSparkles(cx, cy, 24);
  }

  function easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
  }

  function updateSkyPhotos(now) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isNarrow = vw < 680;

    // Origin near middle of Christmas tree
    const originX = vw * 0.5;
    const originY = vh * 0.56;

    for (let i = 0; i < skyPhotoState.length; i++) {
      const item = skyPhotoState[i];
      const elapsed = now - item.startTime - item.delayMs;

      if (elapsed < 0) {
        item.el.style.opacity = "0";
        continue;
      }

      const bloomDur = 1450;
      const rawP = Math.min(1, elapsed / bloomDur);
      const eased = easeOutCubic(rawP);

      // Keep photos nicely visible even on narrow mobile screens
      let targetX = vw * item.slot.xPct;
      let targetY = vh * item.slot.yPct;
      if (isNarrow) {
        targetX = item.slot.xPct < 0.5 ? vw * 0.15 : vw * 0.85;
        targetY = vh * (0.22 + Math.floor(i / 2) * 0.36);
      }

      const sec = now * 0.001;
      const swayX = Math.sin(sec * 0.85 + item.slot.phase) * item.slot.floatAmpX * eased;
      const swayY = Math.cos(sec * 1.05 + item.slot.phase) * item.slot.floatAmpY * eased;
      const tilt = item.slot.rot + Math.sin(sec * 0.9 + item.slot.phase) * 3.2;

      const x = originX + (targetX - originX) * eased + swayX;
      const y = originY + (targetY - originY) * eased + swayY;
      const scale = 0.28 + 0.72 * eased;

      item.el.style.opacity = String(Math.min(0.96, rawP * 1.35));
      item.el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${tilt}deg)`;
    }

    requestAnimationFrame(updateSkyPhotos);
  }

  /* ========================================================================
     4B. TWO CUTE PENGUINS (1 TALL + 1 SHORT) RUNNING AROUND THE TREE
     True 3D elliptical orbit: passes behind tree (z-index 1) and across front (z-index 9)
     ======================================================================== */
  const penguins = [
    {
      el: penguinTallEl,
      angleOffset: 0.45,        // Tall penguin leads the playful chase
      waddleSpeed: 0.014,
      waddleTilt: 6.5,
      hopAmp: 5.5,
      jumpHeight: 0,
      jumpVel: 0,
      lastPuffTime: 0,
    },
    {
      el: penguinShortEl,
      angleOffset: -0.08,       // Short chubby penguin scurries right behind!
      waddleSpeed: 0.0195,
      waddleTilt: 8.5,
      hopAmp: 6.5,
      jumpHeight: 0,
      jumpVel: 0,
      lastPuffTime: 0,
    },
  ];

  function spawnPenguinPuff(x, y, facing) {
    const puff = document.createElement("span");
    puff.className = "penguin-puff";
    puff.style.left = `${x}px`;
    puff.style.top = `${y}px`;
    puff.style.setProperty("--px", `${-facing * (10 + Math.random() * 14)}px`);
    document.body.appendChild(puff);
    window.setTimeout(() => puff.remove(), 660);
  }

  function spawnPenguinHearts(x, y) {
    const icons = ["❤️", "💖", "❄️", "✨"];
    for (let i = 0; i < 5; i++) {
      const h = document.createElement("span");
      h.className = "penguin-heart";
      h.textContent = icons[i % icons.length];
      h.style.left = `${x + (Math.random() - 0.5) * 18}px`;
      h.style.top = `${y - 12}px`;
      h.style.setProperty("--hx", `${(Math.random() - 0.5) * 44}px`);
      document.body.appendChild(h);
      window.setTimeout(() => h.remove(), 960);
    }
  }

  penguins.forEach((pg) => {
    if (!pg.el) return;
    pg.el.addEventListener("click", (e) => {
      e.stopPropagation();
      pg.jumpVel = 8.2;
      const rect = pg.el.getBoundingClientRect();
      spawnPenguinHearts(rect.left + rect.width / 2, rect.top + 8);
    });
  });

  function updatePenguins(now) {
    const wrapW = treeWrapper ? treeWrapper.clientWidth : 480;
    const rx = Math.min(255, Math.max(132, wrapW * 0.45));
    const ry = Math.min(30, Math.max(18, wrapW * 0.055));
    const orbitSpeed = 0.00078; // Full cheerful lap around the tree every ~8 seconds

    for (let i = 0; i < penguins.length; i++) {
      const pg = penguins[i];
      if (!pg.el) continue;

      // Counter-clockwise orbit: runs left-to-right across the FRONT, right-to-left BEHIND the tree
      const angle = now * orbitSpeed + pg.angleOffset;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      // x runs from -rx (left) to +rx (right); when sinA > 0 they are in front moving right!
      const x = -cosA * rx;
      // Positive y moves downward closer to viewer; negative moves slightly up behind tree
      const yBase = sinA * ry - 6;

      // Horizontal velocity dx/dt = +sinA * rx * orbitSpeed -> facing right when sinA >= 0
      const facing = sinA >= 0 ? 1 : -1;

      // Perspective depth factor: 0 (far back) -> 1 (closest front)
      const depth = (sinA + 1) * 0.5;
      const scale = 0.72 + depth * 0.34;

      // Cute playful running hop & waddle
      const stepPhase = now * pg.waddleSpeed + i * 2.1;
      const waddle = Math.sin(stepPhase) * pg.waddleTilt;
      const runBounce = -Math.abs(Math.sin(stepPhase)) * pg.hopAmp;

      // Interactive excited click-jump physics
      if (pg.jumpHeight > 0 || pg.jumpVel > 0) {
        pg.jumpHeight += pg.jumpVel;
        pg.jumpVel -= 0.55;
        if (pg.jumpHeight < 0) {
          pg.jumpHeight = 0;
          pg.jumpVel = 0;
        }
      }

      // True front/back z-index sorting relative to .tree-canvas (z-index: 2) & .tree-base (z-index: 6)
      const isInFront = sinA >= -0.06;
      pg.el.style.zIndex = isInFront ? (i === 0 ? "9" : "10") : "1";

      const y = yBase + runBounce - pg.jumpHeight;
      pg.el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, 0) scale(${scale}) scaleX(${facing}) rotate(${waddle}deg)`;

      // Occasional little snow puffs kicked up behind feet when running across the front snow
      if (isInFront && !sceneEl.classList.contains("is-intro") && now - pg.lastPuffTime > 420 + i * 110) {
        pg.lastPuffTime = now;
        const rect = pg.el.getBoundingClientRect();
        if (rect.width > 0) {
          spawnPenguinPuff(
            rect.left + rect.width * (facing > 0 ? 0.28 : 0.72),
            rect.bottom - 4,
            facing
          );
        }
      }
    }

    requestAnimationFrame(updatePenguins);
  }

  /* ========================================================================
     5. DARK-EMERALD TYPEWRITER LETTER MODAL (matching video 8s-11s)
     ======================================================================== */
  let typewriterTimer = null;

  function openLetterModal() {
    letterTitleEl.textContent = currentGreeting.title;
    letterTextEl.textContent = "";
    letterTextEl.classList.add("is-typing");

    sceneEl.classList.add("is-blurred");
    letterModal.classList.add("is-open");
    letterModal.setAttribute("aria-hidden", "false");

    if (typewriterTimer) clearInterval(typewriterTimer);
    const chars = Array.from(currentGreeting.message);
    let idx = 0;

    typewriterTimer = window.setInterval(() => {
      if (idx >= chars.length) {
        clearInterval(typewriterTimer);
        typewriterTimer = null;
        letterTextEl.classList.remove("is-typing");
        return;
      }
      letterTextEl.textContent += chars[idx];
      idx += 1;
    }, 34);
  }

  function closeLetterModal(bloomAfter = true) {
    if (typewriterTimer) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
    letterTextEl.classList.remove("is-typing");
    letterModal.classList.remove("is-open");
    letterModal.setAttribute("aria-hidden", "true");
    sceneEl.classList.remove("is-blurred");

    if (bloomAfter) {
      // Just like the TikTok video (11s -> 13s): photos bloom out around the tree after reading!
      window.setTimeout(triggerPhotoBloom, 180);
    }
  }

  /* ========================================================================
     6. FULL-SIZE PHOTO LIGHTBOX
     ======================================================================== */
  let currentLightboxIdx = 0;

  function renderLightboxPhoto() {
    const item = USER_PHOTOS[currentLightboxIdx];
    lightboxImg.src = item.src;
    lightboxCaption.textContent = `${item.caption} (${currentLightboxIdx + 1}/${USER_PHOTOS.length})`;
  }

  function openLightbox(idx) {
    currentLightboxIdx = idx;
    renderLightboxPhoto();
    sceneEl.classList.add("is-blurred");
    photoLightbox.classList.add("is-open");
    photoLightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    photoLightbox.classList.remove("is-open");
    photoLightbox.setAttribute("aria-hidden", "true");
    sceneEl.classList.remove("is-blurred");
  }

  /* ========================================================================
     7. GREETING CUSTOMIZER MODAL
     ======================================================================== */
  function openEditModal() {
    inputTitle.value = currentGreeting.title;
    inputMessage.value = currentGreeting.message;
    sceneEl.classList.add("is-blurred");
    editModal.classList.add("is-open");
    editModal.setAttribute("aria-hidden", "false");
  }

  function closeEditModal() {
    editModal.classList.remove("is-open");
    editModal.setAttribute("aria-hidden", "true");
    sceneEl.classList.remove("is-blurred");
  }

  /* ========================================================================
     8. SPARKLE CLICK BURSTS
     ======================================================================== */
  function spawnSparkles(x, y, count = 12) {
    const colors = ["#fff5c4", "#ffd97d", "#b8f7d4", "#ffc8dd", "#ffffff"];
    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "click-spark";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 28 + Math.random() * 58;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.background = colors[i % colors.length];
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      document.body.appendChild(spark);
      window.setTimeout(() => spark.remove(), 820);
    }
  }

  /* ========================================================================
     9. EVENT BINDINGS
     ======================================================================== */
  function handleGiftOpen(e) {
    if (e && typeof e.clientX === "number") {
      spawnSparkles(e.clientX, e.clientY, 16);
    }
    openLetterModal();
  }

  giftsTrigger.addEventListener("click", handleGiftOpen);
  snowPrompt.addEventListener("click", handleGiftOpen);
  treeCanvas.addEventListener("click", handleGiftOpen);

  closeLetterBtn.addEventListener("click", () => closeLetterModal(true));
  letterActionBtn.addEventListener("click", () => closeLetterModal(true));
  letterModal.addEventListener("click", (e) => {
    if (e.target === letterModal) closeLetterModal(true);
  });

  // Lightbox controls
  closeLightboxBtn.addEventListener("click", closeLightbox);
  prevPhotoBtn.addEventListener("click", () => {
    currentLightboxIdx = (currentLightboxIdx - 1 + USER_PHOTOS.length) % USER_PHOTOS.length;
    renderLightboxPhoto();
  });
  nextPhotoBtn.addEventListener("click", () => {
    currentLightboxIdx = (currentLightboxIdx + 1) % USER_PHOTOS.length;
    renderLightboxPhoto();
  });
  photoLightbox.addEventListener("click", (e) => {
    if (e.target === photoLightbox) closeLightbox();
  });

  // Music toggle
  musicBtn.addEventListener("click", () => {
    const playing = window.ChristmasMusic.toggle();
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicBtnLabel.textContent = playing ? "Pause Music" : "Play Music";
  });

  // Top-right mini controls
  replayIntroBtn.addEventListener("click", () => {
    runEntranceSequence(true);
  });

  toggleButterfliesBtn.addEventListener("click", () => {
    const next = !window.ChristmasScene.getButterflies();
    window.ChristmasScene.setButterflies(next);
    toggleButterfliesBtn.classList.toggle("is-active", next);
  });

  bloomPhotosBtn.addEventListener("click", () => {
    triggerPhotoBloom();
  });

  editWishBtn.addEventListener("click", openEditModal);
  closeEditBtn.addEventListener("click", closeEditModal);
  editModal.addEventListener("click", (e) => {
    if (e.target === editModal) closeEditModal();
  });

  resetWishBtn.addEventListener("click", () => {
    inputTitle.value = DEFAULT_GREETING.title;
    inputMessage.value = DEFAULT_GREETING.message;
  });

  editWishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nextTitle = inputTitle.value.trim() || DEFAULT_GREETING.title;
    const nextMsg = inputMessage.value.trim() || DEFAULT_GREETING.message;
    currentGreeting = { title: nextTitle, message: nextMsg };
    saveGreeting(currentGreeting);
    closeEditModal();
    window.setTimeout(openLetterModal, 180);
  });

  // Keyboard shortcuts (Esc / Left / Right)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (photoLightbox.classList.contains("is-open")) closeLightbox();
      else if (letterModal.classList.contains("is-open")) closeLetterModal(true);
      else if (editModal.classList.contains("is-open")) closeEditModal();
    } else if (photoLightbox.classList.contains("is-open")) {
      if (e.key === "ArrowLeft") {
        currentLightboxIdx = (currentLightboxIdx - 1 + USER_PHOTOS.length) % USER_PHOTOS.length;
        renderLightboxPhoto();
      } else if (e.key === "ArrowRight") {
        currentLightboxIdx = (currentLightboxIdx + 1) % USER_PHOTOS.length;
        renderLightboxPhoto();
      }
    }
  });

  /* ========================================================================
     10. MAGICAL CHRISTMAS TREE ENTRANCE CHOREOGRAPHY & BOOTSTRAP
     ======================================================================== */
  let introTimers = [];

  function clearIntroTimers() {
    introTimers.forEach((id) => clearTimeout(id));
    introTimers = [];
  }

  function hideSkyPhotosForIntro() {
    const farFuture = performance.now() + 999999;
    skyPhotoState.forEach((item) => {
      item.startTime = farFuture;
      item.delayMs = 0;
      item.el.style.opacity = "0";
    });
  }

  function runEntranceSequence(isReplay = false) {
    clearIntroTimers();

    // Reset choreography classes on scene
    sceneEl.classList.remove(
      "intro-tree-lit",
      "intro-base-shown",
      "intro-bubbles-shown",
      "intro-photos-shown"
    );
    sceneEl.classList.add("is-intro");

    // Force reflow so replaying transitions restarts cleanly
    void sceneEl.offsetWidth;

    hideSkyPhotosForIntro();
    if (isReplay && window.ChristmasScene && window.ChristmasScene.replayReveal) {
      window.ChristmasScene.replayReveal();
    }

    // 1.5s: Emerald aura glows behind the rising tree
    introTimers.push(
      window.setTimeout(() => {
        sceneEl.classList.add("intro-tree-lit");
      }, 1500)
    );

    // 2.65s: Gifts, snowmen & bottom prompt spring onto the snow
    introTimers.push(
      window.setTimeout(() => {
        sceneEl.classList.add("intro-base-shown");
      }, 2650)
    );

    // 2.95s: Floating frosted wish bubbles appear around the lower tree
    introTimers.push(
      window.setTimeout(() => {
        sceneEl.classList.add("intro-bubbles-shown");
      }, 2950)
    );

    // 3.15s: 4 miniature photos pop onto the glowing tree branches
    introTimers.push(
      window.setTimeout(() => {
        sceneEl.classList.add("intro-photos-shown");
      }, 3150)
    );

    // 3.45s: All 4 user photos bloom gracefully outward into the starry sky!
    introTimers.push(
      window.setTimeout(() => {
        triggerPhotoBloom();
      }, 3450)
    );

    // 4.4s: Clean up intro override classes so normal hover & sway animations run freely
    introTimers.push(
      window.setTimeout(() => {
        sceneEl.classList.remove(
          "is-intro",
          "intro-tree-lit",
          "intro-base-shown",
          "intro-bubbles-shown",
          "intro-photos-shown"
        );
      }, 4400)
    );
  }

  renderTreePhotos();
  renderWishBubbles();
  initSkyPhotos();
  requestAnimationFrame(updateSkyPhotos);
  requestAnimationFrame(updatePenguins);
  runEntranceSequence(false);
})();

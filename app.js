/**
 * Interactive Sakura-Pink Christmas Tree Website Controller
 * - Synchronized `✦ noel.js` live-typed code panel matching TikTok video stages
 * - 4 User Photos falling randomly from high above like dreamy sakura snow cards
 * - 2 Cute Penguins (1 tall + 1 short) running in a 3D orbit around the tree base
 * - Velvet blush-plum typewriter letter modal + photo lightbox + greeting editor
 */

(function () {
  /* ========================================================================
     1. USER PHOTOS & DEFAULT GREETING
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
      caption: "Giáng sinh an lành và mãi rạng rỡ nhé 🌸",
    },
  ];

  const DEFAULT_GREETING = {
    recipient: "Công Chúa",
    title: "Chào Công Chúa",
    message:
      "Noel này chẳng ước gì cao sang, chỉ mong những mùa đông sau này, khi gió lạnh ùa về, người nắm chặt tay anh vẫn luôn là em. Chúc em một đêm Giáng sinh ngọt ngào như chính nụ cười của em vậy. Yêu em! ❤️",
  };

  const STORAGE_KEY = "sakura_christmas_greeting_v2";

  function loadGreeting() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.title && saved.message) {
        return {
          recipient: saved.recipient || DEFAULT_GREETING.recipient,
          title: saved.title,
          message: saved.message,
        };
      }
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
  const heroGreetingEl = document.getElementById("heroGreeting");
  const heroRecipientEl = document.getElementById("heroRecipient");
  const fallingPhotosLayer = document.getElementById("fallingPhotosLayer");

  const treeStageAnchor = document.getElementById("treeStageAnchor");
  const treeClickZone = document.getElementById("treeClickZone");
  const giftTrigger = document.getElementById("giftTrigger");
  const snowPrompt = document.getElementById("snowPrompt");
  const penguinTallEl = document.getElementById("penguinTall");
  const penguinShortEl = document.getElementById("penguinShort");

  const musicBtn = document.getElementById("musicBtn");
  const musicBtnLabel = document.getElementById("musicBtnLabel");

  const replayIntroBtn = document.getElementById("replayIntroBtn");
  const dropPhotosBtn = document.getElementById("dropPhotosBtn");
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
  const inputRecipient = document.getElementById("inputRecipient");
  const inputTitle = document.getElementById("inputTitle");
  const inputMessage = document.getElementById("inputMessage");
  const resetWishBtn = document.getElementById("resetWishBtn");

  /* ========================================================================
     3. RANDOMLY FALLING USER PHOTOS FROM HIGH ABOVE
     All 4 user photos drift down randomly across the starry sky & loop gently
     ======================================================================== */
  const fallingPhotos = [];
  let fallingActive = false;
  let lastFallFrame = performance.now();

  function pickRandomFallX(vw) {
    // Pick random X across the screen, gently preferring left & right sides so the center tree shines clearly
    const band = Math.random();
    if (vw < 720) {
      return band < 0.5
        ? vw * (0.09 + Math.random() * 0.28)
        : vw * (0.63 + Math.random() * 0.28);
    }
    if (band < 0.44) {
      return vw * (0.08 + Math.random() * 0.25); // Left sky
    }
    if (band < 0.88) {
      return vw * (0.67 + Math.random() * 0.25); // Right sky
    }
    return vw * (0.34 + Math.random() * 0.32); // Occasional dreamy drift across upper center
  }

  function createFallingPhoto(photoIdx, staggerDelayMs = 0, extraBurst = false) {
    const photo = USER_PHOTOS[photoIdx];
    const vw = window.innerWidth;

    const el = document.createElement("div");
    el.className = "falling-photo-card";
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", `Xem ảnh ${photoIdx + 1}`);
    el.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" loading="eager" />`;

    const openThis = (e) => {
      e.stopPropagation();
      const rect = el.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
      openLightbox(photoIdx);
    };

    el.addEventListener("click", openThis);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openThis(e);
      }
    });

    fallingPhotosLayer.appendChild(el);

    const item = {
      el,
      photoIdx,
      baseX: pickRandomFallX(vw),
      y: -120 - Math.random() * 180,
      speedY: 74 + Math.random() * 52, // Lively, smooth dreamy fall (px/sec)
      swayAmp: 16 + Math.random() * 26,
      swaySpeed: 0.8 + Math.random() * 0.8,
      swayPhase: Math.random() * Math.PI * 2,
      baseRot: (Math.random() - 0.5) * 26,
      rotAmp: 4 + Math.random() * 6,
      scale: 0.78 + Math.random() * 0.28,
      delayUntil: performance.now() + staggerDelayMs,
      oneShot: extraBurst,
      hovered: false,
    };

    el.addEventListener("mouseenter", () => {
      item.hovered = true;
    });
    el.addEventListener("mouseleave", () => {
      item.hovered = false;
    });

    fallingPhotos.push(item);
    return item;
  }

  function resetFallingPhotoToTop(item) {
    const vw = window.innerWidth;
    item.baseX = pickRandomFallX(vw);
    item.y = -115 - Math.random() * 130;
    item.speedY = 74 + Math.random() * 52;
    item.swayAmp = 16 + Math.random() * 26;
    item.swayPhase = Math.random() * Math.PI * 2;
    item.baseRot = (Math.random() - 0.5) * 26;
    item.scale = 0.78 + Math.random() * 0.28;
  }

  function startPhotoShower() {
    fallingActive = true;
    if (fallingPhotos.length > 0) return;

    // 4 abundant waves of all 4 user photos (16 falling cards total) staggered smoothly from above
    const order = [0, 1, 2, 3, 1, 3, 0, 2, 2, 0, 3, 1, 3, 2, 1, 0];
    order.forEach((photoIdx, i) => {
      createFallingPhoto(photoIdx, i * 520, false);
    });
  }

  function clearFallingPhotos() {
    fallingActive = false;
    fallingPhotos.forEach((p) => p.el.remove());
    fallingPhotos.length = 0;
  }

  function triggerExtraPhotoDrop() {
    fallingActive = true;
    // Drop a lush celebratory wave of 8 extra photos (2x all 4 user photos) from the top!
    [0, 1, 2, 3, 2, 0, 3, 1].forEach((photoIdx, idx) => {
      createFallingPhoto(photoIdx, idx * 200, true);
    });
    spawnSparkles(window.innerWidth * 0.5, window.innerHeight * 0.16, 18);
  }

  function updateFallingPhotos(now) {
    const dt = Math.min(0.05, (now - lastFallFrame) / 1000);
    lastFallFrame = now;

    if (fallingActive) {
      const vh = window.innerHeight;
      const sec = now * 0.001;

      for (let i = fallingPhotos.length - 1; i >= 0; i--) {
        const p = fallingPhotos[i];
        if (now < p.delayUntil) {
          p.el.style.opacity = "0";
          continue;
        }

        // Pause descent gently when hovering so the user can easily click to zoom!
        if (!p.hovered) {
          p.y += p.speedY * dt;
        }

        if (p.y > vh + 170) {
          if (p.oneShot) {
            p.el.remove();
            fallingPhotos.splice(i, 1);
            continue;
          }
          resetFallingPhotoToTop(p);
        }

        const x = p.baseX + Math.sin(sec * p.swaySpeed + p.swayPhase) * p.swayAmp;
        const rot = p.baseRot + Math.cos(sec * p.swaySpeed * 0.9 + p.swayPhase) * p.rotAmp;

        // Smooth fade in at top and soft fade out near bottom edge
        const fadeIn = Math.min(1, Math.max(0, (p.y + 130) / 160));
        const fadeOut = Math.min(1, Math.max(0, (vh + 110 - p.y) / 180));
        const opacity = Math.min(0.95, fadeIn * fadeOut);

        p.el.style.opacity = String(opacity);
        p.el.style.transform = `translate3d(${x}px, ${p.y}px, 0) translate(-50%, -50%) scale(${p.scale}) rotate(${rot}deg)`;
      }
    }

    requestAnimationFrame(updateFallingPhotos);
  }

  /* ========================================================================
     5. TWO CUTE PENGUINS (1 TALL + 1 SHORT) RUNNING AROUND THE TREE
     ======================================================================== */
  const penguins = [
    {
      el: penguinTallEl,
      angleOffset: 0.45,
      waddleSpeed: 0.014,
      waddleTilt: 6.5,
      hopAmp: 5.5,
      jumpHeight: 0,
      jumpVel: 0,
      lastPuffTime: 0,
    },
    {
      el: penguinShortEl,
      angleOffset: -0.08,
      waddleSpeed: 0.0195,
      waddleTilt: 8.5,
      hopAmp: 6.5,
      jumpHeight: 0,
      jumpVel: 0,
      lastPuffTime: 0,
    },
  ];

  let penguinsVisible = false;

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
    const icons = ["❤️", "🌸", "💖", "✨"];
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
    const wrapW = treeStageAnchor ? treeStageAnchor.clientWidth : 480;
    const metrics = window.SakuraTree ? window.SakuraTree.getMetrics() : { treeRadius: 210 };
    const rx = Math.min(wrapW * 0.44, Math.max(115, metrics.treeRadius * 1.12));
    const ry = Math.min(34, Math.max(18, rx * 0.14));
    const orbitSpeed = 0.00078;

    for (let i = 0; i < penguins.length; i++) {
      const pg = penguins[i];
      if (!pg.el) continue;

      const angle = now * orbitSpeed + pg.angleOffset;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      const x = -cosA * rx;
      const yBase = sinA * ry;
      const facing = sinA >= 0 ? 1 : -1;
      const depth = (sinA + 1) * 0.5;
      const scale = 0.7 + depth * 0.34;

      const stepPhase = now * pg.waddleSpeed + i * 2.1;
      const waddle = Math.sin(stepPhase) * pg.waddleTilt;
      const runBounce = -Math.abs(Math.sin(stepPhase)) * pg.hopAmp;

      if (pg.jumpHeight > 0 || pg.jumpVel > 0) {
        pg.jumpHeight += pg.jumpVel;
        pg.jumpVel -= 0.55;
        if (pg.jumpHeight < 0) {
          pg.jumpHeight = 0;
          pg.jumpVel = 0;
        }
      }

      // True depth sorting: behind #particleCanvas (z-index 4) when sinA < 0, in front when sinA >= 0
      const isInFront = sinA >= -0.05;
      pg.el.style.zIndex = isInFront ? (i === 0 ? "9" : "10") : "2";
      // Gently dim when running behind the glowing pink tree
      pg.el.style.filter = isInFront
        ? "drop-shadow(0 0 12px rgba(255, 175, 215, 0.36)) drop-shadow(0 6px 10px rgba(0, 0, 0, 0.55))"
        : "brightness(0.62) blur(0.4px)";

      const y = yBase + runBounce - pg.jumpHeight;
      pg.el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, 0) scale(${scale}) scaleX(${facing}) rotate(${waddle}deg)`;

      if (penguinsVisible && isInFront && now - pg.lastPuffTime > 440 + i * 110) {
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
     6. VELVET BLUSH-PLUM TYPEWRITER LETTER MODAL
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

  function closeLetterModal(dropAfter = true) {
    if (typewriterTimer) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
    letterTextEl.classList.remove("is-typing");
    letterModal.classList.remove("is-open");
    letterModal.setAttribute("aria-hidden", "true");
    sceneEl.classList.remove("is-blurred");

    if (dropAfter) {
      window.setTimeout(triggerExtraPhotoDrop, 180);
    }
  }

  /* ========================================================================
     7. FULL-SIZE PHOTO LIGHTBOX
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
     8. GREETING & RECIPIENT CUSTOMIZER MODAL
     ======================================================================== */
  function syncHeroRecipient() {
    heroRecipientEl.textContent = `To: ${currentGreeting.recipient}`;
  }

  function openEditModal() {
    inputRecipient.value = currentGreeting.recipient;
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
     9. SPARKLE CLICK BURSTS
     ======================================================================== */
  function spawnSparkles(x, y, count = 12) {
    const colors = ["#ffffff", "#ffe0f0", "#ff9ec7", "#f7c3da", "#ffd1e6"];
    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "click-spark";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 28 + Math.random() * 60;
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
     10. ENTRANCE CHOREOGRAPHY ORCHESTRATION
     ======================================================================== */
  function startFullExperience(isReplay = false) {
    // Hide post-intro UI cleanly during opening sequence
    heroGreetingEl.classList.remove("is-visible");
    giftTrigger.classList.remove("is-visible");
    snowPrompt.classList.remove("is-visible");
    penguinTallEl.classList.remove("is-visible");
    penguinShortEl.classList.remove("is-visible");
    penguinsVisible = false;
    clearFallingPhotos();

    syncHeroRecipient();

    const callbacks = {
      onStart() {},
      onVortex() {},
      onTreeForm() {
        // Small white-pink gift box reappears at the foot of the rising sakura tree!
        giftTrigger.classList.add("is-visible");
      },
      onRibbon() {
        // 2 cute penguins (tall + short) pop in and begin running around the glowing tree!
        penguinsVisible = true;
        penguinTallEl.classList.add("is-visible");
        penguinShortEl.classList.add("is-visible");
        snowPrompt.classList.add("is-visible");
      },
      onHeart() {
        // Start gentle random shower of the user's 4 photos falling from high above!
        startPhotoShower();
      },
      onComplete() {
        // Reveal "Merry Christmas / To: ..." on the right just like the video!
        heroGreetingEl.classList.add("is-visible");
      },
    };

    if (isReplay) {
      window.SakuraTree.start(callbacks);
    } else {
      window.SakuraTree.start(callbacks);
    }
  }

  /* ========================================================================
     11. EVENT BINDINGS
     ======================================================================== */
  function handleGiftOpen(e) {
    if (e && typeof e.clientX === "number") {
      spawnSparkles(e.clientX, e.clientY, 16);
    }
    openLetterModal();
  }

  giftTrigger.addEventListener("click", handleGiftOpen);
  treeClickZone.addEventListener("click", handleGiftOpen);
  snowPrompt.addEventListener("click", handleGiftOpen);

  closeLetterBtn.addEventListener("click", () => closeLetterModal(true));
  letterActionBtn.addEventListener("click", () => closeLetterModal(true));
  letterModal.addEventListener("click", (e) => {
    if (e.target === letterModal) closeLetterModal(true);
  });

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

  musicBtn.addEventListener("click", () => {
    const playing = window.ChristmasMusic.toggle();
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicBtnLabel.textContent = playing ? "Pause Music" : "Play Music";
  });

  replayIntroBtn.addEventListener("click", () => {
    startFullExperience(true);
  });

  dropPhotosBtn.addEventListener("click", () => {
    triggerExtraPhotoDrop();
  });

  editWishBtn.addEventListener("click", openEditModal);
  closeEditBtn.addEventListener("click", closeEditModal);
  editModal.addEventListener("click", (e) => {
    if (e.target === editModal) closeEditModal();
  });

  resetWishBtn.addEventListener("click", () => {
    inputRecipient.value = DEFAULT_GREETING.recipient;
    inputTitle.value = DEFAULT_GREETING.title;
    inputMessage.value = DEFAULT_GREETING.message;
  });

  editWishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    currentGreeting = {
      recipient: inputRecipient.value.trim() || DEFAULT_GREETING.recipient,
      title: inputTitle.value.trim() || DEFAULT_GREETING.title,
      message: inputMessage.value.trim() || DEFAULT_GREETING.message,
    };
    saveGreeting(currentGreeting);
    syncHeroRecipient();
    closeEditModal();
    window.setTimeout(openLetterModal, 180);
  });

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
     12. BOOTSTRAP
     ======================================================================== */
  requestAnimationFrame(updateFallingPhotos);
  requestAnimationFrame(updatePenguins);
  startFullExperience(false);
})();

/**
 * Interactive Sakura-Pink Christmas Tree Website Controller
 * - Synchronized `✦ noel.js` live-typed code panel matching TikTok video stages
 * - 4 User Photos falling randomly from high above like dreamy sakura snow cards
 * - 2 Cute Penguins (1 tall + 1 short) running in a 3D orbit around the tree base
 * - Velvet blush-plum typewriter letter modal + photo lightbox + greeting editor
 */

(function () {
  /* ========================================================================
     1. PASSCODE CONFIG, 12 USER PHOTOS & DEFAULT GREETING
     ======================================================================== */
  const PASSCODE_CONFIG = {
    code: "2812",
    hint: "Gợi ý: Ngày đặc biệt (dd/mm) ❤️",
  };

  const USER_PHOTOS = [
    {
      src: "images/photo1.jpg",
      caption: "Nụ cười dịu dàng giữa vườn hoa ✨",
      pos: "center 22%",
    },
    {
      src: "images/photo2.jpg",
      caption: "Mùa đông ấm áp cùng chiếc khăn choàng xinh ❄️",
      pos: "center 28%",
    },
    {
      src: "images/photo3.jpg",
      caption: "Khoảnh khắc đáng yêu không thể quên ❤️",
      pos: "center 25%",
    },
    {
      src: "images/photo4.jpg",
      caption: "Giáng sinh an lành và mãi rạng rỡ nhé 🌸",
      pos: "center 22%",
    },
    {
      src: "images/photo5.jpg",
      caption: "Nụ cười tỏa nắng bên đầm sen hồng 🌸",
      pos: "center 20%",
    },
    {
      src: "images/photo6.jpg",
      caption: "Cuộn tròn trong khăn ấm thật dễ thương 🧣",
      pos: "center 40%",
    },
    {
      src: "images/photo7.jpg",
      caption: "Nàng thơ giữa vườn hồng rực rỡ ✨",
      pos: "center 32%",
    },
    {
      src: "images/photo8.jpg",
      caption: "Ấm áp bên lò sưởi và gấu bông đêm Noel 🎄",
      pos: "center 52%",
    },
    {
      src: "images/photo9.jpg",
      caption: "Khoảnh khắc ngọt ngào bên nhau qua khung gương ❤️",
      pos: "center 38%",
    },
    {
      src: "images/photo10.jpg",
      caption: "Kỷ niệm photobooth siêu đáng yêu của tụi mình 📸",
      pos: "center 16%",
    },
    {
      src: "images/photo11.jpg",
      caption: "Ánh mắt long lanh làm tim anh xao xuyến 💖",
      pos: "center 45%",
    },
    {
      src: "images/photo12.jpg",
      caption: "Nắm chặt tay nhau đi qua mọi mùa đông nhé 🤝❤️",
      pos: "center 42%",
    },
  ];

  const DEFAULT_GREETING = {
    recipient: "Chúc Em Giáng Sinh An Lành",
    title: "Chào Công Chúa",
    message:
      "Noel này chẳng ước gì cao sang, chỉ mong những mùa đông sau này, khi gió lạnh ùa về, người nắm chặt tay anh vẫn luôn là em. Chúc em một đêm Giáng sinh ngọt ngào như chính nụ cười của em vậy. Yêu em! ❤️",
  };

  const STORAGE_KEY = "sakura_christmas_greeting_v2";

  // UTF-8 safe base64url encoder/decoder so custom greetings travel inside the shared URL (?d=...)
  function encodeGreetingParam(data) {
    const json = JSON.stringify({
      r: data.recipient,
      t: data.title,
      m: data.message,
    });
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeGreetingParam(encoded) {
    try {
      let b64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (parsed && (parsed.r || parsed.t || parsed.m)) {
        return {
          recipient: parsed.r || DEFAULT_GREETING.recipient,
          title: parsed.t || DEFAULT_GREETING.title,
          message: parsed.m || DEFAULT_GREETING.message,
        };
      }
    } catch (_) {
      // ignore invalid URL payload
    }
    return null;
  }

  function buildShareableUrl(data) {
    const url = new URL(window.location.href);
    url.searchParams.delete("v");
    url.searchParams.set("d", encodeGreetingParam(data));
    return url.toString();
  }

  function loadGreeting() {
    // 1. Highest priority: shared greeting embedded directly in link (?d=...)
    try {
      const params = new URLSearchParams(window.location.search);
      const encoded = params.get("d");
      if (encoded) {
        const fromUrl = decodeGreetingParam(encoded);
        if (fromUrl) return fromUrl;
      }
    } catch (_) {
      // ignore URL errors
    }

    // 2. Next: locally saved custom greeting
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

    // 3. Built-in default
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
  const passcodeGate = document.getElementById("passcodeGate");
  const passcodeCard = document.getElementById("passcodeCard");
  const passcodeStatus = document.getElementById("passcodeStatus");
  const pinHearts = Array.from(document.querySelectorAll("#pinDots .pin-heart"));
  const keypadButtons = Array.from(document.querySelectorAll(".keypad .key-btn"));

  const santaStage = document.getElementById("santaStage");
  const santaGiftBtn = document.getElementById("santaGiftBtn");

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
  const copyShareLinkBtn = document.getElementById("copyShareLinkBtn");
  const copyShareStatus = document.getElementById("copyShareStatus");

  /* ========================================================================
     3. RANDOMLY FALLING USER PHOTOS FROM HIGH ABOVE
     All 4 user photos drift down randomly across the starry sky & loop gently
     ======================================================================== */
  const fallingPhotos = [];
  let fallingActive = false;
  let lastFallFrame = performance.now();
  let fallDeck = [];
  let lastSpawnSide = 1; // Alternates -1 (left) and +1 (right) so photos never clump on one side

  function nextPhotoFromDeck() {
    if (fallDeck.length === 0) {
      fallDeck = USER_PHOTOS.map((_, idx) => idx).sort(() => Math.random() - 0.5);
    }
    return fallDeck.pop();
  }

  function pickBalancedFallX(vw) {
    lastSpawnSide *= -1; // Alternate left & right lanes for clean spacing
    const isNarrow = vw < 720;
    if (isNarrow) {
      return lastSpawnSide < 0
        ? vw * (0.11 + Math.random() * 0.24)
        : vw * (0.65 + Math.random() * 0.24);
    }
    return lastSpawnSide < 0
      ? vw * (0.09 + Math.random() * 0.24)
      : vw * (0.67 + Math.random() * 0.24);
  }

  function createFallingPhoto(photoIdx, staggerDelayMs = 0, extraBurst = false) {
    const photo = USER_PHOTOS[photoIdx];
    const vw = window.innerWidth;

    const el = document.createElement("div");
    el.className = "falling-photo-card";
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", `Xem ảnh ${photoIdx + 1}`);
    el.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" style="object-position: ${photo.pos || "center 22%"}" loading="eager" />`;

    const item = {
      el,
      photoIdx,
      baseX: pickBalancedFallX(vw),
      y: -140,
      speedY: 62 + Math.random() * 28, // Smooth, well-paced fall (px/sec)
      swayAmp: 14 + Math.random() * 18,
      swaySpeed: 0.72 + Math.random() * 0.65,
      swayPhase: Math.random() * Math.PI * 2,
      baseRot: (Math.random() - 0.5) * 20,
      rotAmp: 3.5 + Math.random() * 4.5,
      scale: 0.84 + Math.random() * 0.18,
      delayUntil: performance.now() + staggerDelayMs,
      oneShot: extraBurst,
      hovered: false,
    };

    const openThis = (e) => {
      e.stopPropagation();
      const rect = el.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, 14);
      openLightbox(item.photoIdx);
    };

    el.addEventListener("click", openThis);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openThis(e);
      }
    });

    el.addEventListener("mouseenter", () => {
      item.hovered = true;
    });
    el.addEventListener("mouseleave", () => {
      item.hovered = false;
    });

    fallingPhotosLayer.appendChild(el);
    fallingPhotos.push(item);
    return item;
  }

  function resetFallingPhotoToTop(item) {
    const vw = window.innerWidth;
    const nextIdx = nextPhotoFromDeck();
    const photo = USER_PHOTOS[nextIdx];
    item.photoIdx = nextIdx;
    const img = item.el.querySelector("img");
    if (img) {
      img.src = photo.src;
      img.alt = photo.caption;
      img.style.objectPosition = photo.pos || "center 22%";
    }
    item.el.setAttribute("aria-label", `Xem ảnh ${nextIdx + 1}`);
    item.baseX = pickBalancedFallX(vw);
    item.y = -140 - Math.random() * 60;
    item.speedY = 62 + Math.random() * 28;
    item.swayAmp = 14 + Math.random() * 18;
    item.swayPhase = Math.random() * Math.PI * 2;
    item.baseRot = (Math.random() - 0.5) * 20;
    item.scale = 0.84 + Math.random() * 0.18;
    item.delayUntil = performance.now() + 250 + Math.random() * 650;
  }

  function startPhotoShower() {
    fallingActive = true;
    if (fallingPhotos.length > 0) return;

    // Balanced steady stream: 6–7 photos staggered evenly every ~1.65s (alternating left/right), cycling all 12 photos!
    const activeCount = window.innerWidth < 720 ? 5 : 7;
    for (let i = 0; i < activeCount; i++) {
      createFallingPhoto(nextPhotoFromDeck(), i * 1650, false);
    }
  }

  function clearFallingPhotos() {
    fallingActive = false;
    fallingPhotos.forEach((p) => p.el.remove());
    fallingPhotos.length = 0;
    fallDeck = [];
  }

  function triggerExtraPhotoDrop() {
    fallingActive = true;
    // Gently drop 3 well-spaced extra photos from the deck
    for (let i = 0; i < 3; i++) {
      createFallingPhoto(nextPhotoFromDeck(), i * 480, true);
    }
    spawnSparkles(window.innerWidth * 0.5, window.innerHeight * 0.16, 16);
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
    heroRecipientEl.textContent = currentGreeting.recipient.replace(/^\s*to:\s*/i, "");
  }

  function openEditModal() {
    inputRecipient.value = currentGreeting.recipient;
    inputTitle.value = currentGreeting.title;
    inputMessage.value = currentGreeting.message;
    if (copyShareStatus) copyShareStatus.textContent = "";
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
     10A. ACT 2: SANTA CLAUS WALKS CLOSER & OFFERS GIFT BOX TO SCREEN
     Clicking Santa's gift box launches the full Christmas tree reveal!
     ======================================================================== */
  let santaWalkTimer = null;
  let santaGiftOpened = false;

  function startSantaDelivery() {
    santaGiftOpened = false;
    if (santaWalkTimer) clearTimeout(santaWalkTimer);

    // Hide tree scene UI & pause particle tree while Santa walks up
    heroGreetingEl.classList.remove("is-visible");
    giftTrigger.classList.remove("is-visible");
    snowPrompt.classList.remove("is-visible");
    penguinTallEl.classList.remove("is-visible");
    penguinShortEl.classList.remove("is-visible");
    penguinsVisible = false;
    clearFallingPhotos();
    if (window.SakuraTree && window.SakuraTree.setWaiting) {
      window.SakuraTree.setWaiting(true);
    }

    document.body.classList.add("is-santa");
    santaStage.classList.remove("is-offering", "is-leaving", "is-walking");
    santaStage.setAttribute("aria-hidden", "false");
    santaStage.classList.add("is-active");
    void santaStage.offsetWidth; // force reflow so walk animation replays cleanly
    santaStage.classList.add("is-walking");

    // After Santa finishes walking closer (~2.45s), he offers the glowing gift box toward the viewer!
    santaWalkTimer = window.setTimeout(() => {
      santaStage.classList.remove("is-walking");
      santaStage.classList.add("is-offering");
      if (window.ChristmasMusic && window.ChristmasMusic.playTapChime) {
        window.ChristmasMusic.playTapChime(3);
      }
      spawnSparkles(window.innerWidth * 0.5, window.innerHeight * 0.56, 16);
    }, 2450);
  }

  function handleSantaGiftClick(e) {
    if (santaGiftOpened) return;
    santaGiftOpened = true;
    if (santaWalkTimer) clearTimeout(santaWalkTimer);

    const cx = e && typeof e.clientX === "number" ? e.clientX : window.innerWidth * 0.5;
    const cy = e && typeof e.clientY === "number" ? e.clientY : window.innerHeight * 0.56;
    spawnSparkles(cx, cy, 32);

    if (window.ChristmasMusic && window.ChristmasMusic.playUnlockChime) {
      window.ChristmasMusic.playUnlockChime();
    }

    santaStage.classList.add("is-leaving");
    santaStage.classList.remove("is-active", "is-offering");
    santaStage.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-santa");

    // Launch the full Sakura-Pink 3D Christmas tree entrance sequence!
    window.setTimeout(() => {
      santaStage.classList.remove("is-leaving");
      startFullExperience(false);
    }, 320);
  }

  if (santaGiftBtn) {
    santaGiftBtn.addEventListener("click", handleSantaGiftClick);
  }

  /* ========================================================================
     10B. SAKURA-CRYSTAL PASSCODE LOCK SCREEN LOGIC
     ======================================================================== */
  let enteredPin = "";
  let isUnlocked = false;
  let pinBusy = false;

  if (passcodeStatus) {
    passcodeStatus.textContent = PASSCODE_CONFIG.hint;
  }

  function renderPinHearts() {
    pinHearts.forEach((h, i) => {
      h.classList.toggle("is-filled", i < enteredPin.length);
    });
  }

  function setMusicUiPlaying(playing) {
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicBtnLabel.textContent = playing ? "Pause Music" : "Play Music";
  }

  function handlePinDigit(digit) {
    if (isUnlocked || pinBusy) return;
    if (enteredPin.length >= PASSCODE_CONFIG.code.length) return;

    enteredPin += digit;
    renderPinHearts();
    if (window.ChristmasMusic && window.ChristmasMusic.playTapChime) {
      window.ChristmasMusic.playTapChime(enteredPin.length - 1);
    }

    if (enteredPin.length === PASSCODE_CONFIG.code.length) {
      pinBusy = true;
      if (enteredPin === PASSCODE_CONFIG.code) {
        // Correct passcode! Unlock with sparkles, chime, music, and start tree reveal!
        isUnlocked = true;
        passcodeCard.classList.add("is-success");
        passcodeStatus.textContent = "Mở khóa thành công! Chào đón mùa Noel ✨";
        passcodeStatus.classList.remove("is-error");
        passcodeStatus.classList.add("is-success");

        if (window.ChristmasMusic && window.ChristmasMusic.playUnlockChime) {
          window.ChristmasMusic.playUnlockChime();
        }
        spawnSparkles(window.innerWidth * 0.5, window.innerHeight * 0.44, 28);

        window.setTimeout(() => {
          passcodeGate.classList.add("is-unlocked");
          document.body.classList.remove("is-locked");
          // Gently start the Christmas music box right after unlocking!
          if (window.ChristmasMusic && !window.ChristmasMusic.isPlaying()) {
            const playing = window.ChristmasMusic.start();
            setMusicUiPlaying(playing);
          }
          // Act 2: Santa Claus walks closer & offers the gift box toward the screen!
          startSantaDelivery();
        }, 620);
      } else {
        // Wrong passcode — gentle shake & reset
        passcodeCard.classList.add("is-wrong");
        passcodeStatus.textContent = "Sai mật khẩu rồi, thử lại nha 💔";
        passcodeStatus.classList.add("is-error");
        if (window.ChristmasMusic && window.ChristmasMusic.playErrorTone) {
          window.ChristmasMusic.playErrorTone();
        }
        window.setTimeout(() => {
          passcodeCard.classList.remove("is-wrong");
          enteredPin = "";
          renderPinHearts();
          passcodeStatus.textContent = PASSCODE_CONFIG.hint;
          passcodeStatus.classList.remove("is-error");
          pinBusy = false;
        }, 720);
      }
    }
  }

  function handlePinAction(action) {
    if (isUnlocked || pinBusy) return;
    if (action === "back") {
      enteredPin = enteredPin.slice(0, -1);
      renderPinHearts();
    } else if (action === "clear") {
      enteredPin = "";
      renderPinHearts();
    }
  }

  keypadButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-key");
      const action = btn.getAttribute("data-action");
      if (key !== null) handlePinDigit(key);
      else if (action) handlePinAction(action);
    });
  });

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
    startSantaDelivery();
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

  function readFormGreeting() {
    return {
      recipient: inputRecipient.value.trim().replace(/^\s*to:\s*/i, "") || DEFAULT_GREETING.recipient,
      title: inputTitle.value.trim() || DEFAULT_GREETING.title,
      message: inputMessage.value.trim() || DEFAULT_GREETING.message,
    };
  }

  function applyAndSyncGreeting(data) {
    currentGreeting = data;
    saveGreeting(currentGreeting);
    syncHeroRecipient();
    try {
      const shareUrl = buildShareableUrl(currentGreeting);
      window.history.replaceState(null, "", shareUrl);
    } catch (_) {
      // ignore history errors on file://
    }
  }

  if (copyShareLinkBtn) {
    copyShareLinkBtn.addEventListener("click", async () => {
      const data = readFormGreeting();
      applyAndSyncGreeting(data);
      const shareUrl = buildShareableUrl(data);
      try {
        await navigator.clipboard.writeText(shareUrl);
        if (copyShareStatus) {
          copyShareStatus.textContent = "Đã copy link kèm lời chúc mới! Gửi link này là người nhận xem được y hệt ✨";
        }
      } catch (_) {
        if (copyShareStatus) {
          copyShareStatus.textContent = "Đã cập nhật link trên thanh địa chỉ — bạn copy URL đó để gửi nhé ✨";
        }
      }
    });
  }

  editWishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    applyAndSyncGreeting(readFormGreeting());
    closeEditModal();
    window.setTimeout(openLetterModal, 180);
  });

  document.addEventListener("keydown", (e) => {
    if (!isUnlocked) {
      if (/^[0-9]$/.test(e.key)) {
        const matchBtn = document.querySelector(`.keypad .key-btn[data-key="${e.key}"]`);
        if (matchBtn) {
          matchBtn.classList.add("is-pressed");
          window.setTimeout(() => matchBtn.classList.remove("is-pressed"), 140);
        }
        handlePinDigit(e.key);
      } else if (e.key === "Backspace") {
        handlePinAction("back");
      } else if (e.key === "Escape") {
        handlePinAction("clear");
      }
      return;
    }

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
  if (window.SakuraTree && window.SakuraTree.setWaiting) {
    window.SakuraTree.setWaiting(true);
  }
})();

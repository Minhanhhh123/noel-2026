/**
 * 3D Sakura-Pink & Pearlescent-White Particle Christmas Tree Engine
 * Faithfully recreates the TikTok video (https://vt.tiktok.com/ZSGaPUFPG/):
 *   Stage 1 (0.0s - 1.8s): 3D white/pastel-pink gift box opens & explodes into light
 *   Stage 2 (1.8s - 3.6s): Wide horizontal swirling S-curve vortex + rising stardust curtains
 *   Stage 3 (3.6s - 4.7s): Stardust gathers radially inward into luminous floor pool
 *   Stage 4 (4.7s - 7.6s): 4,200+ glowing particles rise into a 7-tier 3D conifer pine tree
 *   Stage 5 (7.6s - 10.6s): Luminous pastel-pink spiral ribbon traces upward 4.6 turns
 *   Stage 6 (10.6s - 12.6s): Halo ring above apex morphs into glowing pink-white Heart topper
 *   Stage 7 (12.6s+): Continuous 3D rotation, twinkling pine particles, ground rings & stardust
 */

(function () {
  const canvas = document.getElementById("particleCanvas");
  const ctx = canvas.getContext("2d");

  let W = 0;
  let H = 0;
  let dpr = 1;

  // Deterministic PRNG for consistent gorgeous pine bough silhouette
  function createRNG(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Pre-baked tiny additive glow sprites for blazing 60fps particle rendering
  function makeGlowSprite(inner, mid, outer, size = 24) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const r = size / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.28, mid);
    grad.addColorStop(0.62, outer);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  const SPRITE_WHITE = makeGlowSprite(
    "rgba(255, 255, 255, 1)",
    "rgba(255, 232, 245, 0.85)",
    "rgba(255, 168, 212, 0.22)",
    26
  );
  const SPRITE_PINK = makeGlowSprite(
    "rgba(255, 242, 249, 0.96)",
    "rgba(255, 174, 214, 0.78)",
    "rgba(214, 114, 168, 0.18)",
    26
  );
  const SPRITE_ROSE = makeGlowSprite(
    "rgba(242, 186, 214, 0.9)",
    "rgba(196, 122, 162, 0.62)",
    "rgba(138, 66, 108, 0.12)",
    24
  );
  const SPRITE_GOLD_BRIGHT = makeGlowSprite(
    "rgba(255, 253, 232, 1)",
    "rgba(255, 224, 118, 0.92)",
    "rgba(255, 176, 36, 0.28)",
    28
  );
  const SPRITE_GOLD = makeGlowSprite(
    "rgba(255, 244, 188, 0.96)",
    "rgba(255, 202, 74, 0.82)",
    "rgba(235, 148, 18, 0.2)",
    26
  );

  // Timeline constants (ms) matching the cinematic TikTok sequence
  const T_GIFT_SHAKE = 1050;
  const T_GIFT_BURST = 1650;
  const T_VORTEX_END = 3600;
  const T_GATHER_END = 4700;
  const T_TREE_END = 7600;
  const T_RIBBON_END = 10550;
  const T_HEART_END = 12450;

  let introStartTime = null;
  let stageCallbacks = null;
  let triggeredMilestones = {};
  let isWaitingForUnlock = true;

  // Easing helpers
  function clamp01(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
  }
  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function easeOutQuint(x) {
    return 1 - Math.pow(1 - x, 5);
  }

  /* ========================================================================
     1. 3D PARTICLE DATA GENERATION
     ======================================================================== */
  const TREE_PARTICLE_COUNT = 4100;
  const GROUND_RING_COUNT = 540;
  const AMBIENT_DUST_COUNT = 160;
  const HEART_FILL_COUNT = 300;
  const HEART_OUTLINE_COUNT = 180;

  const treeParticles = [];
  const groundRings = [];
  const ambientDust = [];
  const heartParticles = [];

  // Tree radius function with 7 scalloped drooping conifer bough tiers!
  function treeOuterRadius(u, theta) {
    // u: 0 (bottom) -> 1 (apex)
    const baseCone = Math.pow(1 - u, 0.94) * 1.0;
    const tiers = 7.0;
    const tierPos = (u * tiers) % 1; // 0 = bottom flare of tier, 1 = recessed top of tier
    // Sharp lush flare near bottom of each tier, tucking inward above
    const tierFlare = 0.68 + 0.36 * Math.pow(1 - tierPos, 1.35);
    // Scalloped bough branches around circumference
    const tierIdx = Math.floor(u * tiers);
    const lobes = Math.max(5, 11 - tierIdx);
    const scallop = 0.87 + 0.13 * Math.cos(theta * lobes + tierIdx * 1.45);
    return baseCone * tierFlare * scallop;
  }

  function buildParticles() {
    const rand = createRNG(20261225);
    treeParticles.length = 0;

    for (let i = 0; i < TREE_PARTICLE_COUNT; i++) {
      // Slightly denser toward lower & middle tiers for lush triangular fullness
      const u = 1 - Math.pow(rand(), 0.62); // 0 = base, 1 = apex
      const theta = rand() * Math.PI * 2;
      const maxR = treeOuterRadius(u, theta);

      // Bias particles toward outer pine bough shell so tiers gleam vividly in 3D
      const shellBias = Math.pow(rand(), 0.36);
      const r = maxR * shellBias;

      // Slight downward droop on outer bough tips
      const droop = shellBias * (1 - u) * 0.032;
      const treeX = Math.cos(theta) * r;
      const treeZ = Math.sin(theta) * r;
      const treeY = Math.max(0.005, u - droop);

      // Stage 2: Wide horizontal swirling 2-arm galaxy vortex + rising curtain dust
      const arm = i % 2 === 0 ? 0 : Math.PI;
      const vortexR = 0.12 + Math.pow(rand(), 0.68) * 1.65;
      const swirlAngle = arm + vortexR * 3.1 + (rand() - 0.5) * 0.85;
      const isCurtain = rand() > 0.72;
      const vx = Math.cos(swirlAngle) * vortexR;
      const vz = Math.sin(swirlAngle) * vortexR;
      const vy = isCurtain ? rand() * 0.62 : (rand() - 0.3) * 0.055;

      // Stage 3: Condensed floor gather disc
      const gR = Math.pow(rand(), 0.7) * 0.92;
      const gAng = swirlAngle + 1.4;
      const gx = Math.cos(gAng) * gR;
      const gz = Math.sin(gAng) * gR;
      const gy = (rand() - 0.2) * 0.04;

      // Color & size based on outer shell vs inner shadow
      let sprite = SPRITE_ROSE;
      let size = 3.2 + rand() * 3.6;
      if (shellBias > 0.86 || u > 0.92) {
        sprite = rand() > 0.32 ? SPRITE_WHITE : SPRITE_PINK;
        size = 3.8 + rand() * 5.2;
      } else if (shellBias > 0.6) {
        sprite = rand() > 0.35 ? SPRITE_PINK : SPRITE_ROSE;
        size = 3.4 + rand() * 4.2;
      }

      treeParticles.push({
        // Tree target (normalized: y in [0,1], radius ~ [0,1])
        tx: treeX,
        ty: treeY,
        tz: treeZ,
        // Vortex pos
        vx,
        vy,
        vz,
        // Gather pos
        gx,
        gy,
        gz,
        // Stagger formation bottom-to-top
        formDelay: u * 0.52 + rand() * 0.14,
        twinkleSpeed: 1.4 + rand() * 3.2,
        twinklePhase: rand() * Math.PI * 2,
        size,
        alpha: 0.42 + shellBias * 0.54,
        sprite,
      });
    }

    // Concentric faint sakura-pink ground dust rings (matching video base!)
    groundRings.length = 0;
    for (let i = 0; i < GROUND_RING_COUNT; i++) {
      const ringIdx = i % 3;
      const baseR = 0.72 + ringIdx * 0.36 + (rand() - 0.5) * 0.16;
      const ang = rand() * Math.PI * 2;
      groundRings.push({
        r: baseR,
        ang,
        speed: (ringIdx % 2 === 0 ? 1 : -1) * (0.06 + rand() * 0.08),
        size: 2.2 + rand() * 3.4,
        alpha: 0.18 + rand() * 0.36,
        phase: rand() * Math.PI * 2,
        sprite: rand() > 0.4 ? SPRITE_PINK : SPRITE_ROSE,
      });
    }

    // Heart topper particles (parametric 2D/3D heart with halo morph source)
    heartParticles.length = 0;
    const totalHeart = HEART_OUTLINE_COUNT + HEART_FILL_COUNT;
    for (let i = 0; i < totalHeart; i++) {
      const isOutline = i < HEART_OUTLINE_COUNT;
      const tParam = isOutline
        ? (i / HEART_OUTLINE_COUNT) * Math.PI * 2
        : rand() * Math.PI * 2;
      const fillScale = isOutline ? 1.0 : Math.sqrt(rand()) * 0.92;

      // Classic parametric heart curve — compensated for treeRadius/treeHeight (0.36) aspect ratio so heart is plump 1:1!
      const hx = 16 * Math.pow(Math.sin(tParam), 3) * 0.0118 * fillScale;
      const hy =
        (13 * Math.cos(tParam) -
          5 * Math.cos(2 * tParam) -
          2 * Math.cos(3 * tParam) -
          Math.cos(4 * tParam)) *
        0.0044 *
        fillScale;
      const hz = (rand() - 0.5) * (isOutline ? 0.018 : 0.045);

      // Starting halo ring coordinates (horizontal ring hovering above apex)
      const haloAng = (i / totalHeart) * Math.PI * 2;
      const haloR = 0.22 + (isOutline ? 0 : (rand() - 0.5) * 0.05);

      heartParticles.push({
        hx,
        hy: hy + 0.018,
        hz,
        ringX: Math.cos(haloAng) * haloR,
        ringY: 0.012 + (rand() - 0.5) * 0.012,
        ringZ: Math.sin(haloAng) * haloR,
        isOutline,
        size: isOutline ? 4.4 + rand() * 2.8 : 2.6 + rand() * 2.6,
        phase: rand() * Math.PI * 2,
        sprite: isOutline ? (rand() > 0.3 ? SPRITE_GOLD_BRIGHT : SPRITE_GOLD) : SPRITE_GOLD,
      });
    }
  }

  function initAmbientDust() {
    ambientDust.length = 0;
    for (let i = 0; i < AMBIENT_DUST_COUNT; i++) {
      ambientDust.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.7 + Math.random() * 1.9,
        vy: 0.18 + Math.random() * 0.52,
        vx: (Math.random() - 0.5) * 0.18,
        alpha: 0.18 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() > 0.4 ? "#ffd8eb" : "#ffffff",
      });
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initAmbientDust();
  }

  /* ========================================================================
     2. 3D PERSPECTIVE PROJECTION
     ======================================================================== */
  function getSceneMetrics() {
    const isNarrow = W < 900;
    const treeHeight = Math.min(H * (isNarrow ? 0.54 : 0.68), 610);
    const treeRadius = treeHeight * 0.36;
    const centerX = W * 0.5;
    const baseY = H * (isNarrow ? 0.84 : 0.87);
    return { centerX, baseY, treeHeight, treeRadius };
  }

  function project3D(nx, ny, nz, metrics, rotY) {
    // Rotate around Y axis
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);
    const rx = nx * cosR - nz * sinR;
    const rz = nx * sinR + nz * cosR;

    const worldX = rx * metrics.treeRadius;
    const worldY = ny * metrics.treeHeight;
    const worldZ = rz * metrics.treeRadius;

    // Slight downward camera pitch so ground rings & vortex look 3D!
    const camDist = 920;
    const persp = camDist / (camDist - worldZ);
    const tiltY = worldZ * 0.16;

    return {
      sx: metrics.centerX + worldX * persp,
      sy: metrics.baseY - worldY * persp + tiltY * persp,
      scale: persp,
      depth: rz,
    };
  }

  /* ========================================================================
     3. STAGE 1 INTRO 3D GIFT BOX (drawn on canvas before exploding!)
     ======================================================================== */
  function drawIntroGiftBox(cx, cy, elapsed) {
    const appearP = easeOutCubic(clamp01(elapsed / 520));
    const shakeP = elapsed > T_GIFT_SHAKE ? clamp01((elapsed - T_GIFT_SHAKE) / (T_GIFT_BURST - T_GIFT_SHAKE)) : 0;

    // Shakes faster and tilts before bursting into light
    const shakeAngle = shakeP > 0 ? Math.sin(shakeP * Math.PI * 8) * 0.16 * shakeP : 0;
    const lidLift = shakeP > 0.3 ? easeOutCubic((shakeP - 0.3) / 0.7) * 18 : 0;
    const fadeOut = shakeP > 0.78 ? 1 - (shakeP - 0.78) / 0.22 : 1;
    const s = (0.55 + 0.45 * appearP) * (1 + shakeP * 0.14);

    ctx.save();
    ctx.translate(cx, cy - 28);
    ctx.rotate(shakeAngle);
    ctx.scale(s, s);
    ctx.globalAlpha = appearP * fadeOut;

    // Soft blush floor glow under the box
    const floorG = ctx.createRadialGradient(0, 26, 2, 0, 26, 62);
    floorG.addColorStop(0, "rgba(255, 190, 224, 0.45)");
    floorG.addColorStop(1, "rgba(255, 150, 200, 0)");
    ctx.fillStyle = floorG;
    ctx.beginPath();
    ctx.ellipse(0, 26, 62, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Box Left & Right faces
    ctx.fillStyle = "#fae2ee";
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.lineTo(0, 6);
    ctx.lineTo(0, 32);
    ctx.lineTo(-26, 20);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#dfb8cc";
    ctx.beginPath();
    ctx.moveTo(26, -6);
    ctx.lineTo(0, 6);
    ctx.lineTo(0, 32);
    ctx.lineTo(26, 20);
    ctx.closePath();
    ctx.fill();

    // Vertical pink ribbons on sides
    ctx.fillStyle = "#f27db2";
    ctx.beginPath();
    ctx.moveTo(-16, -1.5);
    ctx.lineTo(-10, 1.3);
    ctx.lineTo(-10, 27.3);
    ctx.lineTo(-16, 24.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#df659c";
    ctx.beginPath();
    ctx.moveTo(16, -1.5);
    ctx.lineTo(10, 1.3);
    ctx.lineTo(10, 27.3);
    ctx.lineTo(16, 24.5);
    ctx.closePath();
    ctx.fill();

    // Inner bright blush light leaking out when lid lifts!
    if (lidLift > 1) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const leakG = ctx.createRadialGradient(0, -6, 2, 0, -8, 42 + lidLift * 2);
      leakG.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      leakG.addColorStop(0.4, "rgba(255, 178, 218, 0.7)");
      leakG.addColorStop(1, "rgba(255, 150, 200, 0)");
      ctx.fillStyle = leakG;
      ctx.beginPath();
      ctx.arc(0, -8, 42 + lidLift * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Lifting Lid
    ctx.save();
    ctx.translate(0, -lidLift);
    ctx.rotate(-shakeP * 0.14);

    // Top diamond
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(29, -11);
    ctx.lineTo(0, 2);
    ctx.lineTo(-29, -11);
    ctx.closePath();
    ctx.fill();

    // Lid rims
    ctx.fillStyle = "#f6d8e7";
    ctx.beginPath();
    ctx.moveTo(-29, -11);
    ctx.lineTo(0, 2);
    ctx.lineTo(0, 9);
    ctx.lineTo(-29, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#e2bdd0";
    ctx.beginPath();
    ctx.moveTo(29, -11);
    ctx.lineTo(0, 2);
    ctx.lineTo(0, 9);
    ctx.lineTo(29, -4);
    ctx.closePath();
    ctx.fill();

    // Cross ribbon on lid
    ctx.strokeStyle = "#f58bb9";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-14.5, -17.5);
    ctx.lineTo(14.5, -4.5);
    ctx.moveTo(14.5, -17.5);
    ctx.lineTo(-14.5, -4.5);
    ctx.stroke();

    // Bow loops
    ctx.fillStyle = "#ff9ec7";
    ctx.strokeStyle = "#ffe2f0";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-10, -19, 10, 6, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(10, -19, 10, 6, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffe5f2";
    ctx.beginPath();
    ctx.arc(0, -15, 3.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  /* ========================================================================
     4. LUMINOUS 3D SPIRAL RIBBON AROUND TREE (Stage 5+)
     ======================================================================== */
  function drawSpiralRibbon(metrics, rotY, progress) {
    if (progress <= 0.002) return;

    const totalPoints = 220;
    const drawnPoints = Math.max(2, Math.floor(totalPoints * progress));
    const turns = 4.65;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    let prev = null;
    for (let i = 0; i <= drawnPoints; i++) {
      const f = i / totalPoints; // 0 = bottom, 1 = apex
      const u = 0.03 + f * 0.945;
      const theta = f * Math.PI * 2 * turns;
      // Hug slightly outside the conical boughs
      const r = Math.pow(1 - u, 0.92) * 1.07 + 0.025;
      const nx = Math.cos(theta) * r;
      const nz = Math.sin(theta) * r;
      const p = project3D(nx, u, nz, metrics, rotY);

      if (prev) {
        const isFront = p.depth >= -0.08;
        const alpha = isFront ? 0.9 : 0.28;
        const width = (isFront ? 4.0 : 2.2) * p.scale * (1 - f * 0.32);

        // Soft luminous warm-gold outer ribbon bloom
        ctx.strokeStyle = `rgba(255, 192, 52, ${alpha * 0.62})`;
        ctx.lineWidth = width * 3.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(prev.sx, prev.sy);
        ctx.lineTo(p.sx, p.sy);
        ctx.stroke();

        // Crisp champagne-gold glowing core
        ctx.strokeStyle = `rgba(255, 248, 206, ${alpha})`;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(prev.sx, prev.sy);
        ctx.lineTo(p.sx, p.sy);
        ctx.stroke();
      }
      prev = p;
    }

    // Dazzling warm-gold leading starlight comet head while ribbon is tracing
    if (progress < 0.995 && prev) {
      const headR = 36 * prev.scale;
      const hg = ctx.createRadialGradient(prev.sx, prev.sy, 0, prev.sx, prev.sy, headR);
      hg.addColorStop(0, "#ffffff");
      hg.addColorStop(0.28, "rgba(255, 232, 138, 0.96)");
      hg.addColorStop(0.65, "rgba(255, 186, 46, 0.45)");
      hg.addColorStop(1, "rgba(255, 170, 24, 0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(prev.sx, prev.sy, headR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /* ========================================================================
     5. GLOWING TOP HEART MORPHING FROM HALO RING (Stage 6+)
     ======================================================================== */
  function drawTopHeart(metrics, rotY, progress, t) {
    if (progress <= 0.005) return;

    const haloAppear = easeOutCubic(clamp01(progress / 0.32));
    const morphP = easeInOutCubic(clamp01((progress - 0.28) / 0.72));
    const apexY = 1.048;
    const pulse = 1 + 0.045 * Math.sin(t * 0.0036);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Soft warm golden halo glow behind heart topper
    const centerP = project3D(0, apexY + 0.016, 0, metrics, 0);
    const glowR = 58 * centerP.scale * haloAppear * pulse;
    const hg = ctx.createRadialGradient(centerP.sx, centerP.sy, 2, centerP.sx, centerP.sy, glowR);
    hg.addColorStop(0, `rgba(255, 248, 206, ${0.46 * morphP})`);
    hg.addColorStop(0.45, `rgba(255, 202, 74, ${0.32 * haloAppear})`);
    hg.addColorStop(1, "rgba(255, 170, 24, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(centerP.sx, centerP.sy, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Heart gently sways face-on toward the viewer so it never turns flat edge-on!
    const heartRot = Math.sin(t * 0.0012) * 0.24;
    for (let i = 0; i < heartParticles.length; i++) {
      const hp = heartParticles[i];
      const nx = (hp.ringX + (hp.hx - hp.ringX) * morphP) * pulse;
      const ny = apexY + (hp.ringY + (hp.hy - hp.ringY) * morphP) * pulse;
      const nz = (hp.ringZ + (hp.hz - hp.ringZ) * morphP) * pulse;

      const p = project3D(nx, ny, nz, metrics, heartRot);
      const twinkle = 0.65 + 0.35 * Math.sin(t * 0.004 + hp.phase);
      const s = hp.size * p.scale * (hp.isOutline ? 1.15 : 0.85);
      const a = haloAppear * twinkle * (hp.isOutline ? 0.96 : 0.62);

      ctx.globalAlpha = a;
      ctx.drawImage(hp.sprite, p.sx - s, p.sy - s, s * 2, s * 2);
    }

    ctx.restore();
  }

  /* ========================================================================
     6. MAIN 60FPS RENDER LOOP
     ======================================================================== */
  function fireMilestone(key, fn) {
    if (!triggeredMilestones[key]) {
      triggeredMilestones[key] = true;
      if (fn) fn();
    }
  }

  function render(t) {
    ctx.clearRect(0, 0, W, H);

    // --- Ambient drifting sakura stardust across dark sky (runs even behind lock screen) ---
    for (let i = 0; i < ambientDust.length; i++) {
      const d = ambientDust[i];
      d.y += d.vy;
      d.x += d.vx + Math.sin(t * 0.001 + d.phase) * 0.14;
      if (d.y > H + 8) {
        d.y = -8;
        d.x = Math.random() * W;
      }
      if (d.x < -8) d.x = W + 8;
      if (d.x > W + 8) d.x = -8;

      const tw = 0.55 + 0.45 * Math.sin(t * 0.002 + d.phase);
      ctx.globalAlpha = d.alpha * tw;
      ctx.fillStyle = d.tint;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // While waiting on the passcode lock screen, render only the dreamy ambient sakura stardust sky
    if (isWaitingForUnlock) {
      requestAnimationFrame(render);
      return;
    }

    if (introStartTime === null) {
      introStartTime = t;
    }
    const elapsed = t - introStartTime;
    const metrics = getSceneMetrics();

    // Slow continuous tree rotation
    const rotY = t * 0.00028;

    // Trigger synchronized DOM milestones for app.js (code typing, penguins, gift, text, falling photos)
    if (stageCallbacks) {
      if (elapsed >= 0) fireMilestone("start", stageCallbacks.onStart);
      if (elapsed >= T_GIFT_BURST) fireMilestone("vortex", stageCallbacks.onVortex);
      if (elapsed >= T_GATHER_END) fireMilestone("treeForm", stageCallbacks.onTreeForm);
      if (elapsed >= T_TREE_END) fireMilestone("ribbon", stageCallbacks.onRibbon);
      if (elapsed >= T_RIBBON_END) fireMilestone("heart", stageCallbacks.onHeart);
      if (elapsed >= T_HEART_END - 450) fireMilestone("complete", stageCallbacks.onComplete);
    }

    // --- Stage 1: Opening 3D Gift Box (0s - 1.65s) ---
    if (elapsed < T_GIFT_BURST) {
      drawIntroGiftBox(metrics.centerX, metrics.baseY, elapsed);
      requestAnimationFrame(render);
      return;
    }

    // Brief radiant flash right as gift opens into the vortex (1.65s - 2.35s)
    if (elapsed < T_GIFT_BURST + 700) {
      const fp = (elapsed - T_GIFT_BURST) / 700;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const br = 24 + fp * 170;
      const bg = ctx.createRadialGradient(metrics.centerX, metrics.baseY - 26, 0, metrics.centerX, metrics.baseY - 26, br);
      bg.addColorStop(0, `rgba(255, 250, 253, ${(1 - fp) * 0.85})`);
      bg.addColorStop(0.45, `rgba(255, 168, 212, ${(1 - fp) * 0.45})`);
      bg.addColorStop(1, "rgba(255, 120, 185, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(metrics.centerX, metrics.baseY - 26, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Compute smooth interpolation factors for Stages 2 -> 4
    const vortexSpreadP = easeOutQuint(clamp01((elapsed - T_GIFT_BURST) / 1450));
    const gatherP = easeInOutCubic(clamp01((elapsed - T_VORTEX_END) / (T_GATHER_END - T_VORTEX_END)));
    const formRaw = clamp01((elapsed - T_GATHER_END) / (T_TREE_END - T_GATHER_END));

    // Soft pink radial glow pool on the dark floor under the tree
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const floorGlowAlpha = formRaw > 0 ? 0.34 : 0.28 * vortexSpreadP;
    const fg = ctx.createRadialGradient(
      metrics.centerX,
      metrics.baseY + 8,
      4,
      metrics.centerX,
      metrics.baseY + 8,
      metrics.treeRadius * 1.48
    );
    fg.addColorStop(0, `rgba(255, 205, 232, ${floorGlowAlpha})`);
    fg.addColorStop(0.45, `rgba(218, 122, 174, ${floorGlowAlpha * 0.5})`);
    fg.addColorStop(1, "rgba(180, 80, 140, 0)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(metrics.centerX, metrics.baseY + 8, metrics.treeRadius * 1.5, metrics.treeRadius * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Faint concentric dust rings on the ground plane once tree begins forming
    if (formRaw > 0.15) {
      const ringAlpha = easeOutCubic(clamp01((formRaw - 0.15) / 0.65));
      for (let i = 0; i < groundRings.length; i++) {
        const gr = groundRings[i];
        const a = gr.ang + t * 0.0003 * gr.speed;
        const p = project3D(Math.cos(a) * gr.r, 0.005, Math.sin(a) * gr.r, metrics, rotY * 0.4);
        const tw = 0.6 + 0.4 * Math.sin(t * 0.003 + gr.phase);
        const s = gr.size * p.scale;
        ctx.globalAlpha = gr.alpha * ringAlpha * tw;
        ctx.drawImage(gr.sprite, p.sx - s, p.sy - s, s * 2, s * 2);
      }
    }

    // --- Render all 4,100 3D Sakura-Pink Particles ---
    const vortexSpin = (elapsed - T_GIFT_BURST) * 0.00068;

    for (let i = 0; i < treeParticles.length; i++) {
      const pt = treeParticles[i];
      let nx, ny, nz;
      let alphaBoost = 1;

      if (elapsed < T_VORTEX_END) {
        // Stage 2: Swirling wide ground vortex & rising stardust curtain
        nx = pt.vx * vortexSpreadP;
        ny = pt.vy * vortexSpreadP;
        nz = pt.vz * vortexSpreadP;
        alphaBoost = 0.78 * vortexSpreadP;
      } else if (elapsed < T_GATHER_END) {
        // Stage 3: Gathering radially inward into bright base band
        nx = pt.vx + (pt.gx - pt.vx) * gatherP;
        ny = pt.vy + (pt.gy - pt.vy) * gatherP;
        nz = pt.vz + (pt.gz - pt.vz) * gatherP;
        alphaBoost = 0.8 + 0.25 * gatherP;
      } else if (elapsed < T_TREE_END) {
        // Stage 4: Rising bottom-to-top into the 7-tier 3D pine tree
        const localP = easeOutCubic(clamp01((formRaw - pt.formDelay) / (1 - pt.formDelay)));
        const swirlLift = (1 - localP) * 0.75;
        const cosL = Math.cos(swirlLift);
        const sinL = Math.sin(swirlLift);
        const rx = pt.gx + (pt.tx - pt.gx) * localP;
        const rz = pt.gz + (pt.tz - pt.gz) * localP;
        nx = rx * cosL - rz * sinL;
        nz = rx * sinL + rz * cosL;
        ny = pt.gy + (pt.ty - pt.gy) * localP;
        alphaBoost = 0.65 + 0.45 * localP;
      } else {
        // Fully formed 3D rotating sakura-pink conifer tree
        nx = pt.tx;
        ny = pt.ty;
        nz = pt.tz;
      }

      const activeRot = elapsed < T_GATHER_END ? vortexSpin : rotY;
      const p = project3D(nx, ny, nz, metrics, activeRot);

      // Subtle depth dimming on far side + organic sparkle twinkle
      const depthAlpha = 0.56 + 0.44 * clamp01((p.depth + 1) * 0.5);
      const twinkle = 0.62 + 0.38 * Math.sin(t * 0.0014 * pt.twinkleSpeed + pt.twinklePhase);
      const s = pt.size * p.scale * (0.85 + 0.2 * twinkle);

      ctx.globalAlpha = pt.alpha * depthAlpha * twinkle * alphaBoost;
      ctx.drawImage(pt.sprite, p.sx - s, p.sy - s, s * 2, s * 2);
    }

    ctx.restore();

    // --- Stage 5: Luminous Spiral Ribbon Tracing Upward (7.6s - 10.55s) ---
    if (elapsed >= T_TREE_END) {
      const ribbonP = easeInOutCubic(clamp01((elapsed - T_TREE_END) / (T_RIBBON_END - T_TREE_END)));
      drawSpiralRibbon(metrics, rotY, ribbonP);
    }

    // --- Stage 6: Glowing Heart Topper Morphing from Halo Ring (10.55s - 12.45s) ---
    if (elapsed >= T_RIBBON_END) {
      const heartP = clamp01((elapsed - T_RIBBON_END) / (T_HEART_END - T_RIBBON_END));
      drawTopHeart(metrics, rotY, heartP, t);
    }

    requestAnimationFrame(render);
  }

  /* ========================================================================
     PUBLIC API FOR app.js
     ======================================================================== */
  window.SakuraTree = {
    setWaiting(waiting) {
      isWaitingForUnlock = Boolean(waiting);
    },
    start(callbacks) {
      stageCallbacks = callbacks || null;
      triggeredMilestones = {};
      isWaitingForUnlock = false;
      introStartTime = performance.now();
    },
    replay() {
      triggeredMilestones = {};
      isWaitingForUnlock = false;
      introStartTime = performance.now();
    },
    getMetrics() {
      return getSceneMetrics();
    },
  };

  buildParticles();
  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(render);
})();

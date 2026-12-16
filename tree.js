/**
 * Procedural Canvas Renderer for:
 * 1. Starry midnight sky + layered falling glowing snow
 * 2. Lush frosted emerald Christmas tree with hundreds of needles,
 *    snow-dusted boughs, glossy ornaments, twinkling fairy lights & golden top star
 * 3. Optional luminous sparkle butterflies (inspired by Template 1 in the TikTok video)
 */

(function () {
  // Deterministic PRNG so the tree foliage stays rock-solid & gorgeous every load
  function createRNG(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /* ========================================================================
     1. STARRY NIGHT SKY & FALLING SNOW
     ======================================================================== */
  const skyCanvas = document.getElementById("skyCanvas");
  const skyCtx = skyCanvas.getContext("2d");

  let skyW = 0;
  let skyH = 0;
  let bgStars = [];
  let snowflakes = [];

  function initSky() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    skyW = window.innerWidth;
    skyH = window.innerHeight;
    skyCanvas.width = Math.floor(skyW * dpr);
    skyCanvas.height = Math.floor(skyH * dpr);
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const starCount = Math.min(180, Math.floor((skyW * skyH) / 9500));
    bgStars = Array.from({ length: starCount }, () => ({
      x: Math.random() * skyW,
      y: Math.random() * skyH * 0.86,
      r: 0.6 + Math.random() * 1.4,
      baseAlpha: 0.25 + Math.random() * 0.55,
      speed: 0.8 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.78 ? "#ffe9b8" : "#dceeff",
    }));

    const snowCount = Math.min(190, Math.floor((skyW * skyH) / 7800));
    snowflakes = Array.from({ length: snowCount }, () => createSnowflake(true));
  }

  function createSnowflake(randomY) {
    const depth = Math.random(); // 0 = far, 1 = close
    return {
      x: Math.random() * skyW,
      y: randomY ? Math.random() * skyH : -10 - Math.random() * 40,
      r: 0.9 + depth * 2.8,
      speedY: 0.35 + depth * 1.15,
      drift: (Math.random() - 0.5) * 0.35,
      swayAmp: 0.2 + depth * 0.65,
      swaySpeed: 0.006 + Math.random() * 0.015,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + depth * 0.62,
    };
  }

  function renderSky(t) {
    skyCtx.clearRect(0, 0, skyW, skyH);

    // Subtle twinkling stars
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      const twinkle = 0.5 + 0.5 * Math.sin(t * 0.001 * s.speed + s.phase);
      const alpha = s.baseAlpha * (0.4 + 0.6 * twinkle);
      skyCtx.fillStyle = s.tint;
      skyCtx.globalAlpha = alpha;
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fill();
    }

    // Soft glowing snow particles
    for (let i = 0; i < snowflakes.length; i++) {
      const f = snowflakes[i];
      f.y += f.speedY;
      f.x += f.drift + Math.sin(t * f.swaySpeed * 0.06 + f.phase) * f.swayAmp;

      if (f.y > skyH + 12) {
        snowflakes[i] = createSnowflake(false);
        continue;
      }
      if (f.x < -12) f.x = skyW + 12;
      if (f.x > skyW + 12) f.x = -12;

      const grad = skyCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.1);
      grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
      grad.addColorStop(0.55, `rgba(225, 242, 255, ${f.alpha * 0.55})`);
      grad.addColorStop(1, "rgba(225, 242, 255, 0)");

      skyCtx.globalAlpha = 1;
      skyCtx.fillStyle = grad;
      skyCtx.beginPath();
      skyCtx.arc(f.x, f.y, f.r * 2.1, 0, Math.PI * 2);
      skyCtx.fill();
    }
    skyCtx.globalAlpha = 1;
  }

  /* ========================================================================
     2. LUSH FROSTED EMERALD CHRISTMAS TREE + FAIRY LIGHTS + GOLDEN STAR
     ======================================================================== */
  const treeCanvas = document.getElementById("treeCanvas");
  const treeCtx = treeCanvas.getContext("2d");
  const W = treeCanvas.width;  // 720
  const H = treeCanvas.height; // 860
  const CX = W * 0.5;
  const TOP_Y = 104;
  const BOTTOM_Y = 772;
  const TREE_H = BOTTOM_Y - TOP_Y;

  // Offscreen static tree foliage cache for buttery-smooth 60fps animation
  const foliageCache = document.createElement("canvas");
  foliageCache.width = W;
  foliageCache.height = H;
  const fCtx = foliageCache.getContext("2d");

  const lights = [];
  const starDust = [];

  function halfWidthAt(progress) {
    // Natural conical pine silhouette with gentle organic flare near the bottom
    return 10 + Math.pow(progress, 0.96) * 246;
  }

  function buildTreeFoliage() {
    const rand = createRNG(20251225);
    fCtx.clearRect(0, 0, W, H);

    // Subtle wooden trunk peeking at bottom
    const trunkGrad = fCtx.createLinearGradient(CX - 26, BOTTOM_Y - 24, CX + 26, BOTTOM_Y + 34);
    trunkGrad.addColorStop(0, "#3b2314");
    trunkGrad.addColorStop(0.5, "#5c3820");
    trunkGrad.addColorStop(1, "#2a170c");
    fCtx.fillStyle = trunkGrad;
    fCtx.beginPath();
    fCtx.roundRect(CX - 24, BOTTOM_Y - 24, 48, 52, 8);
    fCtx.fill();

    // Soft internal emerald body silhouette so there are no awkward gaps
    const coreGrad = fCtx.createLinearGradient(CX, TOP_Y, CX, BOTTOM_Y);
    coreGrad.addColorStop(0, "#5ad98f");
    coreGrad.addColorStop(0.28, "#299c58");
    coreGrad.addColorStop(0.7, "#166b3a");
    coreGrad.addColorStop(1, "#0d4a28");
    fCtx.fillStyle = coreGrad;
    fCtx.beginPath();
    fCtx.moveTo(CX, TOP_Y + 4);
    fCtx.quadraticCurveTo(CX - 110, TOP_Y + TREE_H * 0.56, CX - 242, BOTTOM_Y - 8);
    fCtx.quadraticCurveTo(CX, BOTTOM_Y + 18, CX + 242, BOTTOM_Y - 8);
    fCtx.quadraticCurveTo(CX + 110, TOP_Y + TREE_H * 0.56, CX, TOP_Y + 4);
    fCtx.fill();

    // Draw rich layered pine boughs from bottom up to top
    const tiers = 26;
    for (let tier = tiers; tier >= 0; tier--) {
      const p = tier / tiers; // 0 = top, 1 = bottom
      const yBase = TOP_Y + 14 + p * (TREE_H - 18);
      const maxHW = halfWidthAt(p);
      const branchCount = Math.floor(10 + p * 34);

      for (let b = 0; b < branchCount; b++) {
        const u = branchCount === 1 ? 0 : (b / (branchCount - 1)) * 2 - 1; // -1 to 1
        const jitterX = (rand() - 0.5) * 18;
        const startX = CX + u * maxHW * 0.34;
        const startY = yBase - 14 + (rand() - 0.5) * 12;
        const tipX = CX + u * (maxHW + (rand() - 0.35) * 26) + jitterX;
        const tipY = yBase + 10 + Math.abs(u) * 20 + (rand() - 0.3) * 16;

        // Draw fluffy pine needle sprig along each branch
        const steps = 6 + Math.floor(p * 6);
        for (let s = 0; s <= steps; s++) {
          const frac = s / steps;
          const bx = startX + (tipX - startX) * frac;
          const by = startY + (tipY - startY) * frac;
          const sprigRadius = (10 + p * 14) * (1 - frac * 0.38);

          // Multi-tone pine needles radiating around sprig point
          const needleCount = 7;
          for (let n = 0; n < needleCount; n++) {
            const angle =
              Math.atan2(tipY - startY, tipX - startX) +
              (n - (needleCount - 1) / 2) * 0.44 +
              (rand() - 0.5) * 0.25;
            const len = sprigRadius * (0.65 + rand() * 0.65);
            const nx = bx + Math.cos(angle) * len;
            const ny = by + Math.sin(angle) * len;

            // Color shifts brighter & frostier near tips and upper center (luminous look!)
            const edgeBrightness = Math.min(1, frac * 0.72 + (1 - p) * 0.35 + rand() * 0.2);
            if (edgeBrightness > 0.88 && rand() > 0.34) {
              // Frosted snow-dusted needle tip
              fCtx.strokeStyle = `rgba(224, 255, 238, ${0.45 + rand() * 0.42})`;
              fCtx.lineWidth = 1.8 + rand() * 1.3;
            } else if (edgeBrightness > 0.56) {
              // Bright luminous emerald
              fCtx.strokeStyle = `rgba(${64 + Math.floor(rand() * 48)}, ${196 + Math.floor(rand() * 44)}, ${118 + Math.floor(rand() * 38)}, ${0.65 + rand() * 0.3})`;
              fCtx.lineWidth = 2.0 + rand() * 1.4;
            } else {
              // Deep lush pine green
              fCtx.strokeStyle = `rgba(${18 + Math.floor(rand() * 26)}, ${105 + Math.floor(rand() * 52)}, ${56 + Math.floor(rand() * 28)}, ${0.72 + rand() * 0.24})`;
              fCtx.lineWidth = 2.4 + rand() * 1.5;
            }

            fCtx.lineCap = "round";
            fCtx.beginPath();
            fCtx.moveTo(bx, by);
            fCtx.lineTo(nx, ny);
            fCtx.stroke();
          }
        }

        // Delicate snowy frost tuft resting on outer branch tips
        if (rand() > 0.38) {
          const frostR = 5 + rand() * 10 * (0.4 + p * 0.6);
          const frostGrad = fCtx.createRadialGradient(tipX, tipY - 2, 0, tipX, tipY - 2, frostR);
          frostGrad.addColorStop(0, "rgba(240, 255, 248, 0.78)");
          frostGrad.addColorStop(0.55, "rgba(182, 245, 214, 0.32)");
          frostGrad.addColorStop(1, "rgba(182, 245, 214, 0)");
          fCtx.fillStyle = frostGrad;
          fCtx.beginPath();
          fCtx.arc(tipX, tipY - 2, frostR, 0, Math.PI * 2);
          fCtx.fill();
        }
      }
    }

    // Soft shimmering golden-white garland ribbons draped across the tree
    for (let g = 0; g < 6; g++) {
      const pStart = 0.16 + g * 0.145;
      const pEnd = pStart + 0.085;
      const y1 = TOP_Y + pStart * TREE_H;
      const y2 = TOP_Y + pEnd * TREE_H;
      const hw1 = halfWidthAt(pStart) * 0.88;
      const hw2 = halfWidthAt(pEnd) * 0.9;

      fCtx.save();
      fCtx.strokeStyle = "rgba(255, 244, 198, 0.26)";
      fCtx.lineWidth = 3;
      fCtx.shadowColor = "rgba(255, 232, 150, 0.7)";
      fCtx.shadowBlur = 10;
      fCtx.beginPath();
      fCtx.moveTo(CX - hw1, y1);
      fCtx.quadraticCurveTo(CX, (y1 + y2) * 0.5 + 34, CX + hw2, y2);
      fCtx.stroke();
      fCtx.restore();
    }

    // Glossy festive baubles tucked among the needles
    const baubleColors = [
      { main: "#ff4d6d", rim: "#ffccd5" },
      { main: "#ffd166", rim: "#fff6cc" },
      { main: "#ff8fab", rim: "#ffe5ec" },
      { main: "#64dfdf", rim: "#d8f8f8" },
      { main: "#f8f9fa", rim: "#ffffff" },
    ];
    for (let i = 0; i < 42; i++) {
      const p = 0.14 + rand() * 0.82;
      const hw = halfWidthAt(p) * 0.82;
      const bx = CX + (rand() * 2 - 1) * hw;
      const by = TOP_Y + p * TREE_H + (rand() - 0.5) * 14;
      const r = 4.2 + rand() * 4.4;
      const col = baubleColors[Math.floor(rand() * baubleColors.length)];

      const bg = fCtx.createRadialGradient(bx - r * 0.35, by - r * 0.35, 0.8, bx, by, r);
      bg.addColorStop(0, col.rim);
      bg.addColorStop(0.45, col.main);
      bg.addColorStop(1, "rgba(15, 25, 35, 0.72)");

      fCtx.fillStyle = bg;
      fCtx.beginPath();
      fCtx.arc(bx, by, r, 0, Math.PI * 2);
      fCtx.fill();
    }

    // Pre-generate 160 twinkling fairy lights & micro sparkles across the tree
    lights.length = 0;
    const lightPalettes = [
      { core: "#ffffff", glow: "rgba(255, 245, 195, 0.9)" },
      { core: "#fff4bd", glow: "rgba(255, 214, 102, 0.92)" },
      { core: "#e8fff3", glow: "rgba(148, 255, 200, 0.85)" },
      { core: "#ffe4ec", glow: "rgba(255, 168, 204, 0.85)" },
    ];

    for (let i = 0; i < 165; i++) {
      const p = 0.04 + Math.pow(rand(), 0.72) * 0.94;
      const hw = halfWidthAt(p) * 0.92;
      const lx = CX + (rand() * 2 - 1) * hw;
      const ly = TOP_Y + 6 + p * (TREE_H - 10);
      const pal = lightPalettes[Math.floor(rand() * lightPalettes.length)];
      lights.push({
        x: lx,
        y: ly,
        r: 1.6 + rand() * 3.1,
        hasCross: rand() > 0.62,
        speed: 1.2 + rand() * 3.0,
        phase: rand() * Math.PI * 2,
        core: pal.core,
        glow: pal.glow,
      });
    }

    // Rising golden stardust around top star
    starDust.length = 0;
    for (let i = 0; i < 22; i++) {
      starDust.push({
        angle: rand() * Math.PI * 2,
        dist: 12 + rand() * 44,
        speed: 0.4 + rand() * 0.9,
        size: 1.2 + rand() * 2.2,
        phase: rand() * Math.PI * 2,
      });
    }
  }

  function drawFourPointSparkle(ctx, x, y, radius, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#fffbe6";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - radius, y);
    ctx.lineTo(x + radius, y);
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x, y + radius);
    ctx.stroke();
    ctx.restore();
  }

  /* ========================================================================
     2B. MAGICAL CHRISTMAS TREE ENTRANCE REVEAL STATE
     ======================================================================== */
  // Offscreen feathered mask buffer so the tree weaves smoothly bottom-to-top
  const revealBuf = document.createElement("canvas");
  revealBuf.width = W;
  revealBuf.height = H;
  const rCtx = revealBuf.getContext("2d");

  let revealStartTime = null;
  let revealActive = true;
  const spiralTrail = [];
  const starBurstSparks = [];
  let starBurstTriggered = false;

  const INTRO_SHOOT_END = 520;    // 0.00s - 0.52s: shooting star drops to tree base
  const INTRO_GROW_START = 460;   // 0.46s - 2.56s: spiral ribbon weaves tree bottom -> top
  const INTRO_GROW_DUR = 2100;
  const INTRO_STAR_START = 2480;  // 2.48s - 3.15s: top golden star bursts & ignites
  const INTRO_STAR_DUR = 680;
  const INTRO_LIGHTS_START = 2520; // 2.52s - 3.45s: fairy lights cascade top -> bottom
  const INTRO_TOTAL_END = 3900;

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function resetTreeReveal() {
    revealStartTime = performance.now();
    revealActive = true;
    spiralTrail.length = 0;
    starBurstSparks.length = 0;
    starBurstTriggered = false;
  }

  function spawnRevealSpark(x, y, warm = true) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.4 + Math.random() * 2.2;
    spiralTrail.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.55,
      size: 1.4 + Math.random() * 2.8,
      life: 1,
      decay: 0.018 + Math.random() * 0.022,
      color: warm
        ? Math.random() > 0.35 ? "#fff3b0" : "#ffd166"
        : Math.random() > 0.4 ? "#a7f3d0" : "#ffffff",
    });
  }

  function triggerStarBurst(x, y) {
    starBurstSparks.length = 0;
    for (let i = 0; i < 44; i++) {
      const ang = (Math.PI * 2 * i) / 44 + (Math.random() - 0.5) * 0.14;
      const spd = 1.6 + Math.random() * 4.8;
      starBurstSparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 1.8 + Math.random() * 3.0,
        life: 1,
        decay: 0.016 + Math.random() * 0.015,
        color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#fff2a6" : "#ffd166",
      });
    }
  }

  function drawGoldenTopStar(ctx, x, y, t, scaleFactor = 1, alphaFactor = 1) {
    if (scaleFactor <= 0.01 || alphaFactor <= 0.01) return;
    const pulse = (0.92 + 0.1 * Math.sin(t * 0.0032)) * scaleFactor;
    const outerR = 32 * pulse;
    const innerR = 13.5 * pulse;

    ctx.save();
    ctx.globalAlpha = alphaFactor;
    ctx.globalCompositeOperation = "lighter";

    // Large warm golden halo
    const halo = ctx.createRadialGradient(x, y, 2, x, y, 92 * pulse);
    halo.addColorStop(0, "rgba(255, 250, 210, 0.92)");
    halo.addColorStop(0.24, "rgba(255, 214, 92, 0.56)");
    halo.addColorStop(0.55, "rgba(255, 190, 64, 0.18)");
    halo.addColorStop(1, "rgba(255, 180, 40, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, 92 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rotating faint light beams behind star
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 0.00035);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      const beamGrad = ctx.createLinearGradient(0, 0, 62 * pulse, 0);
      beamGrad.addColorStop(0, "rgba(255, 245, 190, 0.42)");
      beamGrad.addColorStop(1, "rgba(255, 230, 140, 0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, -2.5);
      ctx.lineTo(62 * pulse, 0);
      ctx.lineTo(0, 2.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Stardust sparkles orbiting the top star
    for (let i = 0; i < starDust.length; i++) {
      const d = starDust[i];
      const ang = d.angle + t * 0.0005 * d.speed;
      const rad = (d.dist + Math.sin(t * 0.002 + d.phase) * 8) * scaleFactor;
      const sx = x + Math.cos(ang) * rad;
      const sy = y + Math.sin(ang) * rad;
      const a = (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 0.004 + d.phase))) * alphaFactor;
      ctx.fillStyle = `rgba(255, 248, 200, ${a})`;
      ctx.beginPath();
      ctx.arc(sx, sy, d.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "source-over";

    // Crisp 5-pointed golden star polygon
    const starGrad = ctx.createRadialGradient(x, y - 4, 2, x, y, outerR);
    starGrad.addColorStop(0, "#ffffff");
    starGrad.addColorStop(0.35, "#fff2a6");
    starGrad.addColorStop(0.75, "#ffd147");
    starGrad.addColorStop(1, "#e59b17");

    ctx.fillStyle = starGrad;
    ctx.shadowColor = "#ffe074";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Crisp white center glint
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.beginPath();
    ctx.arc(x, y, 5.5 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderTree(t) {
    treeCtx.clearRect(0, 0, W, H);

    if (revealStartTime === null) {
      revealStartTime = t;
    }
    const elapsed = t - revealStartTime;

    if (revealActive && elapsed < INTRO_TOTAL_END) {
      // --- 1. Shooting Star arriving at tree base (0.00s - 0.52s) ---
      if (elapsed <= INTRO_SHOOT_END) {
        const sp = Math.min(1, elapsed / INTRO_SHOOT_END);
        const easedSp = easeInOutCubic(sp);
        const sx = CX - 220 * (1 - easedSp);
        const sy = 50 + (BOTTOM_Y - 30) * easedSp;

        // Shooting star glowing tail
        treeCtx.save();
        treeCtx.globalCompositeOperation = "lighter";
        const tailX = sx - 85 * (1 - easedSp * 0.4);
        const tailY = sy - 110 * (1 - easedSp * 0.4);
        const tailGrad = treeCtx.createLinearGradient(sx, sy, tailX, tailY);
        tailGrad.addColorStop(0, "rgba(255, 252, 220, 0.95)");
        tailGrad.addColorStop(0.35, "rgba(255, 214, 102, 0.65)");
        tailGrad.addColorStop(1, "rgba(255, 214, 102, 0)");
        treeCtx.strokeStyle = tailGrad;
        treeCtx.lineWidth = 5;
        treeCtx.lineCap = "round";
        treeCtx.beginPath();
        treeCtx.moveTo(sx, sy);
        treeCtx.lineTo(tailX, tailY);
        treeCtx.stroke();

        const orb = treeCtx.createRadialGradient(sx, sy, 0, sx, sy, 28);
        orb.addColorStop(0, "#ffffff");
        orb.addColorStop(0.35, "rgba(255, 232, 138, 0.9)");
        orb.addColorStop(1, "rgba(255, 210, 90, 0)");
        treeCtx.fillStyle = orb;
        treeCtx.beginPath();
        treeCtx.arc(sx, sy, 28, 0, Math.PI * 2);
        treeCtx.fill();
        treeCtx.restore();

        if (Math.random() > 0.25) spawnRevealSpark(sx, sy, true);
      }

      // --- 2. Organic Bottom-to-Top Tree Foliage Weaving (0.46s - 2.56s) ---
      const growRaw = Math.max(0, Math.min(1, (elapsed - INTRO_GROW_START) / INTRO_GROW_DUR));
      const growP = easeInOutCubic(growRaw);

      if (growP > 0) {
        const revealY = BOTTOM_Y + 30 - growP * (TREE_H + 54);

        // Draw foliage with soft feathered vertical reveal mask on revealBuf
        rCtx.clearRect(0, 0, W, H);
        rCtx.globalCompositeOperation = "source-over";
        rCtx.drawImage(foliageCache, 0, 0);

        if (growP < 0.999) {
          rCtx.globalCompositeOperation = "destination-in";
          const maskGrad = rCtx.createLinearGradient(0, revealY - 46, 0, revealY + 72);
          maskGrad.addColorStop(0, "rgba(255,255,255,0)");
          maskGrad.addColorStop(0.55, "rgba(255,255,255,0.65)");
          maskGrad.addColorStop(1, "rgba(255,255,255,1)");
          rCtx.fillStyle = maskGrad;
          rCtx.fillRect(0, revealY - 46, W, H - (revealY - 46));
          rCtx.globalCompositeOperation = "source-over";
        }

        treeCtx.drawImage(revealBuf, 0, 0);

        // --- 3. Magical Rising Golden Spiral Ribbon tracing the tree ---
        if (growRaw < 1) {
          const turns = 3.6;
          const headAngle = growP * Math.PI * 2 * turns;
          const treeProgressFromTop = Math.max(0.01, 1 - growP);
          const headHW = halfWidthAt(treeProgressFromTop) * 1.06;
          const headX = CX + Math.cos(headAngle) * headHW;
          const headY = TOP_Y + treeProgressFromTop * TREE_H;

          // Draw trailing spiral light ribbon behind comet head
          treeCtx.save();
          treeCtx.globalCompositeOperation = "lighter";
          const segCount = 58;
          const span = 0.34;
          for (let s = 0; s < segCount; s++) {
            const f1 = s / segCount;
            const f2 = (s + 1) / segCount;
            const p1 = Math.max(0, growP - (1 - f1) * span);
            const p2 = Math.max(0, growP - (1 - f2) * span);
            if (p1 <= 0 && p2 <= 0) continue;

            const a1 = p1 * Math.PI * 2 * turns;
            const a2 = p2 * Math.PI * 2 * turns;
            const tp1 = Math.max(0.01, 1 - p1);
            const tp2 = Math.max(0.01, 1 - p2);
            const x1 = CX + Math.cos(a1) * halfWidthAt(tp1) * 1.06;
            const y1 = TOP_Y + tp1 * TREE_H;
            const x2 = CX + Math.cos(a2) * halfWidthAt(tp2) * 1.06;
            const y2 = TOP_Y + tp2 * TREE_H;

            // Dim ribbon slightly when behind tree (sin < 0) for true 3D depth
            const depthBoost = Math.sin(a2) >= 0 ? 1.0 : 0.42;
            const alpha = Math.pow(f2, 1.8) * 0.92 * depthBoost;

            treeCtx.strokeStyle =
              f2 > 0.72
                ? `rgba(255, 248, 200, ${alpha})`
                : `rgba(145, 255, 200, ${alpha * 0.85})`;
            treeCtx.lineWidth = 1.5 + f2 * 5.2 * depthBoost;
            treeCtx.lineCap = "round";
            treeCtx.beginPath();
            treeCtx.moveTo(x1, y1);
            treeCtx.lineTo(x2, y2);
            treeCtx.stroke();
          }

          // Luminous comet head
          const headGlow = treeCtx.createRadialGradient(headX, headY, 0, headX, headY, 34);
          headGlow.addColorStop(0, "#ffffff");
          headGlow.addColorStop(0.28, "rgba(255, 240, 165, 0.95)");
          headGlow.addColorStop(0.65, "rgba(116, 245, 178, 0.4)");
          headGlow.addColorStop(1, "rgba(116, 245, 178, 0)");
          treeCtx.fillStyle = headGlow;
          treeCtx.beginPath();
          treeCtx.arc(headX, headY, 34, 0, Math.PI * 2);
          treeCtx.fill();
          drawFourPointSparkle(treeCtx, headX, headY, 22, 0.95);
          treeCtx.restore();

          // Emit stardust along the rising spiral & growing edge
          spawnRevealSpark(headX, headY, true);
          spawnRevealSpark(
            CX + (Math.random() * 2 - 1) * headHW * 0.85,
            headY + (Math.random() - 0.5) * 18,
            false
          );
        }
      }

      // --- 4. Cascading Fairy Lights Ignition (2.52s - 3.45s) ---
      const lightWaveP = Math.max(0, Math.min(1, (elapsed - INTRO_LIGHTS_START) / 920));
      if (lightWaveP > 0) {
        const cascadeY = TOP_Y + lightWaveP * (TREE_H + 40);
        treeCtx.save();
        treeCtx.globalCompositeOperation = "lighter";
        for (let i = 0; i < lights.length; i++) {
          const l = lights[i];
          if (l.y > cascadeY) continue;
          const localPop = Math.min(1, (cascadeY - l.y) / 90);
          const wave = 0.5 + 0.5 * Math.sin(t * 0.0014 * l.speed + l.phase);
          const alpha = (0.25 + 0.75 * wave) * localPop;
          const glowR = l.r * (2.6 + wave * 2.2) * (0.6 + 0.4 * localPop);

          const g = treeCtx.createRadialGradient(l.x, l.y, 0, l.x, l.y, glowR);
          g.addColorStop(0, l.core);
          g.addColorStop(0.35, l.glow);
          g.addColorStop(1, "rgba(255, 255, 255, 0)");

          treeCtx.globalAlpha = alpha;
          treeCtx.fillStyle = g;
          treeCtx.beginPath();
          treeCtx.arc(l.x, l.y, glowR, 0, Math.PI * 2);
          treeCtx.fill();
        }
        treeCtx.restore();
      }

      // --- 5. Golden Top Star Ignition & Supernova Flash (2.48s - 3.16s) ---
      if (elapsed >= INTRO_STAR_START) {
        if (!starBurstTriggered) {
          starBurstTriggered = true;
          triggerStarBurst(CX, TOP_Y - 2);
        }
        const starP = Math.min(1, (elapsed - INTRO_STAR_START) / INTRO_STAR_DUR);
        const starScale = Math.max(0, easeOutBack(starP));
        drawGoldenTopStar(treeCtx, CX, TOP_Y - 2, t, starScale, Math.min(1, starP * 1.5));

        // Brief radial supernova ring flash
        if (starP < 0.7) {
          const fp = starP / 0.7;
          treeCtx.save();
          treeCtx.globalCompositeOperation = "lighter";
          const flashR = 20 + fp * 135;
          const flashG = treeCtx.createRadialGradient(CX, TOP_Y - 2, 0, CX, TOP_Y - 2, flashR);
          flashG.addColorStop(0, `rgba(255, 255, 235, ${(1 - fp) * 0.85})`);
          flashG.addColorStop(0.45, `rgba(255, 224, 120, ${(1 - fp) * 0.45})`);
          flashG.addColorStop(1, "rgba(255, 200, 80, 0)");
          treeCtx.fillStyle = flashG;
          treeCtx.beginPath();
          treeCtx.arc(CX, TOP_Y - 2, flashR, 0, Math.PI * 2);
          treeCtx.fill();
          treeCtx.restore();
        }
      }

      // Render & update floating reveal sparks + star burst sparks
      treeCtx.save();
      treeCtx.globalCompositeOperation = "lighter";
      for (let i = spiralTrail.length - 1; i >= 0; i--) {
        const sp = spiralTrail[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          spiralTrail.splice(i, 1);
          continue;
        }
        treeCtx.globalAlpha = sp.life;
        treeCtx.fillStyle = sp.color;
        treeCtx.beginPath();
        treeCtx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        treeCtx.fill();
      }
      for (let i = starBurstSparks.length - 1; i >= 0; i--) {
        const sp = starBurstSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.96;
        sp.vy = sp.vy * 0.96 + 0.05;
        sp.life -= sp.decay;
        if (sp.life <= 0) {
          starBurstSparks.splice(i, 1);
          continue;
        }
        treeCtx.globalAlpha = sp.life;
        treeCtx.fillStyle = sp.color;
        treeCtx.beginPath();
        treeCtx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        treeCtx.fill();
      }
      treeCtx.restore();
      return;
    }

    // Intro finished — steady full magical Christmas tree loop
    revealActive = false;
    treeCtx.drawImage(foliageCache, 0, 0);

    // Animated twinkling fairy lights
    treeCtx.save();
    treeCtx.globalCompositeOperation = "lighter";
    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      const wave = 0.5 + 0.5 * Math.sin(t * 0.0014 * l.speed + l.phase);
      const alpha = 0.25 + 0.75 * wave;
      const glowR = l.r * (2.6 + wave * 2.2);

      const g = treeCtx.createRadialGradient(l.x, l.y, 0, l.x, l.y, glowR);
      g.addColorStop(0, l.core);
      g.addColorStop(0.35, l.glow);
      g.addColorStop(1, "rgba(255, 255, 255, 0)");

      treeCtx.globalAlpha = alpha;
      treeCtx.fillStyle = g;
      treeCtx.beginPath();
      treeCtx.arc(l.x, l.y, glowR, 0, Math.PI * 2);
      treeCtx.fill();

      if (l.hasCross && wave > 0.65) {
        drawFourPointSparkle(treeCtx, l.x, l.y, l.r * 3.2 * wave, (wave - 0.55) * 1.9);
      }
    }
    treeCtx.restore();

    // Radiant 5-pointed golden star on apex
    drawGoldenTopStar(treeCtx, CX, TOP_Y - 2, t, 1, 1);
  }

  /* ========================================================================
     3. OPTIONAL LUMINOUS SPARKLE BUTTERFLIES (inspired by video Template 1)
     ======================================================================== */
  const bfCanvas = document.getElementById("butterflyCanvas");
  const bfCtx = bfCanvas.getContext("2d");
  let bfW = 0;
  let bfH = 0;
  let butterfliesEnabled = false;

  const butterflies = [
    { color: "#e879f9", glow: "rgba(232, 121, 249, 0.7)", cx: 0.34, cy: 0.42, rx: 90, ry: 48, speed: 0.52, phase: 0.3, scale: 1.05 },
    { color: "#67e8f9", glow: "rgba(103, 232, 249, 0.7)", cx: 0.66, cy: 0.36, rx: 105, ry: 55, speed: 0.46, phase: 2.1, scale: 1.15 },
    { color: "#fde68a", glow: "rgba(253, 230, 138, 0.7)", cx: 0.62, cy: 0.50, rx: 75, ry: 42, speed: 0.62, phase: 4.0, scale: 0.85 },
    { color: "#c084fc", glow: "rgba(192, 132, 252, 0.7)", cx: 0.37, cy: 0.28, rx: 85, ry: 38, speed: 0.58, phase: 1.4, scale: 0.8 },
  ];

  function initButterflies() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bfW = window.innerWidth;
    bfH = window.innerHeight;
    bfCanvas.width = Math.floor(bfW * dpr);
    bfCanvas.height = Math.floor(bfH * dpr);
    bfCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawButterfly(ctx, x, y, rot, flap, scale, color, glow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.fillStyle = glow;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 1.6;

    const wingScaleX = 0.35 + 0.65 * Math.abs(Math.cos(flap));
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * wingScaleX, 1);
      // Upper wing
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.bezierCurveTo(16, -24, 34, -14, 24, 2);
      ctx.bezierCurveTo(18, 6, 8, 4, 0, 2);
      ctx.fill();
      ctx.globalAlpha = 0.92;
      ctx.stroke();

      // Lower wing
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(18, 4, 22, 20, 8, 22);
      ctx.bezierCurveTo(2, 21, 1, 10, 0, 4);
      ctx.fill();
      ctx.globalAlpha = 0.85;
      ctx.stroke();

      // Sparkle dot inside wing
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(15, -7, 1.5, 0, Math.PI * 2);
      ctx.arc(10, 12, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.ellipse(0, 2, 1.8, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderButterflies(t) {
    bfCtx.clearRect(0, 0, bfW, bfH);
    if (!butterfliesEnabled) return;

    const sec = t * 0.001;
    for (let i = 0; i < butterflies.length; i++) {
      const b = butterflies[i];
      const angle = sec * b.speed + b.phase;
      const x = bfW * b.cx + Math.cos(angle) * b.rx;
      const y = bfH * b.cy + Math.sin(angle * 1.5) * b.ry;
      const vx = -Math.sin(angle) * b.rx * b.speed;
      const vy = Math.cos(angle * 1.5) * b.ry * b.speed * 1.5;
      const rot = Math.atan2(vy, vx) + Math.PI / 2;
      const flap = sec * 8.5 + b.phase * 3;
      drawButterfly(bfCtx, x, y, rot * 0.35, flap, b.scale, b.color, b.glow);
    }
  }

  // Expose controls for app.js
  window.ChristmasScene = {
    setButterflies(enabled) {
      butterfliesEnabled = Boolean(enabled);
      if (!butterfliesEnabled) {
        bfCtx.clearRect(0, 0, bfW, bfH);
      }
    },
    getButterflies() {
      return butterfliesEnabled;
    },
    replayReveal() {
      resetTreeReveal();
    },
  };

  /* ========================================================================
     MAIN ANIMATION LOOP
     ======================================================================== */
  buildTreeFoliage();
  initSky();
  initButterflies();

  window.addEventListener("resize", () => {
    initSky();
    initButterflies();
  });

  function animate(t) {
    renderSky(t);
    renderTree(t);
    renderButterflies(t);
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();

(() => {
  const canvas = document.getElementById("dust-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let particles = [];
  const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };

  const COLORS = [
    "226, 185, 175", // warm dust rose
    "243, 238, 247", // soft ivory
    "192, 182, 203"  // muted lavender
  ];

  function createParticles() {
    const area = width * height;
    const maxParticles = width < 640 ? 30 : 70;
    const count = Math.max(20, Math.min(maxParticles, Math.floor(area / 22000)));
    particles = Array.from({ length: count }, () => {
      const depth = 0.35 + Math.random() * 0.85;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: (0.8 + Math.random() * 1.9) * depth,
        vx: (Math.random() - 0.35) * 0.18 * depth,
        vy: -(0.08 + Math.random() * 0.24) * depth,
        baseAlpha: 0.16 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.008 + Math.random() * 0.015,
        depth,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      };
    });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  }

  function drawFrame(animate) {
    ctx.clearRect(0, 0, width, height);

    pointer.x += (pointer.targetX - pointer.x) * 0.04;
    pointer.y += (pointer.targetY - pointer.y) * 0.04;
    const offsetX = (pointer.x - 0.5) * 24;
    const offsetY = (pointer.y - 0.5) * 24;

    for (const p of particles) {
      if (animate) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.twinkleSpeed;

        if (p.y < -12) p.y = height + 12;
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
      }

      const alpha = p.baseAlpha * (0.65 + 0.35 * Math.sin(p.phase));
      const px = p.x - offsetX * p.depth;
      const py = p.y - offsetY * p.depth;

      const glowRadius = p.r * 3.4;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, glowRadius);
      grad.addColorStop(0, `rgba(${p.color}, ${alpha})`);
      grad.addColorStop(0.45, `rgba(${p.color}, ${alpha * 0.35})`);
      grad.addColorStop(1, `rgba(${p.color}, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, glowRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    if (document.hidden || motionQuery.matches) return;
    drawFrame(true);
    rafId = window.requestAnimationFrame(loop);
  }

  function start() {
    window.cancelAnimationFrame(rafId);
    if (motionQuery.matches) {
      drawFrame(false);
    } else if (!document.hidden) {
      loop();
    }
  }

  window.addEventListener("resize", () => {
    resize();
    if (motionQuery.matches) drawFrame(false);
  });

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      pointer.targetX = e.clientX / Math.max(width, 1);
      pointer.targetY = e.clientY / Math.max(height, 1);
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(rafId);
    } else {
      start();
    }
  });

  motionQuery.addEventListener("change", start);

  resize();
  start();
})();

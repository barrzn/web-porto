/* ==========================================================================
   WIND HERO — Partikel kipas yang mengembang dari bawah ke atas & sinkron zoom
   ========================================================================== */
(function () {
  const c = document.getElementById("wind");
  const hero = document.querySelector(".kp");
  if (!c || !hero || !c.getContext) return;

  const ctx = c.getContext("2d");
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PHI = 1.61803398875;
  const R = [0, 0.32, 1, 1];
  const P = [];
  let W = 0;
  let H = 0;
  let t = 0;
  let vis = true;
  let last = 0;

  function getFanZoom() {
    return (window.__portfolioState && window.__portfolioState.fanZoom) || 0;
  }

  function targetCount() {
    if (W <= 640) return 90;
    if (W <= 1024) return 130;
    return 170;
  }

  function spawn(p) {
    p.x = (R[0] + Math.random() * (R[2] - R[0])) * W;
    p.y = (R[1] + Math.random() * (R[3] - R[1])) * H;
    p.a = 0;
    p.l = 80 + Math.random() * 160;
  }

  function syncParticles() {
    const n = targetCount();
    while (P.length < n) {
      const p = {};
      spawn(p);
      P.push(p);
    }
    if (P.length > n) P.length = n;
  }

  function resize() {
    W = hero.clientWidth;
    H = hero.clientHeight;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(W * d);
    c.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, W, H);
    syncParticles();
  }

  function field(x, y, z) {
    const cx = W * 0.5;
    const cy = H * (1 + (PHI - 1) * 0.28);
    const spread = 0.38 + z * 0.14;
    return Math.atan2(y - cy, x - cx) + spread * Math.sin(Math.hypot(x - cx, y - cy) * 0.012 - t * 3);
  }

  function step() {
    const z = getFanZoom();
    t += 0.004 + z * 0.003;
    const speed = 2.4 + z * 1.9;
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "rgba(28, 28, 26, " + (0.55 + z * 0.15).toFixed(3) + ")";
    ctx.lineWidth = 1.2 + z * 0.45;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      const th = field(p.x, p.y, z);
      const nx = p.x + Math.cos(th) * speed;
      const ny = p.y + Math.sin(th) * speed;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      p.x = nx;
      p.y = ny;
      if (++p.a > p.l || nx < R[0] * W || nx > R[2] * W || ny < R[1] * H || ny > R[3] * H) {
        spawn(p);
      }
    }
  }

  function fade() {
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.07)";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  }

  resize();
  if (rm) {
    for (let k = 0; k < 160; k++) step();
    return;
  }

  function loop(ts) {
    if (!vis) return;
    requestAnimationFrame(loop);
    if (hero.dataset.off || ts - last < 33) return;
    last = ts;
    if (hero.clientWidth !== W || hero.clientHeight !== H) resize();
    fade();
    step();
    step();
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      const was = vis;
      vis = e[0].isIntersecting;
      if (vis && !was) requestAnimationFrame(loop);
    }).observe(hero);
  }
  requestAnimationFrame(loop);
})();

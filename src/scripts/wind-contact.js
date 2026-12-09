/* ==========================================================================
   WIND CONTACT — Hembusan garis angin tipis dari arah acak pada section kontak
   ========================================================================== */
(function () {
  const cv = document.getElementById("windContact");
  if (!cv || !cv.getContext) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
    cv.style.display = "none";
    return;
  }

  const ctx = cv.getContext("2d");
  let W = 0;
  let H = 0;
  let dpr = 1;
  const streaks = [];
  let nextGust = 0;
  let raf = 0;
  let last = 0;
  let flip = false;
  const SEG = 64;
  const MAXA = 0.3;
  let sdt = 0.016;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function gust(pre) {
    flip = !flip;
    const ang = (flip ? -0.6 : Math.PI - 0.6) + (Math.random() - 0.5) * 0.2;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const reach = Math.abs(dx) * W + Math.abs(dy) * H;
    const cx = W / 2;
    const cy = H / 2;
    const n = 1 + Math.floor(Math.random() * 3);
    const speed = 260 + Math.random() * 200;

    for (let i = 0; i < n; i++) {
      const off = (Math.random() - 0.5) * (Math.abs(dy) * W + Math.abs(dx) * H);
      const len = 340 + Math.random() * 320;
      const back = reach / 2 + len;
      streaks.push({
        dx,
        dy,
        px: -dy,
        py: dx,
        x: cx - dx * back + -dy * off,
        y: cy - dy * back + dx * off,
        travel: 0,
        max: back * 2 + len,
        len,
        speed: speed * (0.8 + Math.random() * 0.4),
        amp: 14 + Math.random() * 18,
        freq: 0.009 + Math.random() * 0.008,
        ph: Math.random() * 6.28,
        a: MAXA * (0.45 + Math.random() * 0.55),
        delay: Math.random() * 0.3,
      });
    }
    if (pre) {
      for (let j = streaks.length - n; j < streaks.length; j++) {
        streaks[j].travel = Math.random() * streaks[j].max;
        streaks[j].delay = 0;
      }
    }
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const raw = Math.min((t - last) / 1000 || 0.016, 0.05);
    last = t;
    sdt += (raw - sdt) * 0.15;
    const dt = sdt;

    if (t > nextGust) {
      gust(false);
      nextGust = t + 1500;
    }

    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 0.7;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (let i = streaks.length - 1; i >= 0; i--) {
      const s = streaks[i];
      if (s.delay > 0) {
        s.delay -= dt;
        continue;
      }
      s.travel += s.speed * dt;
      if (s.travel > s.max) {
        streaks.splice(i, 1);
        continue;
      }
      const hx = s.x + s.dx * s.travel;
      const hy = s.y + s.dy * s.travel;
      const pts = [];
      for (let k = 0; k <= SEG; k++) {
        const u = k / SEG;
        const d = u * s.len;
        const wob = Math.sin((s.travel - d) * s.freq + s.ph) * s.amp * Math.sin(u * Math.PI);
        pts.push(hx - s.dx * d + s.px * wob, hy - s.dy * d + s.py * wob);
      }
      const g = ctx.createLinearGradient(pts[0], pts[1], pts[pts.length - 2], pts[pts.length - 1]);
      g.addColorStop(0, "rgba(28,28,26,0)");
      g.addColorStop(0.5, "rgba(28,28,26," + s.a.toFixed(3) + ")");
      g.addColorStop(1, "rgba(28,28,26,0)");
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let m = 2; m < pts.length; m += 2) ctx.lineTo(pts[m], pts[m + 1]);
      ctx.stroke();
    }
  }

  const sec = cv.parentNode;
  let on = false;
  let offT = 0;

  function start() {
    if (raf) return;
    size();
    for (let q = 0; q < 5; q++) gust(true);
    last = performance.now();
    nextGust = last;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    streaks.length = 0;
    ctx.clearRect(0, 0, W, H);
  }

  function settled() {
    if (!sec || sec.style.transform || sec.style.opacity !== "") return false;
    const r = sec.getBoundingClientRect();
    const vh = window.innerHeight;
    return on ? r.top < vh * 0.8 && r.bottom > vh * 0.2 : r.top < vh * 0.5 && r.bottom > vh * 0.5;
  }

  function check() {
    const now = settled();
    if (now === on) return;
    on = now;
    clearTimeout(offT);
    if (on) {
      start();
      cv.style.opacity = "1";
    } else {
      cv.style.opacity = "0";
      offT = setTimeout(function () {
        if (!on) stop();
      }, 900);
    }
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(function () {
      if (raf) size();
    }).observe(cv);
  }
  setInterval(check, 200);
})();

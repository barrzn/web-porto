/* ==========================================================================
   TRANSITIONS — SEMUA efek perpindahan halaman, tirai, zoom, Lenis & GSAP
   ========================================================================== */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

(function () {
  "use strict";

  const PHI = 1.61803398875;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const body = document.body;

  const MOTION = {
    wheelSpeed: 0.79,
    smoothness: 0.1,
    // [PRELOADER - DINONAKTIFKAN]
    // introSeconds: 1.6,
  };

  let lenis = null;
  let motionOn = !!(gsap && ScrollTrigger) && !reduce;
  if (motionOn) root.classList.add("gx");

  const state = (window.__portfolioState = window.__portfolioState || {
    expandedProjects: false,
    fanZoom: 0,
  });

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function scrollInstant(top) {
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(top, { immediate: true, force: true });
      return;
    }
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, top);
    root.style.scrollBehavior = prev || "";
  }

  function smoothTo(top) {
    if (lenis) {
      lenis.scrollTo(top, {
        duration: 1.5,
        easing: function (t) {
          return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        },
      });
    } else {
      window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
    }
  }

  function naturalTop(el) {
    if (!el) return null;
    const z = el.previousElementSibling;
    if (!root.classList.contains("fx") || !z || !z.classList.contains("zz"))
      return null;
    return (
      z.getBoundingClientRect().bottom +
      parseFloat(getComputedStyle(z).marginBottom)
    );
  }

  function offsetTopOf(el, pad) {
    if (!el) return 0;
    if (root.classList.contains("fx")) {
      if (el.id === "tentang") {
        el = el.parentNode;
        pad = 0;
      }
      if (el.id === "proyek") {
        el = el.parentNode;
        pad = 0;
      }
    }
    const n = naturalTop(el);
    if (n !== null) return n + window.pageYOffset;
    return el.getBoundingClientRect().top + window.pageYOffset - (pad || 0);
  }

  // Ekspos helper scroll agar section (mis. Projects tombol Less) bisa memakainya
  window.__portfolioScrollToSection = function (id, pad) {
    const el = document.getElementById(id);
    if (el) smoothTo(offsetTopOf(el, pad ?? 24));
  };

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      body.classList.add("loaded");
    });
  });

  /* Progress bar */
  (function () {
    const prog = document.getElementById("prog");
    if (!prog) return;
    let ticking = false;

    function update() {
      const max = body.scrollHeight - window.innerHeight;
      const ratio =
        max > 0 ? Math.max(0, Math.min(window.scrollY / max, 1)) : 0;
      prog.style.transform = "scaleX(" + ratio + ")";
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true },
    );
    window.addEventListener("resize", update);
    update();
  })();

  /* Anchor links (#home, #tentang, #proyek, #blog, #kontak) */
  (function () {
    $$("a.top, .kp a[href^='#']").forEach(function (link) {
      link.addEventListener("click", function (e) {
        const href = this.getAttribute("href");
        if (!href || href.charAt(0) !== "#") return;
        e.preventDefault();
        const targetId = href.slice(1);

        if (targetId === "home") {
          smoothTo(0);
        } else {
          const el = document.getElementById(targetId);
          if (!el) return;
          smoothTo(offsetTopOf(el, 24));
        }

        history.pushState(null, "", href);
      });
    });
  })();

  /* ======================================================================
     MOTION LAYER — GSAP + ScrollTrigger + Lenis
     ====================================================================== */
  if (motionOn) {
    try {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      // [PRELOADER - DINONAKTIFKAN]
      // const skipIntro = /^#(tentang|proyek|blog|kontak)$/.test(location.hash);
      // const curtain = document.getElementById("curtain");

      if (Lenis) {
        lenis = new Lenis({
          lerp: MOTION.smoothness,
          wheelMultiplier: MOTION.wheelSpeed,
          smoothWheel: true,
          syncTouch: false,
        });
        window.lenis = lenis;
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(function (t) {
          lenis.raf(t * 1000);
        });
        gsap.ticker.lagSmoothing(0);
        // [PRELOADER - DINONAKTIFKAN]
        // if (!skipIntro) lenis.stop();
      }

      $$("#tentang .rv").forEach(function (el) {
        el.classList.remove("rv");
      });

      // Animasi masuk langsung saat halaman dibuka (tanpa preloader)
      if (!location.hash && !(window.__reloadScrollY > 0)) {
        window.scrollTo(0, 0);
        gsap.from(".kp-ctr > *", {
          y: 24,
          opacity: 0,
          duration: 1.05,
          stagger: 0.08,
          delay: 0.08,
          ease: "expo.out",
          clearProps: "transform",
        });
      }

      /* [PRELOADER - DINONAKTIFKAN]
      let heroTl = null;
      if (!skipIntro) {
        if (window.scrollY === 0 || !location.hash) window.scrollTo(0, 0);
        heroTl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
        heroTl.from(".kp-ctr > *", { y: 24, opacity: 0, duration: 1.1, stagger: 0.08, clearProps: "transform" }, 0.1);
      } else if (curtain) {
        curtain.style.display = "none";
      }

      function finishIntro() {
        gsap.killTweensOf(".gx-wind-line");
        if (curtain) curtain.style.display = "none";
        if (lenis) lenis.start();
        ScrollTrigger.refresh();
      }

      function playIntro() {
        const counter = { v: 0 };
        const num = document.getElementById("curtainNum");
        const bar = document.getElementById("curtainBar");

        $$(".gx-wind-line").forEach(function (line, i) {
          const len = line.getTotalLength();
          const dash = len * (0.28 + (i % 3) * 0.06);
          gsap.set(line, {
            strokeDasharray: dash + " " + (len + dash),
            strokeDashoffset: dash * 0.6,
            opacity: i % 2 === 0 ? 0.24 : 0.32,
          });
          gsap.to(line, {
            strokeDashoffset: -len,
            duration: 1.45 + (i % 4) * 0.2,
            delay: (i % 3) * 0.08,
            ease: "none",
            repeat: -1,
          });
        });

        const tl = gsap.timeline({ onComplete: finishIntro });
        tl.to(bar, { scaleX: 1, duration: MOTION.introSeconds, ease: "power2.inOut" }, 0)
          .to(
            counter,
            {
              v: 100,
              duration: MOTION.introSeconds,
              ease: "power2.inOut",
              onUpdate: function () {
                if (num) num.textContent = Math.round(counter.v);
              },
            },
            0
          )
          .to(".gx-wind", { x: 60, opacity: 0, duration: 0.45, ease: "power2.in" }, ">+0.1")
          .to(".gx-curtain-in > *", { y: -16, opacity: 0, duration: 0.45, ease: "power2.in", stagger: 0.05 }, "<")
          .to(curtain, { yPercent: -100, duration: 1.05, ease: "expo.inOut" }, ">-0.1")
          .call(
            function () {
              if (heroTl) heroTl.play(0);
            },
            null,
            "<0.45"
          );
      }

      if (!skipIntro && curtain) {
        const fontsReady =
          document.fonts && document.fonts.ready
            ? Promise.race([
                document.fonts.ready,
                new Promise(function (r) {
                  setTimeout(r, 1200);
                }),
              ])
            : Promise.resolve();
        fontsReady.then(playIntro);
      }
      */

      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const qt = function (el, prop, dur) {
          return gsap.quickTo(el, prop, {
            duration: dur || 0.9,
            ease: "power3.out",
          });
        };

        $$(".proj .p").forEach(function (card) {
          const shotIn = $(".shot-in", card);
          const pb = $(".pb", card);
          if (!shotIn || !pb) return;
          const sx = qt(shotIn, "x", 0.7);
          const sy = qt(shotIn, "y", 0.7);
          const px = qt(pb, "x", 0.8);
          const py = qt(pb, "y", 0.8);
          card.addEventListener("pointerenter", function (e) {
            if (e.pointerType !== "mouse") return;
            gsap.to(shotIn, { scale: 1.08, duration: 0.7, ease: "power3.out" });
          });
          card.addEventListener("pointermove", function (e) {
            if (e.pointerType !== "mouse") return;
            const r = card.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            sx(nx * -22);
            sy(ny * -14);
            px(nx * 8);
            py(ny * 5);
          });
          card.addEventListener("pointerleave", function () {
            gsap.to(shotIn, { scale: 1, duration: 0.8, ease: "power3.out" });
            sx(0);
            sy(0);
            px(0);
            py(0);
          });
        });
      }

      if ("ResizeObserver" in window && document.getElementById("page")) {
        let rt = 0;
        new ResizeObserver(function () {
          clearTimeout(rt);
          rt = setTimeout(function () {
            ScrollTrigger.refresh();
          }, 250);
        }).observe(document.getElementById("page"));
      }
    } catch (err) {
      console.warn("Motion layer dinonaktifkan:", err);
      motionOn = false;
      root.classList.remove("gx");
      if (lenis) {
        try {
          lenis.destroy();
        } catch (e2) {}
        lenis = null;
      }
      // [PRELOADER - DINONAKTIFKAN]
      // const c = document.getElementById("curtain");
      // if (c) c.style.display = "none";
    }
  }

  /* Fallback IntersectionObserver jika reduced-motion atau .fx tidak aktif */
  if ("IntersectionObserver" in window && !reduce) {
    root.classList.add("js");
    const revealIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("show");
          revealIO.unobserve(entry.target);
          setTimeout(function () {
            entry.target.classList.add("settled");
          }, 1600);
        });
      },
      { threshold: 0.15 },
    );
    $$(".rv").forEach(function (el) {
      revealIO.observe(el);
    });

    const cardIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const idx = Number(el.dataset.idx || 0);
          el.style.setProperty("--pd", (idx % 2) * 0.09 + "s");
          el.classList.add("show");
          cardIO.unobserve(el);
          setTimeout(function () {
            el.classList.add("settled");
          }, 1500);
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    $$(".proj .p").forEach(function (card, i) {
      card.dataset.idx = i;
      cardIO.observe(card);
    });
  }

  /* ---------- TRANSISI: Tirai (.sheet, .t2, .t3) + Smooth Zoom Kipas + Zoom ke Kontak ---------- */
  (function () {
    if (reduce) return;
    const hero = document.querySelector(".kp");
    const fanBg = document.getElementById("kpBg");
    const heroCtr = document.getElementById("kpCtr");
    const sheet = document.getElementById("sheet");
    if (!hero || !sheet) return;

    root.classList.add("fx");
    $$(".rv").forEach(function (el) {
      el.classList.remove("rv");
    });

    function clamp(v) {
      return Math.max(0, Math.min(1, v));
    }
    function ease(v, a, b) {
      const t = clamp((v - a) / (b - a));
      return t * t * (3 - 2 * t);
    }

    const t2 = document.getElementById("t2");
    const about = document.getElementById("tentang");
    function curtain2(vh) {
      if (!t2 || !about) return;
      const top = t2.getBoundingClientRect().top;
      about.style.top = Math.min(0, vh - about.offsetHeight) + "px";
      const t = ease((vh - top) / vh, 0.3, 0.9);
      about.style.transform = t
        ? "translateY(" + -t * vh * 0.12 + "px) scale(" + (1 - t * 0.08) + ")"
        : "";
      about.style.opacity = t ? 1 - t * 0.6 : "";
      about.style.visibility = top <= 0 ? "hidden" : "";
      t2.style.setProperty(
        "--r2",
        Math.round(48 * clamp(top / (vh * 0.4))) + "px",
      );
    }

    const t3 = document.getElementById("t3");
    const proj = document.getElementById("proyek");
    function curtain3(vh) {
      if (!t3 || !proj) return;
      const top = t3.getBoundingClientRect().top;
      proj.style.top = Math.min(0, vh - proj.offsetHeight) + "px";
      const t = ease((vh - top) / vh, 0.3, 0.9);
      proj.style.transform = t
        ? "translateY(" + -t * vh * 0.12 + "px) scale(" + (1 - t * 0.08) + ")"
        : "";
      proj.style.opacity = t ? 1 - t * 0.6 : "";
      proj.style.visibility = top <= 0 ? "hidden" : "";
      t3.style.setProperty(
        "--r3",
        Math.round(48 * clamp(top / (vh * 0.4))) + "px",
      );
    }

    let targetFanT = 0;
    let smoothFanT = 0;

    function updateHeroTarget(vh) {
      const h = hero.offsetHeight;
      const top = sheet.getBoundingClientRect().top;
      hero.style.top = Math.min(0, vh - h) + "px";
      targetFanT = ease((vh - top) / vh, 0, 0.92);
      sheet.style.setProperty(
        "--r",
        Math.round(48 * clamp(top / (vh * 0.4))) + "px",
      );
      const off = top <= 0;
      hero.style.visibility = off ? "hidden" : "";
      if (off !== !!hero.dataset.off) {
        if (off) hero.dataset.off = "1";
        else delete hero.dataset.off;
      }
    }

    function renderHeroZoom() {
      smoothFanT += (targetFanT - smoothFanT) * 0.1;
      if (Math.abs(targetFanT - smoothFanT) < 0.0004) smoothFanT = targetFanT;
      state.fanZoom = smoothFanT;

      if (fanBg) {
        const fanScale = 1 + smoothFanT * (PHI - 1);
        fanBg.style.transform =
          smoothFanT > 0 ? "scale(" + fanScale.toFixed(4) + ")" : "";
        fanBg.style.opacity =
          smoothFanT > 0 ? (1 - smoothFanT * 0.25).toFixed(4) : "";
      }

      if (heroCtr) {
        const textScale = 1 - smoothFanT * 0.075;
        const textY = -smoothFanT * 10;
        heroCtr.style.transform =
          smoothFanT > 0
            ? "translate3d(0," +
              textY.toFixed(2) +
              "%,0) scale(" +
              textScale.toFixed(4) +
              ")"
            : "";
        heroCtr.style.opacity =
          smoothFanT > 0 ? (1 - smoothFanT * 0.65).toFixed(4) : "";
      }
    }

    function zoom() {
      $$(".zz").forEach(function (z) {
        const sec = z.nextElementSibling;
        if (!sec) return;
        const r = z.getBoundingClientRect();
        const total =
          r.height + parseFloat(getComputedStyle(z).marginBottom) || 1;
        const p = clamp(-r.top / total);
        const g = ease(p, 0, 0.85);
        const u = ease(p, 0.6, 0.95);
        const word = z.querySelector(".zz-word");
        const lab = z.querySelector(".zz-lab");
        if (word) {
          word.style.transform = g ? "scale(" + (1 + g * g * 14) + ")" : "";
          word.style.opacity = 1 - ease(p, 0.55, 0.8);
        }
        if (lab) {
          lab.style.opacity = 1 - ease(p, 0, 0.25);
        }
        const top = r.bottom + parseFloat(getComputedStyle(z).marginBottom);
        sec.style.opacity = u < 1 ? u.toFixed(3) : "";
        sec.style.pointerEvents = u < 0.5 ? "none" : "";
        const hold = r.top <= 0 && top > 0.5;
        sec.style.transform = hold
          ? "translateY(" + -top + "px) scale(" + (0.9 + u * 0.1) + ")"
          : "";
      });
    }

    const enter = [
      [
        "pair",
        [
          ["#tentang .about-head-wrap", "l"],
          ["#tentang .about-visual", "r"],
          ["#tentang .about-copy", "l"],
          ["#tentang .tech-marquee", "l"],
          ["#tentang .kpi-card", "lbr"],
        ],
      ],
      [
        "proyek",
        [
          ["#proyek .ps-title", "b"],
          ["#proyek .ps-sub", "b"],
          ["#ptabs", "b"],
          ["#proyek .proj .p", "lr"],
          ["#moreWrap", "b"],
        ],
      ],
      [
        "blog",
        [
          ["#blog .ps-title", "b"],
          ["#blog .ps-sub", "b"],
          ["#blFeat", "b"],
          ["#blog .bl-card", "lr"],
        ],
      ],
      [
        "kontak",
        [
          ["#kontak h2", "l"],
          ["#kontak > div > p", "l"],
          ["#kontak .clist li", "l"],
          ["#kontak .cf", "r"],
        ],
      ],
    ];

    function reveal(vh) {
      const atEnd = window.scrollY + vh >= root.scrollHeight - 4;
      enter.forEach(function (g) {
        const box = document.getElementById(g[0]);
        if (!box) return;
        const n = naturalTop(box);
        const top = n !== null ? n : box.getBoundingClientRect().top;
        let order = 0;
        g[1].forEach(function (rule) {
          $$(rule[0]).forEach(function (el, i) {
            const dir =
              rule[1].length > 1 ? rule[1].charAt(i % rule[1].length) : rule[1];
            if (!el.hasAttribute("data-in")) el.setAttribute("data-in", dir);
            if (top > vh * 0.9) {
              el.classList.remove("in");
              el.style.removeProperty("--d");
              return;
            }
            if (el.classList.contains("in") || !el.getClientRects().length)
              return;
            if (
              top < vh * 0.35 &&
              (atEnd || el.getBoundingClientRect().top < vh * 0.92)
            ) {
              el.style.setProperty("--d", Math.min(order++ * 0.09, 0.54) + "s");
              el.classList.add("in");
            }
          });
        });
      });
    }

    let key = "";
    function frame() {
      requestAnimationFrame(frame);
      const vh = window.innerHeight;
      const now = [
        window.scrollY,
        vh,
        window.innerWidth,
        root.scrollHeight,
      ].join();
      if (now !== key) {
        key = now;
        updateHeroTarget(vh);
        curtain2(vh);
        curtain3(vh);
        zoom();
        reveal(vh);
      }
      if (Math.abs(targetFanT - smoothFanT) > 0.0001) {
        renderHeroZoom();
      }
    }

    let userScrolled = false;
    ["wheel", "touchstart", "keydown"].forEach(function (evt) {
      window.addEventListener(
        evt,
        function () {
          userScrolled = true;
          delete window.__reloadScrollY;
        },
        { passive: true, once: true },
      );
    });

    function syncCurtainsNow() {
      const vh = window.innerHeight;
      updateHeroTarget(vh);
      curtain2(vh);
      curtain3(vh);
      zoom();
      reveal(vh);
    }

    function toHash() {
      const id = location.hash.slice(1);
      if (
        id === "tentang" ||
        id === "proyek" ||
        id === "blog" ||
        id === "kontak"
      ) {
        const target = document.getElementById(id);
        if (target) {
          scrollInstant(offsetTopOf(target, 0));
          syncCurtainsNow();
        }
      } else {
        scrollInstant(0);
        syncCurtainsNow();
      }
      root.classList.remove("has-hash");
    }

    function restoreInitialPosition() {
      if (
        typeof window.__reloadScrollY === "number" &&
        window.__reloadScrollY > 0
      ) {
        const maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
        const targetY = Math.min(window.__reloadScrollY, maxScroll);
        scrollInstant(targetY);
        syncCurtainsNow();
        root.classList.remove("has-hash");
        return;
      }
      toHash();
    }

    // Lompat seketika saat DOM siap (tanpa menunggu window.load 1 detik)
    restoreInitialPosition();

    // Koreksi ulang posisi jika tinggi gambar bergeser setelah load & user belum scroll
    window.addEventListener("load", function () {
      if (!userScrolled) {
        restoreInitialPosition();
      }
      delete window.__reloadScrollY;
    });

    window.addEventListener("hashchange", function () {
      delete window.__reloadScrollY;
      toHash();
    });
    requestAnimationFrame(frame);
  })();
})();

(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Theme toggle */
  try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch (e) {}
  document.getElementById("theme").addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    onTheme();
  });

  /* Galaxy background: soft nebula, a few stars, gentle parallax */
  const cv = document.getElementById("sky");
  const cx = cv.getContext("2d");
  const isLight = () => root.dataset.theme === "light";
  let W, H, stars = [], neb, nx = 0, ny = 0, mx = -9999, my = -9999, shoot = null, nextShoot = 6000;

  function makeNebula() {
    const w = Math.ceil(W * 1.25), h = Math.ceil(H * 1.25), R = Math.max(w, h);
    const k = isLight() ? 0.5 : 1;
    neb = document.createElement("canvas");
    neb.width = w; neb.height = h;
    const g = neb.getContext("2d");
    const blob = (x, y, r, c, a, sx = 1, rot = 0) => {
      g.save();
      g.translate(x * w, y * h); g.rotate(rot); g.scale(sx, 1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
      gr.addColorStop(0, `rgba(${c},${a * k})`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr;
      g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      g.restore();
    };
    blob(0.2, 0.25, R * 0.3, "30,64,120", 0.28);
    blob(0.85, 0.75, R * 0.32, "14,116,144", 0.2);
    blob(0.5, 0.95, R * 0.25, "176,98,38", 0.09);
    /* the galaxy band, tilted and stretched */
    blob(0.76, 0.34, R * 0.2, "70,130,200", 0.24, 3, -0.45);
    blob(0.76, 0.34, R * 0.07, "255,236,205", 0.14, 2.4, -0.45);
  }

  function makeStars() {
    const n = Math.round((W * H) / 10500);
    stars = Array.from({ length: n }, (_, i) => {
      const q = Math.random();
      const z = i < 5 ? 3 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3;
      return {
        x: Math.random() * W, y: Math.random() * H, z,
        r: i < 5 ? 1.7 : [0, 0.6, 0.9, 1.3][z],
        p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.5, glow: i < 5,
      };
    });
  }

  function resize() {
    if (document.body.dataset.bg) return;
    if (W && W === innerWidth && Math.abs(H - innerHeight) < 120) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeNebula(); makeStars();
    if (reduce) draw(0);
  }

  function drawShoot(t, col) {
    if (!shoot && t > nextShoot) {
      shoot = { x: W * (0.3 + Math.random() * 0.7), y: Math.random() * H * 0.4, t0: t };
      nextShoot = t + 9000 + Math.random() * 9000;
    }
    if (!shoot) return;
    const p = (t - shoot.t0) / 900;
    if (p > 1) { shoot = null; return; }
    const hx = shoot.x - p * 460, hy = shoot.y + p * 230;
    const ex = hx + 0.894 * 150, ey = hy - 0.447 * 150;
    const gr = cx.createLinearGradient(hx, hy, ex, ey);
    gr.addColorStop(0, `rgba(${col},${(0.9 * (1 - p)).toFixed(3)})`);
    gr.addColorStop(1, `rgba(${col},0)`);
    cx.strokeStyle = gr; cx.lineWidth = 1.5;
    cx.beginPath(); cx.moveTo(hx, hy); cx.lineTo(ex, ey); cx.stroke();
  }

  function draw(t) {
    cx.clearRect(0, 0, W, H);
    cx.drawImage(neb, -(neb.width - W) / 2 - nx * 16, -(neb.height - H) / 2 - ny * 16);
    const col = isLight() ? "67,56,202" : "255,255,255";
    const base = [0, 0.45, 0.7, 0.95];
    for (const s of stars) {
      const x = (((s.x - nx * s.z * 8) % W) + W) % W;
      const y = (((s.y - ny * s.z * 8) % H) + H) % H;
      let a = base[s.z] * (0.65 + 0.35 * Math.sin(t * 0.0012 * s.s + s.p));
      const d = Math.hypot(x - mx, y - my);
      if (d < 170) a += (1 - d / 170) * 0.5;
      a = Math.min(a, 1);
      if (s.glow) {
        const gr = cx.createRadialGradient(x, y, 0, x, y, 16);
        gr.addColorStop(0, `rgba(${col},${(a * 0.4).toFixed(3)})`);
        gr.addColorStop(1, `rgba(${col},0)`);
        cx.fillStyle = gr;
        cx.fillRect(x - 16, y - 16, 32, 32);
      }
      cx.fillStyle = `rgba(${col},${a.toFixed(3)})`;
      cx.beginPath(); cx.arc(x, y, s.r, 0, 7); cx.fill();
    }
    if (!reduce) drawShoot(t, col);
  }

  function frame(t) {
    const active = mx > -9000;
    const tx = active ? (mx / W - 0.5) * 2 : Math.sin(t * 0.00007) * 0.6;
    const ty = active ? (my / H - 0.5) * 2 : Math.cos(t * 0.00005) * 0.4;
    nx += (tx - nx) * 0.04; ny += (ty - ny) * 0.04;
    draw(t);
    requestAnimationFrame(frame);
  }

  function onTheme() { if (document.body.dataset.bg) return; makeNebula(); if (reduce) draw(0); }

  addEventListener("resize", resize);
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; });
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") mx = my = -9999; });
  document.addEventListener("pointerleave", () => { mx = my = -9999; });
  if (!document.body.dataset.bg) { resize(); if (!reduce) requestAnimationFrame(frame); }

  /* Page transitions. TRANSITION: "hole" (black hole) or "warp" (hyperspace streaks) */
  const TRANSITION = "hole";
  let leaving = false;

  function overlay() {
    let c = document.getElementById("warp");
    if (!c) { c = document.createElement("canvas"); c.id = "warp"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c); }
    return c;
  }
  function clearOverlay() {
    const c = document.getElementById("warp");
    if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height);
  }
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  /* Black hole: the page itself spirals into the center (p = 0 normal, 1 fully pulled in) */
  function suck(p) {
    const m = document.querySelector("main"), n = document.querySelector(".nav"), f = document.querySelector("footer");
    if (m) {
      const e = p * p;
      m.style.transformOrigin = `50% ${scrollY + innerHeight / 2 - m.offsetTop}px`;
      m.style.transform = p ? `scale(${1 - 0.92 * e}) rotate(${e * 160}deg)` : "";
      m.style.opacity = p ? 1 - Math.min(1, p * 1.15) : "";
    }
    const sky = document.getElementById("sky");
    if (sky && document.body.dataset.bg === "home") {
      sky.style.transform = p ? `scale(${1 - 0.92 * p * p}) rotate(${p * p * 160}deg)` : "";
      sky.style.opacity = p ? 1 - Math.min(1, p * 1.15) : "";
    }
    if (n) n.style.opacity = p ? 1 - Math.min(1, p * 1.6) : "";
    if (f) f.style.opacity = p ? 1 - Math.min(1, p * 1.6) : "";
  }

  function run(mode, dur, reverse, glow, done) {
    const c = overlay(), g = c.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ox = w / 2, oy = h / 2, maxR = Math.hypot(w, h) / 2;
    const hole = mode === "hole";
    const base = isLight() ? "#4338ca" : "#ffffff";
    const tint = /^#[0-9a-f]{6}$/i.test(glow || "") ? glow : "";
    const bg = getComputedStyle(root).getPropertyValue("--bg").trim() || (isLight() ? "#f6f6f3" : "#05060f");
    const ps = Array.from({ length: hole ? 320 : 260 }, () => {
      const a = Math.random() * 6.283;
      return {
        a, cos: Math.cos(a), sin: Math.sin(a), v: 0.5 + Math.random(),
        r0: hole ? Math.sqrt(Math.random()) * maxR : Math.random() * 40,
        w: 0.8 + Math.random() * 1.6, c: tint && Math.random() < 0.35 ? tint : base,
      };
    });
    const R = (p, s) => s.r0 + s.v * maxR * 1.6 * Math.pow(Math.max(p, 0), 2);
    /* position of a star falling into the hole at progress pp */
    const fall = (pp, s) => {
      const q = Math.max(pp, 0);
      const r = s.r0 * (1 - Math.min(1, Math.pow(q, 1.5) * (0.6 + 0.6 * s.v)));
      const th = s.a + 5.5 * Math.pow(q, 1.3) + 3 * (1 - r / maxR);
      return [ox + Math.cos(th) * r, oy + Math.sin(th) * r, r];
    };
    const t0 = performance.now();
    (function f(now) {
      const q = Math.min((now - t0) / dur, 1);
      const p = reverse ? 1 - q : q;
      g.clearRect(0, 0, w, h);
      g.lineCap = "round";
      if (hole) {
        suck(p);
        g.fillStyle = `rgba(0,0,0,${0.55 * p})`; g.fillRect(0, 0, w, h);
        for (const s of ps) {
          const [x1, y1, r1] = fall(p, s), [x0, y0] = fall(p - 0.05, s);
          if (r1 < 2) continue;
          g.globalAlpha = Math.min(1, 0.35 + (1 - r1 / maxR));
          g.strokeStyle = s.c; g.lineWidth = s.w * (1 + (1 - r1 / maxR));
          g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        }
        g.globalAlpha = 1;
        const core = Math.min(1, p * 8) * (14 + (maxR * 1.25 - 14) * Math.pow(p, 3.2));
        if (core > 0.5) {
          const gc = tint || "#8b5cf6";
          const ring = g.createRadialGradient(ox, oy, core * 0.97, ox, oy, core * 1.9);
          ring.addColorStop(0, "rgba(255,214,150,0.95)");
          ring.addColorStop(0.2, "rgba(255,140,60,0.6)");
          ring.addColorStop(0.55, rgba(gc, 0.3));
          ring.addColorStop(1, rgba(gc, 0));
          g.globalAlpha = Math.min(1, p * 4);
          g.fillStyle = ring; g.beginPath(); g.arc(ox, oy, core * 1.9, 0, 7); g.fill();
          g.globalAlpha = 1;
          g.fillStyle = "#000"; g.beginPath(); g.arc(ox, oy, core, 0, 7); g.fill();
        }
      } else {
        const cover = reverse ? 1 - q : Math.max(0, (q - 0.55) / 0.45);
        g.globalAlpha = cover; g.fillStyle = bg; g.fillRect(0, 0, w, h);
        g.globalAlpha = reverse ? 1 - q : 0.95;
        for (const s of ps) {
          const head = R(p, s), tail = R(p - 0.09, s);
          g.strokeStyle = s.c; g.lineWidth = s.w;
          g.beginPath();
          g.moveTo(ox + s.cos * tail, oy + s.sin * tail);
          g.lineTo(ox + s.cos * head, oy + s.sin * head);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      if (q < 1) requestAnimationFrame(f); else if (done) done();
    })(t0);
  }
  const lengths = { hole: [1100, 900], warp: [800, 700] };

  function travel(href, glow) {
    if (reduce) { location.href = href; return; }
    if (leaving) return;
    leaving = true;
    try { sessionStorage.setItem("warp", TRANSITION + "|" + (glow || "")); } catch (err) {}
    run(TRANSITION, (lengths[TRANSITION] || lengths.warp)[0], false, glow, () => { location.href = href; });
    setTimeout(() => { leaving = false; clearOverlay(); suck(0); }, 3500);
  }
  window.travel = travel;

  document.addEventListener("click", (e) => {
    if (reduce || leaving) return;
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === "_blank" || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault();
    travel(u.href, getComputedStyle(a).getPropertyValue("--glow").trim());
  });

  addEventListener("pageshow", (e) => {
    if (e.persisted) { leaving = false; clearOverlay(); suck(0); root.classList.remove("arriving"); }
  });

  try {
    const w = sessionStorage.getItem("warp");
    if (w) {
      sessionStorage.removeItem("warp");
      const [mode, glow] = w.split("|");
      if (!reduce) run(mode, (lengths[mode] || lengths.warp)[1], true, glow);
      root.classList.remove("arriving");
    }
  } catch (err) { root.classList.remove("arriving"); }
  /* Fading blur reveal for text and other elements */
  if (!reduce && "IntersectionObserver" in window) {
    const RV = ".intro-h, .intro, .badge, section h2, .sub, .catlabel, .colh, .stat, .card, .tech, .tl, .job, .cred, .pill, .tool, .strip, .tile, .tape, .s-title, .award, .photo, .lede, .chips, .tags, .dojo-h, .feed-bar";
    const els = [...document.querySelectorAll(RV)].filter((el) => !(el.parentElement && el.parentElement.closest(RV)) && !el.closest(".lb, .nav"));
    els.forEach((el) => el.classList.add("rv"));
    const io = new IntersectionObserver((entries) => {
      let n = 0;
      entries.filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((e) => {
          const el = e.target, d = Math.min(n++, 6) * 80;
          io.unobserve(el);
          el.style.transitionDelay = d + "ms";
          requestAnimationFrame(() => el.classList.add("in"));
          setTimeout(() => { el.classList.remove("rv", "in"); el.style.transitionDelay = ""; }, 1400 + d);
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    els.forEach((el) => io.observe(el));
  }
})();

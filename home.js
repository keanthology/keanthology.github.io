/* Immersive homepage: title at the center of a galaxy, six worlds in orbit around it */
(() => {
  const cv = document.getElementById("sky");
  if (!cv) return;
  const cx = cv.getContext("2d"), root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const TAU = Math.PI * 2, FLAT = 0.5, TILT = -0.28;
  const isLight = () => root.dataset.theme === "light";
  let W = 0, H = 0, CX = 0, CY = 0, S = 1, neb = null, nebLight = null, stars = [];
  let mx = -9999, my = -9999, px = 0, py = 0, hover = -1, last = 0, nextShoot = 5000, shoot = null;

  const hint = document.getElementById("hint");
  if (hint && coarse) hint.textContent = "Tap a world to explore";

  const logo = new Image();
  let logoB = null, logoReady = false, logoFailed = false;
  logo.onload = () => {
    logoB = document.createElement("canvas");
    logoB.width = logo.naturalWidth; logoB.height = logo.naturalHeight;
    const g = logoB.getContext("2d");
    g.drawImage(logo, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#000"; g.fillRect(0, 0, logoB.width, logoB.height);
    logoReady = true;
    if (reduce) draw(0);
  };
  logo.onerror = () => { logoFailed = true; if (reduce) draw(0); };
  logo.src = "keanthology-logo.png";

  const planets = [
    { n: "Keanthology, Content Creator", href: "collaborations.html", hex: "#10b981", v: 0.00036, ang: 0.5, r: 10, c1: "#a7f3d0", c2: "#047857", gl: "16,185,129" },
    { n: "About me", href: "about.html", hex: "#eab308", v: -0.00031, ang: 2.0, r: 11, c1: "#fde68a", c2: "#a16207", gl: "234,179,8" },
    { n: "Analytics Portfolio", href: "analytics.html", hex: "#22d3ee", v: 0.00026, ang: 3.6, r: 12, c1: "#a5f3fc", c2: "#0e7490", gl: "34,211,238" },
    { n: "Get in touch", href: "contact.html", hex: "#94a3b8", v: -0.00021, ang: 5.0, r: 10, c1: "#f1f5f9", c2: "#475569", gl: "148,163,184" },
    { n: "Creative Portfolio", href: "creative.html", hex: "#f97316", v: 0.00017, ang: 1.2, r: 13, c1: "#fed7aa", c2: "#c2410c", gl: "249,115,22" },
    { n: "Farming Portfolio", href: "farming.html", hex: "#84cc16", v: -0.00014, ang: 3.0, r: 11, c1: "#d9f99d", c2: "#4d7c0f", gl: "132,204,22" },
  ];
  const tilts = [-0.05, 0.07, -0.04, 0.05, -0.03, 0.06];
  planets.forEach((p, i) => { p.phi = tilts[i]; p.m = 1; });

  const gal = Array.from({ length: 1500 }, (_, i) => {
    const t = Math.pow(Math.random(), 0.65), arm = i % 2;
    return {
      t, arm, th: arm * Math.PI + t * 5.4 + (Math.random() - 0.5) * 0.55 * (1 - t * 0.4),
      j: (Math.random() - 0.5) * 0.065 * t, a: 0.16 + Math.random() * 0.4, s: Math.random() < 0.12 ? 2 : 1,
    };
  });

  function place(p) {
    const ex = Math.cos(p.ang) * p.a, ey = Math.sin(p.ang) * p.b, c = Math.cos(p.phi), s = Math.sin(p.phi);
    p.x = CX + ex * c - ey * s; p.y = CY + ex * s + ey * c; p.d = Math.sin(p.ang);
  }

  function makeNebula() {
    const light = isLight(), k = light ? 0.4 : 1;
    nebLight = light;
    neb = document.createElement("canvas");
    neb.width = W + 80; neb.height = H + 80;
    const g = neb.getContext("2d");
    [[0.18, 0.28, 0.55, "24,52,96", 0.38], [0.82, 0.72, 0.6, "14,116,144", 0.24], [0.72, 0.1, 0.4, "176,98,38", 0.1], [0.25, 0.88, 0.5, "40,70,120", 0.24]].forEach(([fx, fy, fr, c, a]) => {
      const x = fx * W + 40, y = fy * H + 40, r = fr * Math.max(W, H);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${c},${a * k})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, neb.width, neb.height);
    });
  }

  function resize() {
    if (W && W === innerWidth && Math.abs(H - innerHeight) < 120) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ft = document.querySelector(".greet"), fh = (ft ? ft.offsetHeight : 0) + 28, avail = H - fh;
    CX = W / 2; CY = avail / 2;
    S = Math.min(1.3, Math.max(0.8, Math.min(W, H) / 700));
    if (H > W) {
      const fa = [0.30, 0.33, 0.36, 0.39, 0.42, 0.46];
      planets.forEach((p, i) => { p.a = W * fa[i]; p.b = Math.min(p.a * 0.85, (avail / 2) * 0.92); place(p); });
    } else {
      const fa = [0.22, 0.26, 0.30, 0.34, 0.38, 0.42], fb = [0.20, 0.235, 0.27, 0.305, 0.34, 0.375];
      planets.forEach((p, i) => { p.a = W * fa[i]; p.b = avail * 1.08 * fb[i]; place(p); });
    }
    const n = Math.min(380, Math.round((W * H) / 4200));
    stars = Array.from({ length: n }, () => {
      const q = Math.random();
      return { x: Math.random() * W, y: Math.random() * H, z: q < 0.6 ? 1 : q < 0.9 ? 2 : 3, p: Math.random() * TAU, s: 0.6 + Math.random() * 1.4, c: Math.random() < 0.25 ? "255,236,210" : Math.random() < 0.4 ? "190,215,255" : "255,255,255" };
    });
    makeNebula();
    if (reduce) draw(0);
  }

  function orbit(p, light) {
    cx.save(); cx.translate(CX, CY); cx.rotate(p.phi);
    cx.strokeStyle = `rgba(${p.gl},${light ? 0.34 : 0.2})`; cx.lineWidth = 1;
    cx.beginPath(); cx.ellipse(0, 0, p.a, p.b, 0, 0, TAU); cx.stroke(); cx.restore();
  }
  function planet(p, hot) {
    const r = p.r * S * (1 + 0.2 * p.d) * (hot ? 1.15 : 1);
    const g0 = cx.createRadialGradient(p.x, p.y, r, p.x, p.y, r * 3.2);
    g0.addColorStop(0, `rgba(${p.gl},${hot ? 0.55 : 0.3})`); g0.addColorStop(1, `rgba(${p.gl},0)`);
    cx.fillStyle = g0; cx.beginPath(); cx.arc(p.x, p.y, r * 3.2, 0, TAU); cx.fill();
    const g = cx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, r * 0.1, p.x, p.y, r);
    g.addColorStop(0, "#fff"); g.addColorStop(0.25, p.c1); g.addColorStop(1, p.c2);
    cx.globalAlpha = p.d > 0 ? 1 : 0.8; cx.fillStyle = g;
    cx.beginPath(); cx.arc(p.x, p.y, r, 0, TAU); cx.fill(); cx.globalAlpha = 1;
  }

  function galaxy(t, light) {
    const R = Math.min(W * (H > W ? 0.4 : 0.36), H * 0.6), rot = t * 0.0001, cs = Math.cos(TILT), sn = Math.sin(TILT);
    let g = cx.createRadialGradient(CX, CY, 0, CX, CY, R * 1.05);
    g.addColorStop(0, light ? "rgba(30,80,160,.1)" : "rgba(60,110,190,.26)"); g.addColorStop(1, "rgba(60,110,190,0)");
    cx.fillStyle = g; cx.fillRect(CX - R * 1.1, CY - R * 1.1, R * 2.2, R * 2.2);
    const arms = light ? ["30,80,160", "14,116,144"] : ["150,200,255", "90,210,230"], core = light ? "202,138,4" : "255,236,205";
    for (const p of gal) {
      const th = p.th + rot * (1.4 - p.t), r = p.t * R;
      const u = Math.cos(th) * r, v = (Math.sin(th) * r + p.j * R) * FLAT;
      cx.fillStyle = `rgba(${p.t < 0.18 ? core : arms[p.arm]},${p.a})`;
      cx.fillRect(CX + u * cs - v * sn, CY + u * sn + v * cs, p.s, p.s);
    }
    g = cx.createRadialGradient(CX, CY, 0, CX, CY, R * 0.4);
    g.addColorStop(0, light ? "rgba(202,138,4,.2)" : "rgba(255,226,190,.3)"); g.addColorStop(0.4, light ? "rgba(202,138,4,.07)" : "rgba(255,200,140,.1)"); g.addColorStop(1, "rgba(255,200,140,0)");
    cx.fillStyle = g; cx.fillRect(CX - R * 0.45, CY - R * 0.45, R * 0.9, R * 0.9);
  }

  function title(light) {
    const tw = Math.min(440, Math.max(190, H > W ? W * 0.6 : W < 900 ? Math.min(W * 0.5, H * 0.55) : W * 0.28)), u = tw / 360;
    const ls = "letterSpacing" in cx;
    if (!light) {
      cx.save(); cx.translate(CX, CY); cx.scale(1, 0.42);
      const g = cx.createRadialGradient(0, 0, 0, 0, 0, tw * 0.85);
      g.addColorStop(0, "rgba(4,7,13,.65)"); g.addColorStop(1, "rgba(4,7,13,0)");
      cx.fillStyle = g; cx.fillRect(-tw, -tw, tw * 2, tw * 2); cx.restore();
    }
    cx.textAlign = "center"; cx.textBaseline = "alphabetic";
    cx.font = `400 ${Math.round(13 * u)}px "JetBrains Mono", monospace`;
    if (ls) cx.letterSpacing = `${3 * u}px`;
    cx.fillStyle = light ? "rgba(11,11,13,.7)" : "rgba(255,255,255,.7)";
    cx.fillText("Welcome to the", CX, CY - 46 * u);
    if (logoReady) {
      const h = (tw * logo.naturalHeight) / logo.naturalWidth;
      cx.drawImage(light ? logoB : logo, CX - tw / 2, CY - h / 2, tw, h);
    } else if (logoFailed) {
      cx.font = `800 ${Math.round(46 * u)}px "JetBrains Mono", monospace`;
      if (ls) cx.letterSpacing = `${-2 * u}px`;
      cx.fillStyle = light ? "#0b0b0d" : "#ffffff";
      cx.fillText("KEANTHOLOGY", CX, CY + 16 * u);
    }
    cx.font = `500 ${Math.round(20 * u)}px "JetBrains Mono", monospace`;
    const y = CY + 62 * u, gr = cx.createLinearGradient(0, y - 18 * u, 0, y);
    gr.addColorStop(0, light ? "#0b0b0d" : "#ffffff"); gr.addColorStop(1, light ? "#0b0b0d" : "#ffffff");
    cx.fillStyle = gr;
    if (ls) {
      cx.letterSpacing = "0px";
      const w0 = cx.measureText("MULTIVERSE").width, sp = Math.max(0, (tw - w0) / 10);
      cx.letterSpacing = `${sp}px`;
      cx.fillText("MULTIVERSE", CX + sp / 2, y);
      cx.letterSpacing = "0px";
    } else cx.fillText("MULTIVERSE", CX, y);
  }

  function tip(p) {
    cx.font = '500 12px "JetBrains Mono", monospace'; cx.textAlign = "center";
    const w = cx.measureText(p.n).width + 22, r = p.r * S;
    const x = Math.min(Math.max(p.x - w / 2, 8), W - w - 8), y = Math.max(p.y - r * 2.4 - 30, 8);
    cx.fillStyle = "rgba(6,10,20,.92)"; cx.strokeStyle = `rgba(${p.gl},.9)`; cx.lineWidth = 1;
    cx.beginPath(); (cx.roundRect || cx.rect).call(cx, x, y, w, 24, 12); cx.fill(); cx.stroke();
    cx.fillStyle = "#fff"; cx.fillText(p.n, x + w / 2, y + 16);
  }

  function shooting(t, light) {
    if (!shoot && t > nextShoot) { shoot = { x: W * (0.4 + Math.random() * 0.55), y: 30 + Math.random() * H * 0.25, t0: t }; nextShoot = t + 9000 + Math.random() * 6000; }
    if (!shoot) return;
    const q = (t - shoot.t0) / 900;
    if (q > 1) { shoot = null; return; }
    const hx = shoot.x - q * 380, hy = shoot.y + q * 190, col = light ? "30,41,59" : "255,255,255";
    const g = cx.createLinearGradient(hx, hy, hx + 110, hy - 55);
    g.addColorStop(0, `rgba(${col},${0.9 * (1 - q)})`); g.addColorStop(1, `rgba(${col},0)`);
    cx.strokeStyle = g; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(hx, hy); cx.lineTo(hx + 110, hy - 55); cx.stroke();
  }

  function draw(t) {
    const light = isLight();
    if (light !== nebLight) makeNebula();
    cx.fillStyle = light ? "#f6f6f3" : "#04070d"; cx.fillRect(0, 0, W, H);
    cx.drawImage(neb, -40 - px * 18, -40 - py * 18);
    const base = light ? 0.55 : 1;
    for (const s of stars) {
      const x = (((s.x - px * s.z * 8) % W) + W) % W, y = (((s.y - py * s.z * 8) % H) + H) % H;
      const a = (0.25 + s.z * 0.22) * (0.65 + 0.35 * Math.sin(t * 0.0012 * s.s + s.p)) * base;
      cx.fillStyle = `rgba(${light ? "30,41,59" : s.c},${a})`;
      cx.beginPath(); cx.arc(x, y, 0.5 + s.z * 0.35, 0, TAU); cx.fill();
    }
    planets.forEach((p) => orbit(p, light));
    planets.forEach((p, i) => { if (p.d <= 0) planet(p, i === hover); });
    galaxy(t, light);
    title(light);
    planets.forEach((p, i) => { if (p.d > 0) planet(p, i === hover); });
    if (!reduce) shooting(t, light);
    if (hover >= 0) tip(planets[hover]);
  }

  function frame(t) {
    const dt = Math.min(t - last, 50); last = t;
    px += ((mx > -9000 ? (mx / W - 0.5) * 2 : 0) - px) * 0.05;
    py += ((my > -9000 ? (my / H - 0.5) * 2 : 0) - py) * 0.05;
    planets.forEach((p, i) => { p.m += ((i === hover ? 0.12 : 1) - p.m) * 0.08; p.ang += p.v * dt * p.m; place(p); });
    draw(t);
    requestAnimationFrame(frame);
  }

  function pick() {
    let best = -1;
    planets.forEach((p, i) => { if (Math.hypot(p.x - mx, p.y - my) < p.r * S * 1.3 + 12 && (best < 0 || p.d > planets[best].d)) best = i; });
    return best;
  }

  addEventListener("resize", resize);
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    hover = e.target.closest && e.target.closest("nav") ? -1 : pick();
    document.body.style.cursor = hover >= 0 ? "pointer" : "";
    if (reduce) draw(0);
  });
  document.addEventListener("pointerleave", () => { mx = my = -9999; hover = -1; document.body.style.cursor = ""; });
  addEventListener("click", (e) => {
    if (e.target.closest("nav, a, button")) return;
    mx = e.clientX; my = e.clientY;
    const i = pick();
    if (i < 0) return;
    if (window.travel) window.travel(planets[i].href, planets[i].hex); else location.href = planets[i].href;
  });

  resize();
  if (reduce) new MutationObserver(() => draw(0)).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  else requestAnimationFrame(frame);
})();

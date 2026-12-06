/* Analytics universe background: a data pipeline map (Source > Bronze > Silver > Gold > Dashboard) */
(() => {
  const cv = document.getElementById("sky");
  if (!cv) return;
  const cx = cv.getContext("2d");
  const OPACITY = 0.45;
  cv.style.opacity = OPACITY;
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STAGES = ["Source", "Bronze", "Silver", "Gold", "Dashboard"];
  const COUNTS = [5, 4, 3, 2, 1];
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const DARK = ["#38bdf8", "#d08a52", "#cbd5e1", "#fbbf24", "#22d3ee"].map(hex);
  const LIGHT = ["#0369a1", "#b45309", "#64748b", "#a16207", "#0e7490"].map(hex);
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  let W = 0, H = 0, nodes = [], edges = [], colX = [], packets = [];
  let mx = -9999, my = -9999, px = 0, py = 0, last = 0, spawnIn = 0;

  function layout() {
    nodes = []; edges = []; packets = [];
    const cols = STAGES.length, left = W * 0.08, span = W * 0.84;
    COUNTS.forEach((n, c) => {
      for (let i = 0; i < n; i++) {
        nodes.push({
          c, eo: [], pulse: 0, r: c === cols - 1 ? 9 : 6.5,
          x: left + span * (c / (cols - 1)) + (Math.random() - 0.5) * W * 0.03,
          y: H * (0.2 + 0.6 * ((i + 0.5) / n)) + (Math.random() - 0.5) * H * 0.05,
        });
      }
    });
    const col = (c) => nodes.filter((n) => n.c === c);
    const byY = (y) => (p, q) => Math.abs(p.y - y) - Math.abs(q.y - y);
    const link = (a, b) => {
      if (a.eo.some((e) => e.b === b)) return;
      const e = { a, b, len: Math.hypot(b.x - a.x, b.y - a.y) * 1.08 };
      a.eo.push(e); edges.push(e); b.hasIn = true;
    };
    for (let c = 0; c < cols - 1; c++) {
      const next = col(c + 1);
      col(c).forEach((a) => {
        const s = next.slice().sort(byY(a.y));
        link(a, s[0]);
        if (s[1] && Math.random() < 0.5) link(a, s[1]);
      });
      next.forEach((b) => { if (!b.hasIn) link(col(c).sort(byY(b.y))[0], b); });
    }
    colX = STAGES.map((_, c) => { const cn = col(c); return cn.reduce((t, n) => t + n.x, 0) / cn.length; });
  }

  function pt(e, t) {
    const a = e.a, b = e.b, h = (b.x - a.x) * 0.5, u = 1 - t;
    return [
      u * u * u * a.x + 3 * u * u * t * (a.x + h) + 3 * u * t * t * (b.x - h) + t * t * t * b.x,
      u * u * u * a.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * b.y,
    ];
  }

  function spawn() {
    const src = nodes.filter((n) => n.c === 0);
    const a = src[Math.floor(Math.random() * src.length)];
    if (!a || !a.eo.length) return;
    a.pulse = 1;
    packets.push({ e: a.eo[Math.floor(Math.random() * a.eo.length)], t: 0 });
  }

  function draw() {
    const light = root.dataset.theme === "light", pal = light ? LIGHT : DARK;
    cx.clearRect(0, 0, W, H);

    /* graph-paper grid */
    const step = 48;
    for (const major of [false, true]) {
      const alpha = major ? (light ? 0.09 : 0.065) : (light ? 0.05 : 0.035);
      cx.strokeStyle = light ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha})`;
      cx.lineWidth = 1;
      cx.beginPath();
      for (let x = 0, i = 0; x < W; x += step, i++) if ((i % 4 === 0) === major) { cx.moveTo(x + 0.5, 0); cx.lineTo(x + 0.5, H); }
      for (let y = 0, j = 0; y < H; y += step, j++) if ((j % 4 === 0) === major) { cx.moveTo(0, y + 0.5); cx.lineTo(W, y + 0.5); }
      cx.stroke();
    }

    cx.save();
    cx.translate(-px * 10, -py * 10);
    const lx = mx + px * 10, ly = my + py * 10;

    for (const e of edges) {
      const near = Math.max(0, 1 - Math.hypot((e.a.x + e.b.x) / 2 - lx, (e.a.y + e.b.y) / 2 - ly) / 240);
      const h = (e.b.x - e.a.x) * 0.5;
      cx.strokeStyle = rgb(mix(pal[e.a.c], pal[e.b.c], 0.5), 0.26 + near * 0.4);
      cx.lineWidth = 1.4;
      cx.beginPath();
      cx.moveTo(e.a.x, e.a.y);
      cx.bezierCurveTo(e.a.x + h, e.a.y, e.b.x - h, e.b.y, e.b.x, e.b.y);
      cx.stroke();
    }

    for (const n of nodes) {
      const near = Math.max(0, 1 - Math.hypot(n.x - lx, n.y - ly) / 200);
      const glow = Math.min(1, n.pulse + near * 0.8);
      cx.shadowColor = rgb(pal[n.c], 0.9); cx.shadowBlur = glow * 18;
      cx.fillStyle = rgb(pal[n.c], 0.2 + glow * 0.5);
      cx.strokeStyle = rgb(pal[n.c], 0.65 + glow * 0.35);
      cx.lineWidth = 1.5;
      cx.beginPath(); cx.arc(n.x, n.y, n.r + n.pulse * 3, 0, 7); cx.fill(); cx.stroke();
    }
    cx.shadowBlur = 0;

    for (const p of packets) {
      const col = mix(pal[p.e.a.c], pal[p.e.b.c], p.t);
      for (let k = 3; k >= 0; k--) {
        const [x, y] = pt(p.e, Math.max(0, p.t - k * 0.02));
        cx.shadowColor = rgb(col, 1); cx.shadowBlur = k ? 0 : 16;
        cx.fillStyle = rgb(col, 1 - k * 0.28);
        cx.beginPath(); cx.arc(x, y, 3.4 - k * 0.6, 0, 7); cx.fill();
      }
    }
    cx.shadowBlur = 0;
    cx.restore();

    /* stage labels along the bottom */
    cx.font = `500 ${W < 600 ? 10 : 11}px "JetBrains Mono", monospace`;
    cx.textAlign = "center";
    STAGES.forEach((s, c) => { cx.fillStyle = rgb(pal[c], 0.55); cx.fillText(s, colX[c] - px * 10, H - 22); });
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
    last = now;
    px += ((mx > -9000 ? (mx / W - 0.5) * 2 : 0) - px) * 0.05;
    py += ((my > -9000 ? (my / H - 0.5) * 2 : 0) - py) * 0.05;
    spawnIn -= dt;
    if (spawnIn <= 0 && packets.length < 40) { spawn(); spawnIn = 0.22 + Math.random() * 0.5; }
    for (const n of nodes) n.pulse = Math.max(0, n.pulse - dt * 1.6);
    packets = packets.filter((p) => {
      p.t += (dt * 120) / p.e.len;
      if (p.t < 1) return true;
      const b = p.e.b;
      b.pulse = 1;
      if (!b.eo.length) return false;
      p.e = b.eo[Math.floor(Math.random() * b.eo.length)];
      p.t = 0;
      return true;
    });
    draw();
    requestAnimationFrame(frame);
  }

  function resize() {
    if (W && W === innerWidth && Math.abs(H - innerHeight) < 120) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout();
    if (reduce) draw();
  }

  addEventListener("resize", resize);
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; });
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") mx = my = -9999; });
  document.addEventListener("pointerleave", () => { mx = my = -9999; });
  resize();
  if (reduce) new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  else requestAnimationFrame(frame);
})();

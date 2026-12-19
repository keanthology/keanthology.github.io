/* Renders the social feed from posts.js into #feed.
   Posts with no image load a live, playable preview automatically.
   Posts with an image show it with a play button that loads the player on click. */
(() => {
  const data = window.SOCIAL;
  let captions = {};
  const keyOf = (u = "") => {
    let m;
    if ((m = u.match(/instagram\.com\/(?:reel|p|tv)\/([\w-]+)/))) return "ig:" + m[1];
    if ((m = u.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/))) return "tt:" + m[1];
    if ((m = u.match(/facebook\.com\/(?:reel\/|watch\/?\?v=|[^/]+\/videos\/)(\d+)/))) return "fb:" + m[1];
    return "";
  };
  // Synced caption (captions.json) wins; otherwise the caption typed in posts.js; the old placeholder never shows
  const capOf = (p) => {
    const auto = captions[keyOf(p.url)] || captions[keyOf(p.embed)];
    if (auto) return auto;
    const c = p.caption || "";
    return /^add your caption here\.?$/i.test(c.trim()) ? "" : c;
  };
  const igFrames = [];
  window.addEventListener("message", (e) => {
    try {
      if (!/(^|\.)instagram\.com$/.test(new URL(e.origin).hostname)) return;
      const f = igFrames.find((x) => x.contentWindow === e.source);
      const d = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      if (!f || !d || d.type !== "MEASURE" || !d.details || !d.details.height) return;
      const fig = f.parentElement;
      fig.style.aspectRatio = "auto";
      fig.style.height = Math.ceil(d.details.height) + "px";
    } catch (err) {}
  });

  const mount = (root) => {
  if (!data || !data.posts || !data.posts.length) { const s = root.closest("section"); if (s) s.hidden = true; return; }

  const NAMES = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube" };
  const ICONS = {
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h2.2V4.8h-2.6C11.2 4.8 10 6.3 10 8.6v1.9H7.8v3.3H10V20h3.3v-6.2h2.4l.5-3.3h-2.9V9c0-.6.3-1 .9-1z" fill="currentColor" stroke="none"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" stroke="none"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.2a3.4 3.4 0 1 1-3.4-3.4"/><path d="M14 3c.4 2.4 1.9 4 4.2 4.2"/></svg>',
  };
  const PAGE = +root.dataset.pageSize || 9;
  const page = root.dataset.page, group = root.dataset.group || "";
  const posts = data.posts
    .filter((p) => NAMES[p.platform] && (!p.pages || !page || p.pages.includes(page)) && (group === "*" || (p.group || "") === group))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const platforms = [...new Set(posts.map((p) => p.platform))];
  let filter = "all", shown = PAGE;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const fmt = (d) => { const t = new Date(d); return isNaN(t) ? "" : t.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" }); };
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); e.target._load(); } }), { rootMargin: "200px" })
    : null;

  function embedUrl(p) {
    if (p.noembed) return "";
    const u = p.embed || p.url || "";
    let m;
    if (p.platform === "instagram" && (m = u.match(/instagram\.com\/(reel|p|tv)\/([\w-]+)/))) return `https://www.instagram.com/${m[1]}/${m[2]}/embed/`;
    if (p.platform === "youtube" && (m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/))) return `https://www.youtube.com/embed/${m[1]}`;
    if (p.platform === "tiktok" && (m = u.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/))) return `https://www.tiktok.com/embed/v2/${m[1]}`;
    if (p.platform === "facebook" && /facebook\.com\/(reel\/|watch|[^/]+\/videos\/)/.test(u)) return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false&width=500`;
    return "";
  }

  function loadEmbed(fig, src, p) {
    const f = el("iframe", "pframe");
    f.src = src; f.title = NAMES[p.platform] + " post"; f.loading = "lazy";
    f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture"; f.allowFullscreen = true;
    fig.classList.add("live");
    fig.replaceChildren(f);
    if (p.platform === "instagram") igFrames.push(f);
  }

  const bar = el("div", "feed-bar");
  const chips = el("div", "feed-chips");
  const follow = el("div", "feed-follow");
  const grid = el("div", "posts");
  const more = el("button", "fchip more", "Show more");
  more.type = "button";

  ["all", ...platforms].forEach((f) => {
    const b = el("button", "fchip", f === "all" ? "All" : NAMES[f]);
    b.type = "button"; b.dataset.f = f;
    b.addEventListener("click", () => { filter = f; shown = PAGE; render(); });
    chips.appendChild(b);
  });
  Object.keys(NAMES).forEach((p) => {
    const url = data.profiles && data.profiles[p];
    if (!url) return;
    const a = el("a", "follow-link");
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.innerHTML = ICONS[p];
    a.appendChild(document.createTextNode(NAMES[p]));
    follow.appendChild(a);
  });
  more.addEventListener("click", () => { shown += PAGE; render(); });
  bar.append(chips);
  if (root.dataset.follow !== "off") bar.append(follow);
  root.append(bar, grid, more);

  function card(p) {
    const src = embedUrl(p), real = p.url && p.url !== "#";
    const c = el("div", "post");
    const shape = p.shape || (p.platform === "youtube" && !/shorts\//.test(p.url || "") ? "wide" : "tall");
    const fig = el("div", "pshot" + (shape === "square" ? "" : " " + shape));
    if (p.image) { const img = el("img"); img.src = p.image; img.alt = p.alt || p.caption || ""; img.loading = "lazy"; fig.appendChild(img); }
    const badge = el("span", "pbadge");
    badge.innerHTML = ICONS[p.platform];
    badge.appendChild(document.createTextNode(NAMES[p.platform]));
    fig.appendChild(badge);
    if (src && p.image) {
      const b = el("button", "pplay");
      b.type = "button"; b.setAttribute("aria-label", "Play " + NAMES[p.platform] + " post");
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
      b.addEventListener("click", () => loadEmbed(fig, src, p));
      fig.appendChild(b);
    } else if (src) {
      fig._load = () => loadEmbed(fig, src, p);
      if (io) io.observe(fig); else fig._load();
    } else if (real) {
      const a = el("a", "pfill");
      a.innerHTML = '<span class="pplay-lg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>';
      a.appendChild(el("span", "plabel", "Watch on " + NAMES[p.platform]));
      a.href = p.url; a.target = "_blank"; a.rel = "noopener noreferrer";
      fig.appendChild(a);
    }
    const body = el("div", "pbody");
    const meta = el("div", "pmeta");
    meta.appendChild(el("span", "", fmt(p.date)));
    if (real) { const a = el("a", "pgo", "View post →"); a.href = p.url; a.target = "_blank"; a.rel = "noopener noreferrer"; meta.appendChild(a); }
    body.append(el("p", "pcap", capOf(p)), meta);
    c.append(fig, body);
    return c;
  }

  function render() {
    const list = posts.filter((p) => filter === "all" || p.platform === filter);
    grid.replaceChildren(...list.slice(0, shown).map(card));
    more.hidden = list.length <= shown;
    chips.querySelectorAll(".fchip").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === filter)));
  }
  render();
  };
  const start = () => document.querySelectorAll("#feed, .feed-root").forEach(mount);
  fetch("captions.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((c) => { captions = c || {}; start(); });
})();

/* Renders the social feed from posts.js into #feed */
(() => {
  const root = document.getElementById("feed");
  const data = window.SOCIAL;
  if (!root) return;
  if (!data || !data.posts || !data.posts.length) { const s = root.closest("section"); if (s) s.hidden = true; return; }

  const NAMES = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok" };
  const ICONS = {
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h2.2V4.8h-2.6C11.2 4.8 10 6.3 10 8.6v1.9H7.8v3.3H10V20h3.3v-6.2h2.4l.5-3.3h-2.9V9c0-.6.3-1 .9-1z" fill="currentColor" stroke="none"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.2a3.4 3.4 0 1 1-3.4-3.4"/><path d="M14 3c.4 2.4 1.9 4 4.2 4.2"/></svg>',
  };
  const PAGE = 9;
  const page = root.dataset.page;
  const posts = data.posts.filter((p) => NAMES[p.platform] && (!p.pages || !page || p.pages.includes(page))).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const platforms = [...new Set(posts.map((p) => p.platform))];
  let filter = "all", shown = PAGE;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const fmt = (d) => { const t = new Date(d); return isNaN(t) ? "" : t.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" }); };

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
  platforms.forEach((p) => {
    const url = data.profiles && data.profiles[p];
    if (!url) return;
    const a = el("a", "follow-link");
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.innerHTML = ICONS[p];
    a.appendChild(document.createTextNode(NAMES[p]));
    follow.appendChild(a);
  });
  more.addEventListener("click", () => { shown += PAGE; render(); });
  bar.append(chips, follow);
  root.append(bar, grid, more);

  function card(p) {
    const real = p.url && p.url !== "#";
    const a = el(real ? "a" : "div", "post");
    if (real) { a.href = p.url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
    const fig = el("div", "pshot");
    if (p.image) { const img = el("img"); img.src = p.image; img.alt = p.alt || p.caption || ""; img.loading = "lazy"; fig.appendChild(img); }
    const badge = el("span", "pbadge");
    badge.innerHTML = ICONS[p.platform];
    badge.appendChild(document.createTextNode(NAMES[p.platform]));
    fig.appendChild(badge);
    const body = el("div", "pbody");
    const meta = el("div", "pmeta");
    meta.append(el("span", "", fmt(p.date)), el("span", "pgo", real ? "View post →" : ""));
    body.append(el("p", "pcap", p.caption || ""), meta);
    a.append(fig, body);
    return a;
  }

  function render() {
    const list = posts.filter((p) => filter === "all" || p.platform === filter);
    grid.replaceChildren(...list.slice(0, shown).map(card));
    more.hidden = list.length <= shown;
    chips.querySelectorAll(".fchip").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === filter)));
  }
  render();
})();

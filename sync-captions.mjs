// Pulls the real caption of every post listed in posts.js and writes captions.json.
// Runs on GitHub Actions (see .github/workflows/sync-captions.yml). Needs Node 18+.
//   TikTok:    public oEmbed, no key needed
//   Instagram: Graph API, needs IG_USER_ID + META_PAGE_TOKEN
//   Facebook:  Graph API, needs FB_PAGE_ID + META_PAGE_TOKEN
import fs from "node:fs";
import vm from "node:vm";

const GRAPH = "https://graph.facebook.com/v21.0";
const { META_PAGE_TOKEN: TOKEN, FB_PAGE_ID, IG_USER_ID } = process.env;

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync("posts.js", "utf8"), ctx);
const posts = (ctx.window.SOCIAL && ctx.window.SOCIAL.posts) || [];

// Same key logic as social.js
const keyOf = (u = "") => {
  let m;
  if ((m = u.match(/instagram\.com\/(?:reel|p|tv)\/([\w-]+)/))) return "ig:" + m[1];
  if ((m = u.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/))) return "tt:" + m[1];
  if ((m = u.match(/facebook\.com\/(?:reel\/|watch\/?\?v=|[^/]+\/videos\/)(\d+)/))) return "fb:" + m[1];
  return "";
};

const out = fs.existsSync("captions.json") ? JSON.parse(fs.readFileSync("captions.json", "utf8")) : {};
const wanted = new Set();
posts.forEach((p) => [p.url, p.embed].forEach((u) => { const k = keyOf(u); if (k) wanted.add(k); }));

const getJSON = async (url) => {
  const r = await fetch(url);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error((j.error && j.error.message) || r.status + " " + r.statusText);
  return j;
};

async function paged(url, onItem, maxPages = 10) {
  for (let i = 0; i < maxPages && url; i++) {
    const j = await getJSON(url);
    (j.data || []).forEach(onItem);
    url = j.paging && j.paging.next;
  }
}

const set = (key, text) => { if (key && text && wanted.has(key)) out[key] = String(text).trim(); };

// ---- TikTok
for (const k of [...wanted].filter((k) => k.startsWith("tt:"))) {
  const post = posts.find((p) => keyOf(p.url) === k || keyOf(p.embed) === k);
  try {
    const j = await getJSON("https://www.tiktok.com/oembed?url=" + encodeURIComponent(post.url));
    set(k, j.title);
  } catch (e) { console.warn("TikTok", k, e.message); }
}

// ---- Instagram
if (TOKEN && IG_USER_ID && [...wanted].some((k) => k.startsWith("ig:"))) {
  try {
    await paged(`${GRAPH}/${IG_USER_ID}/media?fields=caption,permalink&limit=100&access_token=${TOKEN}`,
      (m) => set(keyOf(m.permalink), m.caption));
  } catch (e) { console.warn("Instagram:", e.message); }
} else if ([...wanted].some((k) => k.startsWith("ig:"))) console.warn("Instagram skipped (set META_PAGE_TOKEN and IG_USER_ID)");

// ---- Facebook (videos and reels)
if (TOKEN && FB_PAGE_ID && [...wanted].some((k) => k.startsWith("fb:"))) {
  for (const edge of ["videos", "video_reels"]) {
    try {
      await paged(`${GRAPH}/${FB_PAGE_ID}/${edge}?fields=description,permalink_url&limit=100&access_token=${TOKEN}`,
        (v) => set("fb:" + v.id, v.description));
    } catch (e) { console.warn("Facebook", edge + ":", e.message); }
  }
} else if ([...wanted].some((k) => k.startsWith("fb:"))) console.warn("Facebook skipped (set META_PAGE_TOKEN and FB_PAGE_ID)");

const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync("captions.json", JSON.stringify(sorted, null, 2) + "\n");
console.log("captions synced:", Object.keys(sorted).length);

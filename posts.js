/* Your social posts. Add, edit, or delete entries here: no other file needs to change.
   image: a picture saved in your repo, e.g. "images/posts/ig-01.jpg" (leave "" for a plain placeholder)
   url:   the link to the real post (leave "#" until you have it)
   date:  YYYY-MM-DD, newest posts show first
   embed: optional, a different link to use for the playable preview, e.g. the full facebook.com/reel/... address
   shape: optional, "square" for photo posts (reels and videos are tall by default)
   pages: optional, e.g. ["creative"] or ["collaborations"]. Leave it out to show the post on both pages */
window.SOCIAL = {
  profiles: {
    instagram: "https://www.instagram.com/keanthology/",
    facebook: "https://www.facebook.com/keanthologyofficial",
    tiktok: "https://www.tiktok.com/@keanthology",
    youtube: "https://www.youtube.com/@keanthology",
  },
  posts: [
    { platform: "instagram", url: "https://www.instagram.com/reel/DgmkQ0Htr3I/", image: "", caption: "Add your caption here.", date: "2026-12-06" },
    { platform: "tiktok", url: "https://www.tiktok.com/@keanthology/video/7716125218900593927", image: "", caption: "Add your caption here.", date: "2026-12-06" },
    // Facebook plays here only with the full reel address (facebook.com/reel/...). Open your share link in a browser, copy the address bar, and paste it as embed: "..."
    { platform: "facebook", url: "https://www.facebook.com/share/r/19rXynCWAH/", image: "", caption: "Add your caption here.", date: "" },
  ],
};

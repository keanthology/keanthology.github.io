/* Your social posts. Add, edit, or delete entries here: no other file needs to change.
   image: a picture saved in your repo, e.g. "images/posts/ig-01.jpg" (leave "" for a plain placeholder)
   url:   the link to the real post (leave "#" until you have it)
   date:  YYYY-MM-DD, newest posts show first
   embed: optional, a different link to use for the playable preview, e.g. the full facebook.com/reel/... address
   shape: optional, "square" for photo posts (reels and videos are tall by default)
   group: optional, "collabs" puts a post in the Collaborations & Endorsements section
   pages: optional, e.g. ["creative"] or ["collaborations"]. Leave it out to show the post on both pages
   caption: for multi-line captions, wrap the text in backticks `like this` instead of "double quotes" */
window.SOCIAL = {
  profiles: {
    instagram: "https://www.instagram.com/keanthology/",
    facebook: "https://www.facebook.com/keanthologyofficial",
    tiktok: "https://www.tiktok.com/@keanthology",
    youtube: "https://www.youtube.com/@keanthology",
  },
  posts: [
    { platform: "instagram", url: "https://www.instagram.com/reel/DgmkQ0Htr3I/", image: "", caption: `I'm so grateful that I've newly found a very convenient and amazing cashless payment method using e-wallet @localpay.asia ! You can really use it in Vietnam, Thailand, Indonesia, & the Philippines! 🇻🇳🇹🇭🇮🇩🇵🇭

Join me on LocalPay! Download here: https://localpay.onelink.me/nEkT?af_xp=referral&pid=User_invite&af_adset=friend&af_sub1=ACCF4287
#LocalPay #Travel #Ewallet #Cashless #Crypto`, date: "2026-12-06" },
    { platform: "tiktok", url: "https://www.tiktok.com/@keanthology/video/7716125218900593927", image: "", caption: "Add your caption here.", date: "2026-12-06" },
    // Facebook plays here only with the full reel address (facebook.com/reel/...). Open your share link in a browser, copy the address bar, and paste it as embed: "..."
    { platform: "facebook", url: "https://www.facebook.com/share/r/19rXynCWAH/", image: "", caption: "Add your caption here.", date: "" },
    // Endorsement reels (Collabs & Features, Collaborations page only)
    { platform: "instagram", url: "https://www.instagram.com/reel/DgzrnBxSmk8/", image: "", caption: "", date: "2026-12-11", pages: ["collaborations"], group: "collabs" },
    // This Facebook reel refuses to play inside other sites, so it shows a "Watch on Facebook" tile instead (noembed)
    { platform: "facebook", url: "https://www.facebook.com/reel/1737809801286396", image: "", caption: "", date: "2026-12-11", pages: ["collaborations"], group: "collabs", noembed: true },
    { platform: "tiktok", url: "https://www.tiktok.com/@keanthology/video/7718016882481171720", image: "", caption: "", date: "2026-12-11", pages: ["collaborations"], group: "collabs" },
    { platform: "instagram", url: "https://www.instagram.com/reel/DhAVwizR0Dc/", image: "", caption: "", date: "2026-12-16", pages: ["collaborations"], group: "collabs" },
    { platform: "facebook", url: "https://www.facebook.com/reel/1469933205251676", image: "", caption: "", date: "2026-12-16", pages: ["collaborations"], group: "collabs" },
    { platform: "tiktok", url: "https://www.tiktok.com/@keanthology/video/7719794054459821319", image: "", caption: "", date: "2026-12-16", pages: ["collaborations"], group: "collabs" },
    // Collaborations & Endorsements (shown only on the Creator page)
    { platform: "instagram", url: "https://www.instagram.com/p/DaHEGr3k3Y2/", image: "", caption: "Add your caption here.", date: "2026-06-28", pages: ["collaborations"], group: "collabs" },
	{ platform: "instagram", url: "https://www.instagram.com/p/DN79nAFktQf/", image: "", caption: "Add your caption here.", date: "2025-08-29", pages: ["collaborations"], group: "collabs" },
	{ platform: "instagram", url: "https://www.instagram.com/p/Ce0j60gJ8Wg/", image: "", caption: "Add your caption here.", date: "2022-06-15", pages: ["collaborations"], group: "collabs" },
    { platform: "instagram", url: "https://www.instagram.com/p/Ce0fdbvJeL5/", image: "", caption: "Add your caption here.", date: "2022-06-15", pages: ["collaborations"], group: "collabs" },
    { platform: "facebook", url: "https://www.facebook.com/share/v/1FHct53VNz/", image: "", caption: "Add your caption here.", date: "", pages: ["collaborations"], group: "collabs" },
    { platform: "instagram", url: "https://www.instagram.com/p/CHzvW1OHrAQ/", image: "", caption: "Add your caption here.", date: "2020-11-20", pages: ["collaborations"], group: "collabs" },
    { platform: "instagram", url: "https://www.instagram.com/p/CGIETeGHV6D/", image: "", caption: "Add your caption here.", date: "2020-10-09", pages: ["collaborations"], group: "collabs" },
    { platform: "instagram", url: "https://www.instagram.com/p/CHzvW50Hh3y/", image: "", caption: "Add your caption here.", date: "2020-11-20", pages: ["collaborations"], group: "collabs" },
    { platform: "instagram", url: "https://www.instagram.com/p/CHzvZkeHRe2/", image: "", caption: "Add your caption here.", date: "2020-11-20", pages: ["collaborations"], group: "collabs" },
  ],
};
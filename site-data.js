// Shared site content for every version in versions/.
// Edit links, portfolio, prices and socials HERE, not inside a version's index.html.
// Each version loads this as ./site-data.js (the preview server and publish.ps1 put it there).
window.SITE_DATA = {
  // Set to true to show the prices section again (TEMP HIDDEN 2026-12-08).
  SHOW_PRICES: false,

  // Animated logo (v2 reads this; v1 has its own copy). To swap the logo, change src/srcset here.
  LOGO: {
    src: "https://res.cloudinary.com/hyo5qgsm/video/upload/f_webp,fl_animated,fl_awebp,w_720,fps_24,q_75/Logo_no_name.webp",
    srcset: "https://res.cloudinary.com/hyo5qgsm/video/upload/f_webp,fl_animated,fl_awebp,w_360,fps_24,q_75/Logo_no_name.webp 360w, https://res.cloudinary.com/hyo5qgsm/video/upload/f_webp,fl_animated,fl_awebp,w_720,fps_24,q_75/Logo_no_name.webp 720w",
    alt: "Roon1e logo",
  },

  // Short intro on the v2 Home tab (owner-approved 2026-12-14; no client names here).
  INTRO_TEXT: "I am Aidan \"Roonie\" Polanco, a sound and motion designer, producer/engineer, and aspiring creative technologist with distinctive experience in the underground rap scene. For 4+ years I've made beats, Spotify canvases, visualizers, and unique mixes for independent artists and brands. Get your picture, sound, and more in one place—don't hesitate to connect!",

  // "Worked with" names (v2 shows them in the scrolling credit strip; v1 has its own copy).
  COLLABORATORS: ["YhapoJJ", "Percatric", "Smokingskul", "Glozula", "Gio", "Usedmp5", "Fent Lizard", "Redwick Valley"],

  AUDIO_DATA: [
    { id: "desert", title: "DESERT", subtitle: "Afield Out", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/desert.afieldout.synced.mp4" },
    { id: "fossil", title: "FOSSIL", subtitle: "Afield Out", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/fossil.afieldout.synced.mp4" },
    { id: "snow", title: "SNOW", subtitle: "Afield Out", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/snow.afieldout.synced.mp4" },
  ],

  // `alsoSound: true` also lists a video under Sound Design (v2).
  VIDEO_DATA: [
    { id: "mg9", ar: 16 / 9, row: 0, title: "A New Genre 3", kind: "Promo", subtitle: "YhapoJJ", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/YhapoJJ_ANG3_Promo.mp4" },
    { id: "mg3", ar: 1612 / 1080, row: 0, title: "Live2Die", kind: "Promo", subtitle: "Usedmp5", alsoSound: true, src: "https://res.cloudinary.com/hyo5qgsm/video/upload/usedmp5_FINAL_1.mp4" },
    { id: "mg1", ar: 9 / 16, row: 1, title: "The Beginning", kind: "Canvas", subtitle: "Gio", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/FINAL_-_CURSIVE_VARIANT.mp4" },
    { id: "mg10", ar: 16 / 9, row: 1, title: "Arsenal", kind: "Music video", subtitle: "Percatric", alsoSound: true, src: "https://res.cloudinary.com/hyo5qgsm/video/upload/v1794452131/Percatric_-_Arsenal_Music_Video.mp4" },
    { id: "mg6", ar: 9 / 16, row: 1, title: "Swagicide", kind: "Canvas", subtitle: "Percatric x Glozula", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/SpotifyCanvas.Swagicide.Master.mp4" },
    { id: "mg4", ar: 16 / 9, row: 2, title: "ReptileXP", kind: "Stage visuals", subtitle: "Fent Lizard", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/FINAL_COMP_POST_PREMmp4.mp4" },
    { id: "mg0", ar: 16 / 9, row: 2, title: "Percatric.com", kind: "Promo", subtitle: "Percatric", alsoSound: true, src: "https://res.cloudinary.com/hyo5qgsm/video/upload/vfx_master.mp4" },
    { id: "mg2", ar: 9 / 16, row: 3, title: "I know if i go", kind: "Canvas", subtitle: "Gio", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/Main_IKIIG_Canvas.mp4" },
    { id: "mg7", ar: 4 / 3, row: 3, title: "Return of the packrunners", kind: "Promo", subtitle: "Redwick Valley x Dark Fun Farms", alsoSound: true, src: "https://res.cloudinary.com/hyo5qgsm/video/upload/FINAL.mp4" },
    { id: "mg8", ar: 1, row: 3, title: "Stimmy", kind: "Promo + Canvas", subtitle: "Smokingskul", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/cashless_for_animate_2.mp4" },
    { id: "mg5", ar: 16 / 9, row: 4, title: "You fucking idiot", kind: "Beat visualizer", subtitle: "Glozula", src: "https://res.cloudinary.com/hyo5qgsm/video/upload/Main.mp4" },
  ],

  INQUIRE_EMAIL: "heyroonie@gmail.com",
  // Web3Forms access key for the v2 contact form (delivers to heyroonie@gmail.com).
  // Public by design: Web3Forms keys are meant to sit in page code.
  CONTACT_FORM_KEY: "d6449c42-1bb3-4471-950a-cdf9925e656e",
  PRICES_DATA: [
    { cat: "sound design", service: "Sound Design", tiers: [{ len: "≤30 sec", rate: "$40–60", was: "" }, { len: "30–60 sec", rate: "$60–100", was: "" }, { len: "1–2 min+", rate: "$100–150+", was: "" }], note: "" },
    { cat: "motion graphics", service: "Motion graphics promo", tiers: [{ len: "≤30 sec", rate: "$50", was: "$80" }, { len: "30–60 sec", rate: "$80–120", was: "" }, { len: "1 min+", rate: "$120+", was: "" }], note: "" },
    { cat: "sound design", service: "Song mixing", rate: "$35", was: "$50", note: "" },
    { cat: "sound design", service: "Custom beat / music", rate: "Inquire", was: "", note: "" },
    { cat: "motion graphics", service: "Canvas animation", rate: "$25", was: "", note: "" },
    { cat: "motion graphics", service: "Custom project", rate: "Inquire", was: "", note: "" },
    { cat: "bundles", service: "Motion graphics + sound — ≤30 sec", rate: "$75–95", was: "$90–110", note: "" },
    { cat: "bundles", service: "Motion graphics + sound — 30–60 sec", rate: "$120–185", was: "$140–220", note: "" },
    { cat: "bundles", service: "Motion graphics + sound — 1 min+", rate: "$190+", was: "$220+", note: "" },
  ],

  SOCIALS_DATA: [
    { id: "ig", key: "isIg", platform: "Instagram", handle: "@heyroon1e", href: "https://www.instagram.com/heyroon1e/" },
    { id: "li", key: "isLi", platform: "LinkedIn", handle: "Aidan Polanco", href: "https://www.linkedin.com/in/aidan-polanco-b5b87139a" },
    { id: "sp", key: "isSp", platform: "Spotify", handle: "Roon1e", href: "https://open.spotify.com/artist/71MLNTtOyAR4Lij1o0P0ps" },
    { id: "gh", key: "isGh", platform: "GitHub", handle: "adpn1", href: "https://github.com/adpn1" },
    // TEMP HIDDEN: Fiverr link. Delete `hidden: true` to show it again.
    { id: "fv", key: "isFv", platform: "Fiverr", handle: "Hire me!", href: "https://www.fiverr.com/s/3A8XlVA", hidden: true },
  ],

  RECOGNITION_DATA: [
    { year: "2025", award: "Cannes Lions — Silver, Sound Design" },
    { year: "2024", award: "ADC Young Guns 22" },
    { year: "2024", award: "The One Show — Merit, Motion Design" },
    { year: "2023", award: "AICP Next Awards — Finalist" },
  ],
};

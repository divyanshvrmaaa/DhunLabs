// ─── AI VISUAL CREATIVES (/services/ai-visual-creatives) ─────────────────────
// An add-on to our Meta ad campaigns: we build an AI version of the artist from
// 4 to 6 photos and generate ad visuals that match the song's genre and vibe.
//
// ⚠ DRAFT NUMBERS. Every number marked `placeholder: true` below is made up for
// the draft. The site will NOT build for production while any placeholder is
// left (the build stops with a list). To go live:
//   1. replace each placeholder value with the real number from Ads Manager,
//   2. delete its `placeholder: true` line,
//   3. update `numbersAsOf`.
// Never show prices on this page.

export interface AiStat {
  value: string;
  label: string;
  /** Made-up draft number. Blocks the production build until removed. */
  placeholder?: boolean;
}

export const aiCreativesPage = {
  badge: "NEW · AI VISUAL CREATIVES",
  h1Lines: ["AI Visual Creatives", "for Music Promotion"],
  kicker: "No music video? We'll make the ad for you.",
  sub: "Send us 4 to 6 photos of yourself. We build an AI version of you and turn your song into scroll-stopping ad visuals, made for its genre and vibe, ready to run in your Meta campaign.",

  /** The animated "photos → AI → your ad" demo under the title. */
  demo: {
    photosLabel: "Your 4 to 6 photos",
    aiLabel: "Your AI likeness",
    adLabel: "Your ad, in your song's vibe",
    /**
     * Optional real sample clip (vertical 9:16, muted, a few seconds, under 4 MB).
     * Put it in public/videos/ and write e.g. "/videos/ai-sample.mp4". Only use
     * a sample the artist has agreed to show. null = the animated preview.
     */
    sampleVideo: null as string | null,
    sampleArtist: "Your Name",
    sampleSong: "Your song",
  },

  /** Genres the demo cycles through. `words` are the visual moods we'd build. */
  genres: [
    { name: "Punjabi", words: ["Golden hour", "Open roads", "Swagger"], from: "#f59e0b", via: "#b4232f", to: "#2a0a0e" },
    { name: "Indie", words: ["Film grain", "Soft light", "Bedroom pop"], from: "#7dd3c0", via: "#e9a07a", to: "#1d1a2b" },
    { name: "Hindi Rap", words: ["Neon streets", "Smoke", "Hard cuts"], from: "#ff3d8b", via: "#5b2bff", to: "#08081f" },
    { name: "Romantic", words: ["Rain", "Window light", "Slow motion"], from: "#9cc4ff", via: "#4c5bd4", to: "#0b1024" },
  ],

  numbersTitle: "AI creatives held their own against a produced music video",
  numbersIntro:
    "In our last Meta campaign we ran AI visual creatives next to a fully produced music video. The AI creatives brought listeners in at about the same cost per conversion, without a shoot, a crew or a location.",
  /** Shown under the stats. Update when the numbers change. */
  numbersAsOf: "Data as of Nov 2026",
  stats: [
    { value: "₹5.4", label: "average cost per conversion on AI creatives", placeholder: true },
    { value: "48%", label: "hook rate: viewers still watching after 3 seconds", placeholder: true },
    { value: "3.2×", label: "more conversions per rupee than the artist's old creative", placeholder: true },
    { value: "1.2M", label: "people reached across the campaign", placeholder: true },
  ] satisfies AiStat[],

  /** The side-by-side comparison. Each side is one cell; placeholder cells block the build. */
  compare: {
    title: "AI creative vs produced music video",
    columns: ["AI visual creative", "Produced music video"],
    rows: [
      { label: "What you need", ai: { value: "4 to 6 photos" }, video: { value: "A shoot day, crew and locations" } },
      { label: "Cost per conversion in our test", ai: { value: "₹5 to ₹6", placeholder: true }, video: { value: "₹5 to ₹6", placeholder: true } },
      { label: "Versions to test", ai: { value: "Several, one per mood", placeholder: true }, video: { value: "Usually one edit" } },
      { label: "Ready in", ai: { value: "Days", placeholder: true }, video: { value: "Weeks" } },
    ] as { label: string; ai: { value: string; placeholder?: boolean }; video: { value: string; placeholder?: boolean } }[],
  },

  flow: [
    { title: "Send 4 to 6 photos", body: "Clear pictures of your face and body. Phone photos are fine. The checklist below shows exactly which ones." },
    { title: "We build your AI likeness", body: "We train an AI version of you from those photos, so you can appear in scenes you never had to shoot." },
    { title: "Visuals made for your song", body: "We listen to the track and design the visuals around its genre and vibe, opening on your hook. You approve every creative before it runs." },
    { title: "Run in your Meta campaign", body: "The creatives go straight into your Meta campaign, with conversion tracking on every step, so you see what each one did." },
  ],

  /** The photo checklist. `shot` picks the little drawing. */
  photos: {
    title: "The 6 photos that make the best AI likeness",
    intro: "Send at least 4. All 6 gives the AI the most to work with.",
    shots: [
      { shot: "front", title: "Face, straight on", body: "Look at the camera. Neutral face." },
      { shot: "left", title: "Face, left side", body: "Turn your head to show your profile." },
      { shot: "right", title: "Face, right side", body: "The other profile." },
      { shot: "smile", title: "Face, smiling", body: "Your natural expression on camera." },
      { shot: "half", title: "Waist up", body: "Shoulders, arms and the outfit you'd perform in." },
      { shot: "full", title: "Full body", body: "Head to toe, standing naturally." },
    ] as { shot: "front" | "left" | "right" | "smile" | "half" | "full"; title: string; body: string }[],
    tips: [
      "Daylight or soft light, no harsh shadows on your face.",
      "No sunglasses, caps covering your face, masks or beauty filters.",
      "Just you in the frame. Crop out friends and crowds.",
      "Recent photos, with the look you have now (hair, beard, style).",
    ],
  },

  /** Who it's for. */
  fit: [
    "You have a finished song and want to run Meta ads, but no music video to promote it with.",
    "Your music video is old or doesn't open on the hook, and you want fresh visuals to test.",
    "You want several moods for one song to find out which one your listeners respond to.",
  ],
  addOnNote: "AI visual creatives are an add-on to our Meta ad campaigns. They aren't sold on their own.",

  likeness: {
    title: "Your face, your call",
    points: [
      "We only make an AI version of the artist who sent the photos, or of an artist who has clearly agreed to it.",
      "Your photos and AI likeness are used only for your own creatives. Never for anyone else's ads.",
      "Nothing runs until you've seen and approved it.",
      "Ask us to delete your photos and AI likeness at any time.",
    ],
  },

  faqs: [
    {
      q: "Do I need a music video to run Meta ads?",
      a: "No. That's exactly what this add-on is for. If you don't have a video, or yours doesn't open on the hook, we make the visuals for you from a few photos.",
    },
    {
      q: "Will it really look like me?",
      a: "With 4 to 6 clear photos, the AI version keeps your face and build. You see every creative before it runs, and nothing goes live that doesn't feel like you.",
    },
    {
      q: "Will people know the visuals are AI?",
      a: "We never hide it, and Meta may show an \"AI info\" label on ads made with AI. The creatives work because they match the mood of the song and open on the hook, not because people think they're a real shoot.",
    },
    {
      q: "Which genres does it work for?",
      a: "Any. Punjabi, indie, Hindi rap, romantic, sad, party or devotional: the visuals are designed around your song's genre and vibe every time.",
    },
    {
      q: "Can I get AI creatives without a Meta campaign?",
      a: "Not right now. They're built to be tested and tracked inside a Meta ad campaign, so they're only offered as an add-on to one.",
    },
  ],
};

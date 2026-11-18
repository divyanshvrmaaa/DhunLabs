// ─── FREE TOOLS ─────────────────────────────────────────────────────────────
// Text for the /tools hub, the home page tools strip, the footer and the
// "Related free tools" lists under each tool.

export interface ToolCard {
  href: string;
  title: string;
  /** One short line (home page strip and "related tools" lists). */
  benefit: string;
  /** 2–3 sentences for the /tools hub. */
  description: string;
  tag: string;
  /** Show a "New" label. */
  isNew?: boolean;
}

export const toolsHub = {
  badge: "FREE TOOLS",
  titleLines: ["Free music marketing tools", "for independent artists."],
  sub: "Make reels, lyric videos and a Spotify Canvas, share one link for every streaming app, split vocals, plan a campaign and see what your streams earn. Free, with no sign-up, and your songs never leave your device.",
  intro: [
    "We built these tools for the questions artists ask us every week: which part of my song should the ad use, how do I make promo content without an editor, how much should I spend, what will it get me, and what do streams actually pay? Each tool gives you an honest answer based on our own campaign data and real royalty statements, not on what a sales page wants you to believe.",
    "The Hook Finder finds the best clips of your song for ads. The Promo Studio turns your song and cover art into a beat-synced reel with free B-roll, a lyric reel, a Spotify Canvas, a YouTube visualizer or release posts. The Smart Link gives you one page with every streaming app from a single Spotify link, and the Vocal Remover splits any song into an instrumental and an acapella. The planner and the estimator use the same model, one starting from your budget and one from your goal. The revenue calculator shows what reaches your pocket, and the cost-per-stream checker tells you whether a past campaign paid a fair price.",
    "All of them are free, need no sign-up and work on your phone. Your songs, cover art and clips are processed inside your browser and never uploaded.",
  ],

  cards: [
    {
      href: "/tools/hook-finder",
      title: "Hook Finder",
      benefit: "Upload your song. Get the 3 best 15 or 30-second clips for ads.",
      description:
        "Drop in your song and get the three strongest 15 or 30-second sections to cut as Instagram and Meta ad clips, with a waveform, play buttons and WAV downloads. It runs entirely in your browser, so unreleased tracks never leave your device.",
      tag: "Song → ad clips",
      isNew: true,
    },
    {
      href: "/tools/promo-studio",
      title: "Promo Studio",
      benefit: "Song + cover → reel with free B-roll, lyric reel, Spotify Canvas, YouTube visualizer and release posts.",
      description:
        "Make a beat-synced reel with free B-roll, a lyric reel, a Spotify Canvas loop, a full-song YouTube visualizer or release posts from one song and its cover art. Everything is made in your browser and downloads as MP4 or PNG.",
      tag: "Song → videos",
      isNew: true,
    },
    {
      href: "/tools/smart-link",
      title: "Smart Link",
      benefit: "Paste your Spotify link. Get one page with every streaming app.",
      description:
        "Paste a Spotify song or album link and we find it on Apple Music, YouTube, YouTube Music, JioSaavn, Amazon Music and Deezer. You get one free page for your bio, and can fix or hide any link.",
      tag: "Spotify → all apps",
      isNew: true,
    },
    {
      href: "/tools/vocal-remover",
      title: "Vocal Remover",
      benefit: "Split any song into a clean instrumental and acapella with AI.",
      description:
        "Split a song into vocals and instrumental with HT-Demucs, a studio-grade open-source AI model that runs in your browser. Download both as WAV for karaoke, covers, remixes or practice.",
      tag: "Song → stems",
      isNew: true,
    },
    {
      href: "/planner",
      title: "Campaign Planner",
      benefit: "Enter a budget. Get an honest plan and a stream estimate.",
      description:
        "Enter the budget you have for a song and see the plan we'd recommend, an estimated range of Spotify streams and the cost per stream. Built on the results of our recent Meta and playlist campaigns.",
      tag: "Budget → plan",
    },
    {
      href: "/estimator",
      title: "Stream Estimator",
      benefit: "Enter a stream goal. See the budget it takes.",
      description:
        "Know how many Spotify streams or YouTube views you want? Enter the goal and see the estimated budget range and the plan that fits. Same model as the planner, run in reverse.",
      tag: "Goal → budget",
    },
    {
      href: "/tools/youtube-views-estimator",
      title: "YouTube Views Estimator",
      benefit: "Enter a budget or a view goal. See the YouTube views or budget it takes.",
      description:
        "See how many YouTube views your budget could buy, or what a view goal could cost, based on what our own Google Ads video campaigns paid per view. Works both ways, in rupees.",
      tag: "₹ ↔ views",
      isNew: true,
    },
    {
      href: "/tools/revenue-calculator",
      title: "Streaming Revenue Calculator",
      benefit: "What your streams earn on each platform, for Indian or global listeners, after your distributor's cut.",
      description:
        "See what your Spotify, YouTube, JioSaavn, Apple Music, Amazon and Instagram streams are likely to earn. Choose Indian, global or mixed listeners, then take off your distributor's cut and any splits.",
      tag: "Streams → ₹",
    },
    {
      href: "/tools/cost-per-stream",
      title: "Cost-Per-Stream Checker",
      benefit: "Find out if a past campaign paid a fair price per stream.",
      description:
        "Enter what a past campaign cost and the streams it brought. See your cost per stream, how it compares with what our campaigns usually see, and whether it's cheap enough to be a red flag.",
      tag: "₹ per stream",
    },
  ] as ToolCard[],
};

/** Home page strip: the hub cards in this order. */
export const homeToolsStrip = {
  title: "Free tools for independent artists",
  hrefs: ["/tools/hook-finder", "/tools/promo-studio", "/tools/smart-link", "/planner", "/tools/revenue-calculator"],
};

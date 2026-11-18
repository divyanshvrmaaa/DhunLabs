// ─── PAGE TITLES & DESCRIPTIONS (Google, WhatsApp/Instagram link previews) ──
// Every page on the site is listed here. The build turns this list into the
// page titles, Google descriptions, share images, breadcrumbs and the sitemap.
// Keep titles under 60 characters and descriptions under 155 where possible.
//
// Case study, playlist and video pages are added automatically from caseStudies.ts,
// playlists.ts and videos.ts, so you never list those here by hand.

import { followersAsOf, playlists } from "./playlists";
import { videos } from "./videos";
import { featuredCases } from "./caseStudies";
import { formatNumber } from "../lib/format";

export interface Crumb {
  name: string;
  path: string;
}

export interface PageSeo {
  path: string;
  title: string;
  description: string;
  /** Share image (1200×630) shown by WhatsApp/Instagram. Defaults to OG_IMAGE. */
  ogImage?: string;
  /** Breadcrumb trail after "Home". The last item is this page. */
  crumbs?: Crumb[];
  /** Tools only: the name used in Google's WebApplication data. */
  app?: string;
}

export const SITE_URL = "https://dhunlabs.studio";
export const OG_IMAGE = "/og-image.jpg";

export const crumbs = {
  tools: { name: "Tools", path: "/tools" },
  work: { name: "Work", path: "/work" },
  services: { name: "Services", path: "/services" },
  playlists: { name: "Playlists", path: "/playlists" },
  learn: { name: "Learn", path: "/learn" },
} satisfies Record<string, Crumb>;

const staticPages: PageSeo[] = [
  {
    path: "/",
    title: "DhunLabs | Music Growth Agency for Independent Artists",
    description:
      "We make streams hit different. Meta ads, a bot-free Spotify playlist network and free education that grow real listeners for independent artists in India.",
  },

  // ── Tools ──
  {
    path: "/tools",
    title: "Free Music Marketing Tools for Artists | DhunLabs",
    description:
      "Free tools for independent artists: Hook Finder, reel and Spotify Canvas maker, smart link, AI vocal remover, budget planner and royalty calculator.",
    crumbs: [crumbs.tools],
  },
  {
    path: "/planner",
    title: "Music Promotion Budget Planner (Free) | DhunLabs",
    description:
      "Enter your music promotion budget and get an honest plan with an estimated Spotify stream range, based on our real campaigns. Free, no sign-up.",
    ogImage: "/og/planner.jpg",
    crumbs: [crumbs.tools, { name: "Campaign Planner", path: "/planner" }],
    app: "Music Promotion Budget Planner",
  },
  {
    path: "/estimator",
    title: "Spotify Promotion Cost Estimator (Free) | DhunLabs",
    description:
      "How much does it cost to get 10,000 Spotify streams or YouTube views in India? Enter your goal and see an estimated budget range. Free and instant.",
    ogImage: "/og/estimator.jpg",
    crumbs: [crumbs.tools, { name: "Stream Estimator", path: "/estimator" }],
    app: "Spotify Promotion Cost Estimator",
  },
  {
    path: "/tools/revenue-calculator",
    title: "Spotify & YouTube Royalty Calculator India | DhunLabs",
    description:
      "Estimate what Spotify, YouTube, JioSaavn and Instagram streams earn for Indian or global listeners, after your distributor's cut and splits.",
    ogImage: "/og/revenue-calculator.jpg",
    crumbs: [crumbs.tools, { name: "Streaming Revenue Calculator", path: "/tools/revenue-calculator" }],
    app: "Spotify & YouTube Royalty Calculator (India)",
  },
  {
    path: "/tools/cost-per-stream",
    title: "Cost Per Stream Calculator for Music Ads | DhunLabs",
    description:
      "Enter what you spent and the streams you got. See your cost per stream, how it compares with our campaigns, and when cheap streams are a red flag.",
    ogImage: "/og/cost-per-stream.jpg",
    crumbs: [crumbs.tools, { name: "Cost-Per-Stream Checker", path: "/tools/cost-per-stream" }],
    app: "Cost Per Stream Calculator for Music Ads",
  },

  {
    path: "/tools/hook-finder",
    title: "Hook Finder: Find Your Song's Best Ad Clip | DhunLabs",
    description:
      "Upload a song, get the 3 strongest 15 or 30-second sections to cut as Instagram and Meta ad clips. Runs in your browser; nothing is uploaded.",
    ogImage: "/og/hook-finder.jpg",
    crumbs: [crumbs.tools, { name: "Hook Finder", path: "/tools/hook-finder" }],
    app: "Hook Finder",
  },

  {
    path: "/tools/promo-studio",
    title: "Free Reel, Lyric Video & Spotify Canvas Maker | DhunLabs",
    description:
      "Turn your song into a beat-synced reel with free B-roll, a lyric reel, a Spotify Canvas, a YouTube visualizer or release posts. Free, in your browser.",
    ogImage: "/og/promo-studio.jpg",
    crumbs: [crumbs.tools, { name: "Promo Studio", path: "/tools/promo-studio" }],
    app: "Promo Studio",
  },

  {
    path: "/tools/smart-link",
    title: "Free Smart Link for Musicians (Spotify to All) | DhunLabs",
    description:
      "Paste your Spotify link and get one page with Apple Music, YouTube, JioSaavn, Amazon Music and Deezer. Free smart link for your bio, no sign-up.",
    ogImage: "/og/smart-link.jpg",
    crumbs: [crumbs.tools, { name: "Smart Link", path: "/tools/smart-link" }],
    app: "Smart Link",
  },

  {
    path: "/tools/vocal-remover",
    title: "Free AI Vocal Remover: Acapella & Instrumental | DhunLabs",
    description:
      "Split any song into vocals and instrumental with a studio-grade AI model that runs in your browser. Free, no sign-up, nothing uploaded.",
    ogImage: "/og/vocal-remover.jpg",
    crumbs: [crumbs.tools, { name: "Vocal Remover", path: "/tools/vocal-remover" }],
    app: "Vocal Remover",
  },

  {
    path: "/tools/youtube-views-estimator",
    title: "YouTube Promotion Cost Estimator (Free) | DhunLabs",
    description:
      "How many YouTube views will your budget buy, or what will 1,00,000 views cost? Estimates from our own Google Ads video campaigns. Free, no sign-up.",
    ogImage: "/og/youtube-views-estimator.jpg",
    crumbs: [crumbs.tools, { name: "YouTube Views Estimator", path: "/tools/youtube-views-estimator" }],
    app: "YouTube Promotion Cost Estimator",
  },

  // ── Playlists ──
  {
    path: "/playlists",
    title: "Spotify Playlists by DhunLabs | Punjabi, Indie & Hindi Rap",
    description:
      "Explore the DhunLabs Spotify playlists: Punjabi bangers, indie rock, late-night indie and Hindi rap. All bot-free. Submit your track for review.",
    crumbs: [crumbs.playlists],
  },

  // ── Forms ──
  {
    path: "/contact",
    title: "Book a Strategy Audit | DhunLabs",
    description:
      "Tell us about your music and your next release, and we'll WhatsApp you to set up a short strategy call. Meta ads and Spotify playlisting for artists.",
    crumbs: [{ name: "Book a Strategy Audit", path: "/contact" }],
  },
  {
    path: "/submit-track",
    title: "Submit Your Track for Playlist Review | DhunLabs",
    description:
      "Send your song to the DhunLabs playlist network. Every track is heard by a person and considered for the playlist that fits. Bot-free, never guaranteed.",
    crumbs: [{ name: "Submit Your Track", path: "/submit-track" }],
  },

  // ── Work ──
  {
    path: "/work",
    title: "Our Work: Music Campaign Results | DhunLabs",
    description:
      "Real, dated results from our music campaigns: Harman Sohi and Jashan Sandhu case studies, a ₹15,000 playlist experiment and Meta and Google Ads receipts.",
    crumbs: [crumbs.work],
  },

  // ── Services ──
  {
    path: "/services",
    title: "Music Promotion Services for Artists in India | DhunLabs",
    description:
      "Meta ad campaigns, a bot-free Spotify playlist network and free education for independent artists in India. No bots, no guarantees, honest estimates.",
    crumbs: [crumbs.services],
  },
  {
    path: "/services/meta-ads",
    title: "Meta Ads for Music Promotion in India | DhunLabs",
    description:
      "Instagram and Facebook ads built around your song's hook, with conversion tracking on every step. See our receipts and what to prepare.",
    crumbs: [crumbs.services, { name: "Meta Ads", path: "/services/meta-ads" }],
  },
  {
    path: "/services/spotify-playlisting",
    title: "Spotify Playlist Promotion, Bot-Free | DhunLabs",
    description:
      "How our Spotify playlist review works: every track heard by a person, considered for the one best-fit playlist. Bot-free, never guaranteed.",
    crumbs: [crumbs.services, { name: "Spotify Playlisting", path: "/services/spotify-playlisting" }],
  },
  {
    path: "/services/youtube-promotion",
    title: "YouTube Promotion for Music Videos in India | DhunLabs",
    description:
      "Google Ads video campaigns for your music video or lyric video, with the cost per view tracked from day one. See our YouTube receipts and what to prepare.",
    crumbs: [crumbs.services, { name: "YouTube Promotion", path: "/services/youtube-promotion" }],
  },
  {
    path: "/services/ai-visual-creatives",
    title: "AI Visual Creatives for Music Promotion | DhunLabs",
    description:
      "No music video? Send 4 to 6 photos and we make AI ad visuals of you, built for your song's genre and vibe, as an add-on to your Meta ad campaign.",
    crumbs: [crumbs.services, { name: "AI Visual Creatives", path: "/services/ai-visual-creatives" }],
  },
];

/** Adds the optional ending only if the description stays within 155 characters. */
const fit155 = (main: string, extra: string) => ([...(main + extra)].length <= 155 ? main + extra : main);

const playlistPages: PageSeo[] = playlists.map((p) => ({
  path: `/playlists/${p.slug}`,
  title: `${p.h1.length <= 46 ? p.h1 : p.name} | DhunLabs`,
  description: fit155(`${p.name}: a bot-free Spotify playlist of ${p.mood}. ${formatNumber(p.followers)} followers ${followersAsOf}.`, " Submit your track."),
  crumbs: [crumbs.playlists, { name: p.name, path: `/playlists/${p.slug}` }],
}));

const casePages: PageSeo[] = featuredCases.map((c) => ({
  path: `/work/${c.slug}`,
  title: c.seoTitle,
  description: c.seoDescription,
  crumbs: [crumbs.work, { name: c.artist, path: `/work/${c.slug}` }],
}));

const videoPages: PageSeo[] = videos.filter((v) => !v.noPage).map((v) => ({
  path: `/learn/${v.slug}`,
  title: v.seoTitle ?? `${v.title} | DhunLabs`,
  description: v.seoDescription ?? v.hook,
  ogImage: `/og/video-${v.id}.jpg`,
  crumbs: [crumbs.learn, { name: v.title, path: `/learn/${v.slug}` }],
}));

const learnPages: PageSeo[] = [
  {
    path: "/learn",
    title: "Learn Music Marketing: Free Video Lessons | DhunLabs",
    description:
      "Free music marketing lessons in Hindi: Meta ads for songs, the Spotify Popularity Index, campaign breakdowns and experiments. English summaries.",
    crumbs: [crumbs.learn],
  },
  ...videoPages,
];

export const pages: PageSeo[] = [...staticPages, ...casePages, ...playlistPages, ...learnPages];

export const notFoundSeo: PageSeo = {
  path: "/404",
  title: "Page not found | DhunLabs",
  description: "This page doesn't exist. Head back to DhunLabs.",
};

export function seoFor(path: string): PageSeo {
  return pages.find((p) => p.path === path) ?? notFoundSeo;
}

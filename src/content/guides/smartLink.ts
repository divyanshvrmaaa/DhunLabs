// Written guide under the Smart Link maker (/tools/smart-link).
import type { ToolGuideContent } from "./types";

export const smartLinkGuide: ToolGuideContent = {
  name: "Smart Link",
  howTo: [
    { title: "Copy your Spotify link", body: "In Spotify, tap ⋯ on your song or album, then Share → Copy link. It works for released songs and albums." },
    { title: "Paste it and press Find my links", body: "We read the song title, artist and cover from Spotify, then look for the same release on Apple Music, YouTube, YouTube Music, JioSaavn, Amazon Music and Deezer." },
    { title: "Check each platform", body: "Anything marked Found ✓ matched on title and artist. If a link is wrong or missing, paste the right one. Untick any platform you don't want on your page." },
    { title: "Copy your link", body: "Your page lives at dhunlabs.studio/l/… Put it in your Instagram bio, YouTube descriptions, WhatsApp status and stories." },
  ],
  reading: {
    intro: "What the labels next to each platform mean:",
    bands: [
      { label: "Found ✓", tone: "good", text: "We found the same song by the same artist on that platform. The button opens it directly." },
      { label: "Search page", tone: "ok", text: "We couldn't find an exact match (or the platform doesn't let us look it up), so the button opens a search for your song there. Paste your own link for a direct button." },
      { label: "Your link", tone: "info", text: "You pasted this link yourself. It's saved inside your smart link's address." },
      { label: "Not found", tone: "warn", text: "Not on that platform yet, or listed under a different name. Paste the link once it's live, or untick it." },
    ],
    outro: "New releases can take a few days to appear on every platform. Your page checks again every day, so missing links fill in on their own.",
  },
  method: {
    title: "How it works, in plain words",
    intro: "There's no account and nothing to log in to:",
    points: [
      "Your page's address holds the Spotify ID of your song, plus any links you pasted or platforms you hid. That's all it needs.",
      "When someone opens the page, our server reads the song from Spotify and finds it on the other platforms by title and artist. Results are cached for a day, so pages load fast.",
      "We only accept links on each platform's own website, so a smart link can never send fans somewhere unexpected.",
      "We don't track who opens your page or store anything about your fans.",
    ],
  },
  extraSections: [
    {
      id: "smart-link-tips",
      title: "Getting more taps from your smart link",
      bullets: [
        "Put the link in your bio on release day and say it out loud in your reel: “link in bio”.",
        "Add it as a link sticker in every story about the song.",
        "Untick platforms your fans don't use, so the buttons that matter sit at the top.",
        "Use the same smart link everywhere, so fans always land on their favourite app.",
      ],
    },
  ],
  benchmarks: {
    intro: "A smart link turns attention into streams. These are dated results from our own campaigns:",
    receiptIds: ["playlist-engine", "ad-cost"],
  },
  faqs: [
    { q: "Is it really free?", a: "Yes. No sign-up, no limits, no expiry. The page has a small “Make your own free smart link” line at the bottom." },
    { q: "Can I make a link before my song is out?", a: "The song has to be live on Spotify, since we read it from there. For pre-release posts, use the release-date or countdown posts in our Promo Studio." },
    { q: "Why is a platform marked Search page?", a: "Either we couldn't find an exact title and artist match, or the platform doesn't let us look songs up (Amazon Music). Paste the direct link to fix it." },
    { q: "Can I change the links later?", a: "Make the link again with your changes and use the new address. Old addresses keep working as they were." },
    { q: "Does it work for albums and EPs?", a: "Yes, paste the Spotify album link. YouTube is skipped for albums, as albums there are usually playlists." },
  ],
  related: ["/tools/promo-studio", "/tools/hook-finder", "/planner", "/estimator"],
};

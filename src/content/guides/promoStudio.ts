// Written guide under the Promo Studio (/tools/promo-studio).
import type { ToolGuideContent } from "./types";

export const promoStudioGuide: ToolGuideContent = {
  name: "Promo Studio",
  howTo: [
    { title: "Pick what to make", body: "A Reel with B-roll, a lyric reel, a Spotify Canvas loop, a YouTube visualizer or release posts. They all share the same song, cover and details, so you can make all five in one sitting." },
    { title: "Add your song and cover", body: "Drop in your song and cover art, or paste your Spotify link to fill in the title, artist and cover. Your song stays on your device." },
    { title: "Pick the part and the look", body: "For reels we suggest the strongest 15 or 30 seconds using our Hook Finder. Choose free B-roll from Pixabay or add your own phone clips, and the cuts land on the beat automatically." },
    { title: "Make it and download", body: "Press Make my video. The MP4 is made inside your browser, usually faster than the video's own length, and is ready for Instagram, YouTube or Spotify for Artists." },
  ],
  reading: {
    intro: "What each format is for:",
    bands: [
      { label: "Reel", tone: "good", text: "1080×1920, 15 or 30 seconds, with your song's hook, B-roll cut on the beat, your title and moving sound bars. Built for Instagram Reels, YouTube Shorts and ads." },
      { label: "Lyric reel", tone: "good", text: "The same 9:16 frame with your lyrics appearing word by word. Paste the lines, press Tap to sync, and tap as each line starts." },
      { label: "Spotify Canvas", tone: "ok", text: "A 3 to 8-second silent loop (720×1280) that plays behind your song on Spotify. Spotify asks for no text or logos, so none are added." },
      { label: "YouTube visualizer", tone: "ok", text: "A full-length 1920×1080 video of your cover art with moving sound bars and a progress bar, for your official audio upload." },
      { label: "Release posts", tone: "info", text: "Out now, release date and countdown images in Story, 4:5 and square sizes, made from your cover art." },
    ],
    outro: "Reels, lyric reels, visualizers and posts carry a small “Made with dhunlabs.studio” line at the bottom.",
  },
  method: {
    title: "How it works, in plain words",
    intro: "Everything happens inside your browser:",
    points: [
      "Your song is decoded on your device. The Hook Finder's analysis suggests the strongest section for reels.",
      "A beat finder listens for drum hits and note changes, works out the tempo, and places every B-roll cut on a beat (every 2 beats, every bar or every 2 bars).",
      "The moving bars are drawn from your song's actual sound, frame by frame.",
      "Every frame is drawn onto a canvas and encoded as an MP4 (H.264 video, AAC audio) by your browser's own video encoder. Nothing is sent to a server.",
      "B-roll comes from Pixabay's free video library. Only your search words go to our server, which asks Pixabay; the clips you pick download straight to your device.",
    ],
  },
  extraSections: [
    {
      id: "promo-tips",
      title: "Tips for promo that gets watched",
      bullets: [
        "Open on the hook. The first 3 seconds decide whether people keep watching, so start the reel right before the hook lands.",
        "Pick B-roll that matches the song's mood, not its lyrics word for word. Night city and rain suit sad songs; road trips and sunsets suit feel-good ones.",
        "Make two or three versions with different clips or sections. Post them a few days apart, or test them as ads and keep the winner.",
        "Upload the Canvas on release day. Spotify shows it to everyone playing the song on their phone.",
        "Post the countdown stories 7, 3 and 1 days before release, then the Out now post on the day.",
      ],
    },
  ],
  benchmarks: {
    intro: "Reels made around a song's hook are what our Meta campaigns run on. These are dated results from our own campaigns:",
    receiptIds: ["playlist-engine", "ad-cost"],
  },
  faqs: [
    { q: "Is my song uploaded anywhere?", a: "No. Your song, cover and clips are read and turned into video inside your browser. Only B-roll search words are sent, so we can ask Pixabay for matching videos." },
    { q: "Can I use the Pixabay B-roll in my videos and ads?", a: "Yes. Pixabay's content license lets you use the videos for free, including commercially, without credit. You can't resell the clips on their own." },
    { q: "Which browser works best?", a: "An up-to-date Chrome or Edge on a laptop is fastest. Safari on iPhone and Mac works too. A 30-second reel usually takes 20 to 60 seconds to make." },
    { q: "Why does my phone video not load?", a: "Some iPhone videos are saved in HEVC, which a few browsers can't read. Export the clip as H.264 MP4 (or set Camera → Formats → Most Compatible) and try again." },
    { q: "Does the Spotify Canvas meet Spotify's rules?", a: "It's 720×1280, 3 to 8 seconds, MP4 with no sound and no text, which matches Spotify's Canvas guidelines. Upload it in Spotify for Artists under your song." },
    { q: "Can I remove the dhunlabs.studio line?", a: "The small credit is how we keep the tool free. Spotify Canvas loops never have it." },
    { q: "My lyrics are in Hindi or Punjabi. Will they show?", a: "Yes. Devanagari, Gurmukhi and Roman script all work; they use your device's own fonts for those scripts." },
  ],
  related: ["/tools/hook-finder", "/tools/smart-link", "/tools/vocal-remover", "/planner"],
};

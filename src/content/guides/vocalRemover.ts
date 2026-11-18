// Written guide under the Vocal Remover (/tools/vocal-remover).
import { MODEL } from "../../lib/vocal/model";
import type { ToolGuideContent } from "./types";

export const vocalRemoverGuide: ToolGuideContent = {
  name: "Vocal Remover",
  howTo: [
    { title: "Add your song", body: "Drop in an MP3, WAV or M4A of up to 8 minutes. It stays on your device." },
    { title: "Press Remove vocals", body: `The first time, your browser downloads the AI model (${MODEL.label}) and keeps it for next time. Then it works through your song in 8-second pieces.` },
    { title: "Listen to both stems", body: "You get the instrumental (everything except the vocals) and the vocals on their own. Play each one to check it." },
    { title: "Download the WAVs", body: "Both files are full-quality 44.1 kHz stereo WAVs, ready for your DAW, a karaoke video or a remix." },
  ],
  reading: {
    intro: "What you get, and what to expect:",
    bands: [
      { label: "Instrumental", tone: "good", text: "The full song with the vocals taken out. Great for karaoke, practice, covers and lyric videos." },
      { label: "Vocals only", tone: "good", text: "Just the singing, also called an acapella. Useful for remixes, mash-ups, and checking your own vocal take." },
      { label: "Faint leftovers", tone: "ok", text: "Heavy reverb, stacked harmonies or vocal-like synths can leave a faint trace in the instrumental. That's normal for every vocal remover." },
    ],
    outro: "Results are best on clean studio mixes. Live recordings and old, heavily compressed songs are harder to split.",
  },
  method: {
    title: "How it works, in plain words",
    intro: "The tool runs a well-known AI model right inside your browser:",
    points: [
      "The model is HT-Demucs (fine-tuned vocals version) from Meta AI Research. It's open source (MIT license) and one of the best free vocal separators available.",
      "It listens to your song in overlapping 8-second pieces and predicts the vocals in each. The pieces are blended back together so there are no joins.",
      "The instrumental is your original song with those vocals subtracted, sample by sample.",
      "If your browser can use the graphics card (WebGPU, in recent Chrome and Edge), it does. Otherwise it uses the processor, which is slower.",
      "Nothing is uploaded. The only thing downloaded is the model itself, from Hugging Face.",
    ],
  },
  extraSections: [
    {
      id: "vocal-remover-uses",
      title: "Ways artists use it",
      bullets: [
        "Make a karaoke or sing-along version of your song for a reel or a live show.",
        "Pull your own vocals out of an old mix whose project files are lost.",
        "Practise over the instrumental before a shoot or a performance.",
        "Make an acapella of your song for producers and remixers.",
      ],
    },
  ],
  benchmarks: {
    intro: "Once your track is ready, these are dated results from our own campaigns:",
    receiptIds: ["playlist-engine", "ad-cost"],
  },
  faqs: [
    { q: "Is my song uploaded anywhere?", a: "No. The model runs inside your browser, so your song never leaves your device. That makes it safe for unreleased tracks." },
    { q: "Why does it download 166 MB first?", a: "That's the AI model itself. It downloads once and your browser keeps it, so next time it starts in seconds. Use Wi-Fi for the first run." },
    { q: "How long does it take?", a: "On a recent laptop in Chrome or Edge, a 3-minute song usually takes 1 to 4 minutes. Phones and older computers are slower, and some phones may not have enough memory." },
    { q: "Can I use the stems commercially?", a: "For your own songs, yes. For other people's songs you need permission (a licence) before releasing a cover, remix or karaoke version." },
    { q: "Why is there a little vocal left in the instrumental?", a: "Reverb tails, harmonies and backing vocals blend into the music, so a faint trace can remain. Every vocal remover has this to some degree." },
  ],
  related: ["/tools/promo-studio", "/tools/hook-finder", "/tools/smart-link", "/tools/revenue-calculator"],
};

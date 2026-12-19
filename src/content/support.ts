// ─── SUPPORT PAGE (/support) ────────────────────────────────────────────────
// For viewers who want to say thanks with a small tip. The button sends them to
// our tip page on Kulhad, which takes UPI payments.
//
// To change where the button goes, change `tipLink` below (keep the quote marks).
// Never put a UPI ID, a QR code or a "upi://" link on this page.
// If the amounts on the Kulhad page change, update `tipNote` too.
// Don't call it a "donation", and don't promise perks for tipping.

export const supportPage = {
  /** The tip page the button opens (a new tab). */
  tipLink: "https://kulhad.co/dhunlabs",

  badge: "SUPPORT DHUNLABS",
  title: "Support DhunLabs",
  kicker: "Learned something from a video? You can say thanks with a tip.",
  sub: "Every DhunLabs video, guide and tool is free. A small tip helps keep DhunLabs running and keep music marketing education free.",

  tipButton: "Send a tip with UPI",
  /** Small line under the button. */
  tipNote: "Opens our tip page on kulhad.co in a new tab. Choose ₹20, ₹50, ₹100 or any amount.",

  helps: {
    eyebrow: "Where it goes",
    title: "What a tip helps with",
    items: [
      "Time to research, record and edit the free video lessons on YouTube.",
      "Keeping the free tools and written guides on this site online.",
      "Keeping music marketing education free for every artist who needs it.",
    ],
  },

  goodToKnow: {
    eyebrow: "Before you tip",
    title: "Good to know",
    items: [
      {
        title: "It's completely voluntary",
        body: "The videos, guides and tools stay free whether you tip or not. Nothing is locked behind a tip.",
      },
      {
        title: "UPI only",
        body: "The tip page takes UPI, so you'll need a UPI app. If you're outside India, it may not work for you, and that's fine. Sharing a video helps too.",
      },
      {
        title: "A tip is a thank-you, not a purchase",
        body: "It doesn't buy a service, a playlist placement or a review of your track. For those, use the links below.",
      },
      {
        title: "Paid on Kulhad",
        body: "The payment happens on kulhad.co, not on this website.",
      },
    ],
  },

  cta: {
    title: "Thank you for watching",
    body: "Can't tip right now? Subscribing to the channel and sharing a video with an artist friend helps a lot.",
    youtubeButton: "Subscribe on YouTube",
  },

  related: [
    { href: "/learn", label: "Free video lessons", note: "Music marketing lessons in Hindi, with English summaries." },
    { href: "/tools", label: "Free tools", note: "Budget planner, cost estimators, Hook Finder and more." },
    { href: "/submit-track", label: "Submit your track", note: "Send your song for playlist review. Free, never guaranteed." },
  ],
};

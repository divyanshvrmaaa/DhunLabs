// ─── YOUTUBE VIDEOS (/learn and one page per video) ─────────────────────────
// Each block below is one video. It becomes:
//   • a card on dhunlabs.studio/learn
//   • its own page at dhunlabs.studio/learn/<slug>
//   • a card in the "Learn" section of the home page (the 4 newest videos)
//   • an entry in the sitemap and Google's video data
//
// TO ADD A VIDEO (see EDITING-GUIDE.md for the step-by-step):
//   1. Copy one whole block, from "{" to "},", and paste it at the top of the list.
//   2. Fill in the fields. "id" is the 11 characters after "watch?v=" in the
//      YouTube link. "slug" is the page address (lowercase words joined by "-").
//   3. "published" is the upload date as YYYY-MM-DD; "duration" as it shows on
//      YouTube (e.g. "13:04" or "1:02:30").
//   4. Optional transcript: save it as src/content/transcripts/<id>.txt (or .srt).
//      It appears on the video's page automatically, exactly as written.
//   5. Thumbnail: save https://i.ytimg.com/vi/<id>/maxresdefault.jpg as
//      assets-src/thumbs/<id>.jpg and run `npm run images`.
//
// Verified on YouTube (titles, upload dates, durations) on 13 Oct 2026; newer videos and titles on 22 Dec 2026.

export const learnIntro = {
  eyebrow: "Learn",
  title: "Learn Our Systems. For Free.",
  body: "We document the strategies we run for clients on our YouTube channel: campaign breakdowns, Spotify algorithm deep dives and the Meta ad setups we use. Watch, learn and use what works.",
};

export const learnPage = {
  badge: "LEARN · FREE VIDEO LESSONS",
  h1Lines: ["Learn Music Marketing:", "Free Video Lessons"],
  kicker: "Learn our systems. For free.",
  sub: "Campaign breakdowns, Spotify algorithm deep dives and the exact Meta ad setups we use for clients. All videos are in Hindi, with an English summary on each page.",
};

export interface Video {
  /** The 11-character YouTube ID. */
  id: string;
  /** Page address: dhunlabs.studio/learn/<slug>. */
  slug: string;
  title: string;
  /** Upload date, YYYY-MM-DD. */
  published: string;
  /** Length as shown on YouTube, e.g. "13:04". */
  duration: string;
  /** One line for cards. */
  hook: string;
  /** English summary, one string per paragraph. */
  summary: string[];
  /** true = Divyansh hasn't checked the summary yet. Not shown on the site; the build lists these videos. */
  summaryNeedsReview?: boolean;
  /** 4–6 key takeaways. */
  takeaways: string[];
  /** Matching tools and services, with descriptive link text. */
  related: { label: string; href: string }[];
  /** true = listed on /learn and the home page, but links straight to YouTube (no page of its own). */
  noPage?: boolean;
  /** Optional transcript file name in src/content/transcripts/ (defaults to <id>.txt or <id>.srt). */
  transcript?: string;
  /** Optional: Google title (under 60 characters) and description (under 155). */
  seoTitle?: string;
  seoDescription?: string;
}

export const videos: Video[] = [
  {
    // Added 22 Dec 2026; summary written from the video's description and upload notes. The Canada side was a tiny test, so keep that caveat.
    id: "Cq_Ycfr5fr4",
    slug: "promote-punjabi-song-india-or-canada",
    title: "India vs Canada | Where Should You Promote Your Punjabi Song? (Real Meta Ads Results)",
    published: "2026-12-21",
    duration: "5:13",
    hook: "One Meta ads campaign, two countries: ₹6.92 per result in India, ₹45.25 in Canada. Where a Punjabi artist abroad should spend first.",
    summary: [
      "You live in Canada and you've just finished a Punjabi song. Should the ad budget go to Canada or to India? We ran one Meta ads campaign to both audiences and opened the dashboard: a result cost ₹6.92 in India and ₹45.25 in Canada, about 6.5 times more. The Canada side was a small test (263 people reached, against 3,07,674 in India), so treat its cost as an early sign and not a fixed rate.",
      "The advice for Punjabi songs is to start with India, where far more people speak the language and each result costs less. A Canadian stream does pay more, but in this test not enough to cover the extra ad cost. The video also shows how to split a small test budget between the two countries, how to find your real audience in Spotify for Artists, and why English songs are a different case. A result here means a tracked visit to the song's link page, not a stream. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "India cost ₹6.92 per result and Canada ₹45.25 in the same campaign",
      "The Canada test was small, so use it as a direction and run your own test",
      "For a Punjabi song on a limited budget, start with India",
      "Test both countries with a small budget first, then compare the cost per result",
      "Check Spotify for Artists to see where your listeners already are",
      "English songs are a different case: an international audience can make sense",
    ],
    related: [
      { label: "Meta ads for music promotion", href: "/services/meta-ads" },
      { label: "76K streams for a Punjabi song with ₹10,000", href: "/learn/punjabi-song-76k-streams-10000-rupees" },
      { label: "Music Promotion Budget Planner", href: "/planner" },
    ],
    seoTitle: "Promote a Punjabi Song in India or Canada? | DhunLabs",
    seoDescription:
      "Real Meta ads results for a Punjabi song: ₹6.92 per result in India, ₹45.25 in a small Canada test. Where to spend first. In Hindi, English summary.",
  },
  {
    // Added 22 Dec 2026; numbers from the dashboards shown in the video (Google Ads, Meta Ads Manager, Spotify for Artists).
    id: "TezkfTMFVoM",
    slug: "youtube-ads-vs-meta-ads-for-music",
    title: "We Ran YouTube Ads AND Meta Ads for One Song. Here's the Data",
    published: "2026-12-19",
    duration: "9:46",
    hook: "YouTube views for 11 paise each, Meta results for ₹10.29 each. Why we still tell new artists to start with Meta.",
    summary: [
      "We ran both YouTube ads and Meta ads for ONE HOPE by Jashan Sandhu, then opened every dashboard. On YouTube, in-stream ads cost ₹0.11 per view and in-feed ads ₹0.21. The video reached 1,32,169 views, but only 391 likes and 62 comments. On Meta, 808 people opened the song's link page at ₹10.29 each, and Spotify for Artists shows 556 saves for the song in the same period (all saves, not only from the ads).",
      "Cheap views and new fans are different things. Saves and repeat listens are what push a song in Spotify's algorithm, so on a small budget the video recommends putting the money into Meta ads. YouTube ads make sense when you have a proper music video that tells a story, or when strong YouTube numbers help your brand for live shows. The video ends with how to split a budget between the two. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "In-stream YouTube ads cost ₹0.11 per view, in-feed ads ₹0.21",
      "1,32,169 views brought 391 likes and 62 comments: views alone don't make fans",
      "Meta ads cost ₹10.29 per person who opened the song's link page",
      "Saves tell Spotify's algorithm to push a song further",
      "YouTube ads fit a story-led music video, or building your brand for live shows",
      "Just starting out on a small budget? Put it into Meta ads first",
    ],
    related: [
      { label: "Jashan Sandhu case study", href: "/work/jashan-sandhu" },
      { label: "YouTube promotion for music videos", href: "/services/youtube-promotion" },
      { label: "YouTube Promotion Cost Estimator", href: "/tools/youtube-views-estimator" },
    ],
    seoTitle: "YouTube Ads vs Meta Ads for Music: Real Data | DhunLabs",
    seoDescription:
      "One song, both ad platforms: ₹0.11 per YouTube view against ₹10.29 per Meta result, and which one brought fans. Video in Hindi, summary in English.",
  },
  {
    // Added 22 Dec 2026 from the video's auto-captions. The client in this video is private: never add a name or listener totals here.
    id: "1-KnSF2jyto",
    slug: "music-marketing-myths-artists-get-wrong",
    title: "I Promote Music for a Living. Here’s What Artists Get Wrong",
    published: "2026-12-16",
    duration: "11:03",
    hook: "7 music marketing myths artists still believe, from monthly listeners to cheap ads, seen as an artist, a curator and an agency.",
    summary: [
      "Seven things independent artists still believe about music marketing, and what to do instead. The first is treating monthly listeners as the number that matters. Many of those people only heard you inside a playlist. Monthly active listeners chose to play you, and super listeners play you again and again: one artist we work with more than doubled super listeners in a year while monthly active listeners stayed flat, and that is real growth.",
      "The other myths: the cheapest ad result is the best one (it isn't if those people don't listen to your genre), traffic campaigns are fine for songs (they count clicks, not listeners), Spotify editorial is a pure lottery (pitch 3 to 4 weeks early), any playlist is a good playlist (the wrong genre confuses Spotify about your audience), a louder master sounds better on Spotify (it gets turned down anyway), and social media is optional (every post is a free lottery ticket, so post as often as you can). The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "Track monthly active listeners and super listeners, not just monthly listeners",
      "A cheaper result from the wrong audience costs you fans in the long run",
      "Use an engagement campaign for songs, never a traffic campaign",
      "Pitch to Spotify editorial 3 to 4 weeks before release, not one week",
      "Only pitch to playlists in your own genre",
      "Every post is another chance to be found, so post as often as you can",
    ],
    related: [
      { label: "Submit your track to our playlists", href: "/submit-track" },
      { label: "Watch the full Meta ads guide", href: "/learn/meta-ads-for-music-promotion-guide" },
      { label: "Meta ads for music promotion", href: "/services/meta-ads" },
    ],
    seoTitle: "7 Music Marketing Myths Artists Believe | DhunLabs",
    seoDescription:
      "Monthly listeners, cheap ads, random playlists: 7 music marketing myths independent artists believe and what to do instead. In Hindi, English summary.",
  },
  {
    // Added 22 Dec 2026 from the video's description and auto-captions.
    id: "2gpo4DkaAUg",
    slug: "41346-rupees-spotify-playlist-54k-streams",
    title: "I Spent ₹41,346 Growing a Spotify Playlist. Was It Worth It?",
    published: "2026-12-14",
    duration: "9:04",
    hook: "₹41,346 of Meta ads on one sad indie playlist, and the 54,026 streams it sent to six of Divyansh's own songs.",
    summary: [
      "Divyansh spent ₹41,346 on Meta ads to grow one sad indie playlist, everything feels a little too much. Spotify for Artists shows what came back: 54,026 streams from 14,506 listeners across six of his own songs on that playlist. The playlist stood at about 23,600 saves when the video was filmed.",
      "The video explains how to pick a name that carries an emotion, how to write a description people can find in Spotify search, and why the songs near the top get most of the streams. It also compares two ads: Divyansh talking to the camera cost around ₹1.10 per result, while an AI-made presenter cost ₹3 to ₹4. Meta's result here is a visit to the link page, not a stream or a save. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "54,026 streams and 14,506 listeners for six songs, from one playlist",
      "Name the playlist after a feeling, and put the genre and mood first in the description",
      "Songs near the top of a playlist get most of the streams",
      "A real face on camera cost about ₹1.10 per result; the AI presenter cost ₹3 to ₹4",
      "On your own playlist you control the song order, which an editorial playlist never gives you",
    ],
    related: [
      { label: "See the playlist: everything feels a little too much", href: "/playlists/everything-feels-a-little-too-much" },
      { label: "Submit your track to our playlists", href: "/submit-track" },
      { label: "Spotify playlist promotion", href: "/services/spotify-playlisting" },
    ],
    seoTitle: "₹41,346 on a Spotify Playlist: 54K Streams | DhunLabs",
    seoDescription:
      "₹41,346 of Meta ads on one sad indie playlist brought 54,026 streams to six songs. The setup, the ads and the numbers. In Hindi, English summary.",
  },
  {
    // Added 22 Dec 2026 from the video's description and auto-captions. Save count is the one shown on screen in the video.
    id: "ar4dhWJtGdI",
    slug: "75000-rupees-spotify-playlist-growth",
    title: "I Spent ₹75,000 Growing a Spotify Playlist. Was It Worth It?",
    published: "2026-11-18",
    duration: "19:49",
    hook: "₹75,000 of Meta ads on our Punjabi playlist Ki Scene Aa?, every dashboard opened, and whether you should do the same.",
    summary: [
      "We spent about ₹75,000 on Meta ads to grow our Punjabi playlist Ki Scene Aa? to 23,841 saves at the time of filming, a little over ₹3 per save. In our earlier playlist experiment it was under ₹1: many more artists and curators now advertise playlists, so each save costs more.",
      "The video opens Ads Manager, the link page analytics, the playlist's growth chart and Spotify for Artists. It shows how the playlist now appears in the Discovered On section of major Punjabi artists, which ads and audiences worked, how to spot a botted playlist from its growth chart, and a quick walkthrough of the full campaign setup. The verdict: worth it for an agency like ours, but think carefully if you're one artist with a limited budget. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "About ₹75,000 for 23,841 saves: a little over ₹3 per save",
      "Playlist growth costs more than three times what it did in our earlier experiment",
      "Steady growth is a good sign; random spikes and jumps suggest bots",
      "Open the playlist with well-known songs so new visitors know what it is",
      "Set a cost-per-result goal so Meta doesn't buy expensive results",
      "If funds are tight, start small or wait: playlist ads are expensive right now",
    ],
    related: [
      { label: "See the playlist: Ki Scene Aa?", href: "/playlists/ki-scene-aa" },
      { label: "Spotify playlist promotion", href: "/services/spotify-playlisting" },
      { label: "Submit your track to our playlists", href: "/submit-track" },
    ],
    seoTitle: "₹75,000 on One Spotify Playlist: Results | DhunLabs",
    seoDescription:
      "What ₹75,000 of Meta ads did for our Punjabi playlist Ki Scene Aa?: cost per save, winning ads and the full setup. In Hindi, English summary.",
  },
  {
    // Added 13 Nov 2026: Gursheel "Emotions" AI visual creatives case study. Shown on /services/ai-visual-creatives.
    id: "caFD49FGLR4",
    slug: "meta-ads-ai-visual-creatives",
    noPage: true,
    title: "No Music Video? We Ran Meta Ads With 100% AI Creatives (Real Results)",
    published: "2026-11-13",
    duration: "6:55",
    hook: "Every ad for a Punjabi single was made with AI from a few photos. The real Spotify and Meta Ads numbers, and all 4 AI reels.",
    summary: [
      "For \u201cEmotions\u201d by Gursheel, every Meta ad creative was made with AI from a few of his photos: no shoot and no crew. The video walks through the real Spotify for Artists and Meta Ads Manager data from the campaign and shows all four AI reels.",
    ],
    takeaways: [
      "1,292 conversions at ₹8.14 each across the whole campaign",
      "Around ₹5 to ₹6 per conversion for listeners in India",
      "441 saves from 3,053 Spotify listeners",
      "AI visual creatives are now an add-on to DhunLabs Meta ad campaigns",
    ],
    related: [
      { label: "AI visual creatives for music promotion", href: "/services/ai-visual-creatives" },
      { label: "Meta ads for music promotion", href: "/services/meta-ads" },
    ],
  },
  {
    // Added 22 Dec 2026 from the video's description and auto-captions. Numbers as shown in the video (Nov 2026).
    id: "EOrUXmr8irM",
    slug: "punjabi-song-76k-streams-10000-rupees",
    title: "How We Got 76K Streams for a Punjabi Song with Just ₹10,000",
    published: "2026-11-11",
    duration: "7:35",
    hook: "Two weeks of Meta ads on about ₹10,000, then 76,000+ Spotify streams. How Spotify's algorithm took over for Kaaj's \u201cCan't Face Off\u201d.",
    summary: [
      "\u201cCan't Face Off\u201d by Kaaj and JAY D came out on 21 July. We ran Meta ads for about two weeks on a budget of around ₹10,000, then stopped. By the time of this video the song had passed 76,000 Spotify streams, with 1,341 saves, and was still getting 300 to 400 streams a day with no ad spend.",
      "The ads sent only around 1,600 people to Spotify, at roughly ₹6.5 to ₹7 per result. Most of the streams came afterwards: Spotify Radio alone brought more than 23,000, and our own playlist Ki Scene Aa? more than 10,000. The video opens Spotify for Artists, Meta Ads Manager and the landing page data, and explains why Spotify kept pushing this song: people came back to it, and the earlier releases had already built an audience. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "Around ₹10,000 of Meta ads over two weeks, then 76,000+ streams",
      "The ads sent about 1,600 people; Spotify's algorithm did most of the rest",
      "Spotify Radio brought 23,000+ streams, our playlist Ki Scene Aa? 10,000+",
      "Vertical clips cut from a properly shot music video made the best ad",
      "Ads amplify a good song: no budget rescues a weak one",
    ],
    related: [
      { label: "Meta ads for music promotion", href: "/services/meta-ads" },
      { label: "See the playlist: Ki Scene Aa?", href: "/playlists/ki-scene-aa" },
      { label: "Find your song's hook with Hook Finder", href: "/tools/hook-finder" },
    ],
    seoTitle: "76K Streams for a Punjabi Song on ₹10,000 | DhunLabs",
    seoDescription:
      "How Kaaj's Can't Face Off passed 76,000 Spotify streams on about ₹10,000 of Meta ads, and why Spotify kept pushing it. In Hindi, English summary.",
  },
  {
    // Added 26 Oct 2026 from the YouTube upload; summary written from the video's chapters and on-screen notes.
    id: "g_uDuMbJLho",
    slug: "spotify-growth-plan-independent-artists",
    title: "Stop Wasting Money on Music Promotion (Do This at Every Stage)",
    published: "2026-10-26",
    duration: "32:40",
    hook: "The 4 stages every independent artist goes through, from 0 to 50K+ monthly listeners, and what to do (and skip) at each one.",
    summary: [
      "Two artists can spend the same budget with the same methods and get completely different results: one goes viral, the other can't get past 10K listeners. The difference is knowing which stage you're in. This free masterclass lays out the full artist development plan we use, split into four stages by monthly listeners.",
      "Stage 1, Foundation (0 to 1K), is about the basics: a properly mixed song with the hook in the first 30 seconds, a real artist profile, pitching Spotify editorial 7+ days before a Friday release, and niche playlist curators. Stage 2, Signal (1K to 10K), is where Meta ads start: saves and repeat listens matter more than raw streams, you test 3 to 5 creatives and move budget to the winner, and you trust Spotify for Artists over Meta's numbers. Stage 3, Scale (10K to 50K), adds retargeting, always-on ads, lookalike audiences, collaborations and YouTube ads for the music video. Stage 4, Business (50K+), covers royalties, IPRS registration and reading a label contract before you sign. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "Find your stage first: Foundation (0 to 1K), Signal (1K to 10K), Scale (10K to 50K), Business (50K+)",
      "Under 1K monthly listeners, fix the song, profile and release plan before running ads",
      "Saves and repeat listens trigger Spotify's push, not raw stream volume",
      "Test 3 to 5 ad creatives, put most of the budget on the winner and keep winners running",
      "At 10K+, retarget people who already know you before going after cold audiences",
      "At 50K+, register with IPRS for extra royalties and read any label contract carefully",
    ],
    related: [
      { label: "Music Promotion Budget Planner", href: "/planner" },
      { label: "Find your song's hook with Hook Finder", href: "/tools/hook-finder" },
      { label: "Submit your track to our playlists", href: "/submit-track" },
    ],
    seoTitle: "Spotify Growth Plan for Independent Artists | DhunLabs",
    seoDescription:
      "Free masterclass (in Hindi): the 4 stages from 0 to 50K+ monthly Spotify listeners and what to do at each one. English summary and key takeaways.",
  },
  {
    // Added 26 Oct 2026; summary written from the video's auto-captions.
    id: "PLg3sownK58",
    slug: "music-promotion-mistakes",
    title: "Don’t Promote Your Song Until You Fix These 5 Mistakes | Hindi",
    published: "2026-10-22",
    duration: "9:38",
    hook: "An artist spent ₹20,000 on promotion and got 312 streams. The 5 mistakes behind results like that, and what to do instead.",
    summary: [
      "An artist sent us a screenshot: ₹20,000 spent on music promotion, 312 streams. The song wasn't bad and the budget wasn't small. The problem was a set of mistakes we see in almost every independent artist's DMs. This video breaks down the five biggest ones and what to do instead.",
      "Mistake 1 is promoting an unfinished song: ads amplify a good song, they can't rescue a weak mix, so check that it meets industry standard and sounds right on cheap earphones, a Bluetooth speaker and studio monitors. Mistake 2 is treating the release date as the starting line instead of planning before it: test vertical creatives on Instagram, know your audience and research playlist curators, because the first week matters most. Mistake 3 is buying fake streams or botted playlists, which can get songs removed and stop Spotify linking you to similar artists. Mistake 4 is pressing Instagram's Boost button and calling it marketing, with no control over audience, budget, creatives or placements. Mistake 5 is not releasing consistently: batch-make 3 to 4 songs and release at least one every six weeks or so. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "Ads amplify a good song; they can't fix a weak mix or production",
      "Check your song on cheap earphones, a Bluetooth speaker and studio monitors",
      "Plan before release: test vertical creatives and define your audience early",
      "Fake streams and botted playlists can get your song removed and stop Spotify recommending you",
      "Instagram's Boost button gives you almost no control; a proper Meta campaign costs less per result",
      "Release consistently: batch 3 to 4 songs so fans you win don't forget you",
    ],
    related: [
      { label: "Watch the full Meta ads guide", href: "/learn/meta-ads-for-music-promotion-guide" },
      { label: "Find your song's hook with Hook Finder", href: "/tools/hook-finder" },
      { label: "Meta ads for music promotion", href: "/services/meta-ads" },
    ],
    seoTitle: "5 Music Promotion Mistakes to Fix First | DhunLabs",
    seoDescription:
      "Why ₹20,000 of promotion got one artist 312 streams: 5 mistakes independent artists make before promoting a song, and the fixes. In Hindi, English summary.",
  },
  {
    id: "LYLt1syar5I",
    slug: "debut-punjabi-song-20k-streams-meta-ads",
    title: "How We Got 20K+ Streams on a Debut Punjabi Song | Meta Ads",
    published: "2026-10-17",
    duration: "10:05",
    hook: "A debut Punjabi single, a small Meta ads budget and 20,700+ streams in about a month, 96% of them from Spotify's algorithm.",
    summary: [
      "Everyone tells new artists to release ten songs before promoting any of them. This case study shows why one song is enough: the exact Meta ads campaign we ran for Jashan Sandhu's debut single ONE HOPE, on a very small budget, with real Spotify for Artists data on screen.",
      "In about a month the song reached 20,700+ streams, 16,600 listeners, 603 saves and 356 playlist adds, with a Spotify Popularity Index of 30. 96% of the streams came from Spotify's algorithm, not from paid traffic. The video covers why a popularity score above 25 unlocks algorithmic streams, the super listeners who played the song around 27 times each, retargeting moderate listeners, running ads on the YouTube music video, and the two ad creatives we tested, where a simple 2D animation reached ₹4 to ₹5 per conversion. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "One song is enough to start: you don't need ten releases before you promote",
      "Why a Spotify Popularity Index above 25 unlocks algorithmic streams",
      "The real numbers: 20,700+ streams, 16,600 listeners, 603 saves, 356 playlist adds",
      "96% of streams came from Spotify's algorithm, not from the ads",
      "Super listeners and retargeting: how Meta ads find true fans",
      "The two ad creatives we tested, and why a 2D animation hit ₹4 to ₹5 per conversion",
    ],
    related: [
      { label: "Meta ads for music promotion", href: "/services/meta-ads" },
      { label: "Submit your song to Ki Scene Aa?", href: "/playlists/ki-scene-aa" },
      { label: "Music Promotion Budget Planner", href: "/planner" },
    ],
    seoTitle: "Debut Punjabi Song: 20K+ Streams With Meta Ads | DhunLabs",
    seoDescription:
      "Case study (in Hindi): how a debut Punjabi single reached 20,700+ streams in a month with Meta ads, 96% of them algorithmic. English summary inside.",
  },
  {
    id: "VA5XiZy0GCw",
    slug: "punjabi-artist-zero-to-25k-listeners",
    title: "I Took a Punjabi Artist From Zero to 25K Listeners in 30 Days",
    published: "2026-10-01",
    duration: "13:04",
    hook: "The full breakdown of how Harman Sohi went from zero to about 25K monthly listeners.",
    summary: [
      "The full breakdown of our featured campaign: how Punjabi independent artist Harman Sohi went from zero to about 25K monthly listeners on Spotify in about 30 days.",
      "The video walks through where the artist started, the Meta ads and playlist strategy we used, what we spent and when, the creatives and targeting, what went wrong along the way and what we changed, and the final results. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "Where the artist started: the numbers, the music and the problem",
      "The Meta ads and playlist strategy, step by step",
      "The budget: what was spent, and when",
      "The creatives and targeting that moved the needle",
      "What went wrong along the way, and what changed",
      "The final results: streams, saves, followers and listeners",
    ],
    related: [
      { label: "See our campaign results", href: "/work" },
      { label: "Meta ads for music promotion", href: "/services/meta-ads" },
      { label: "Music Promotion Budget Planner", href: "/planner" },
    ],
    seoTitle: "Punjabi Artist: 0 to 25K Listeners in 30 Days | DhunLabs",
    seoDescription:
      "Video breakdown (Hindi) of how Punjabi artist Harman Sohi went from zero to about 25K monthly Spotify listeners in 30 days, with an English summary.",
  },
  {
    id: "3FinJRARyTI",
    slug: "meta-ads-for-music-promotion-guide",
    title: "FULL GUIDE: Meta Ads For Music Promotion",
    published: "2026-07-30",
    duration: "35:45",
    hook: "A complete, step-by-step walkthrough of how we set up Meta ads for a song.",
    summary: [
      "A complete, step-by-step walkthrough of how we set up Meta (Instagram and Facebook) ads for a song, with real campaign data on screen.",
      "It covers the campaign structure DhunLabs uses for streams, saves and followers, real results from our own releases and client campaigns, what to spend at each stage, the targeting and creative decisions that matter, and the mistakes that quietly burn ad budget. It's made for independent artists and managers who want to run their own Meta ads. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "The campaign structure we use for streams, saves and followers",
      "Real ad results from our own releases and client campaigns",
      "What to spend, and when, at every stage",
      "Targeting and creative decisions that matter for Spotify's algorithm",
      "Mistakes that waste ad budget for zero return",
    ],
    related: [
      { label: "Meta ads for music promotion", href: "/services/meta-ads" },
      { label: "Music Promotion Budget Planner", href: "/planner" },
      { label: "Hook Finder: pick your ad clips", href: "/tools/hook-finder" },
    ],
    seoTitle: "Meta Ads for Music Promotion: Full Guide | DhunLabs",
    seoDescription:
      "A full step-by-step guide (in Hindi) to running Meta ads for a song: campaign structure, budget, targeting, creatives and common mistakes.",
  },
  {
    id: "_buZHdVwI1E",
    slug: "15000-spotify-playlist-experiment",
    noPage: true,
    title: "I Spent ₹15,000 to Promote a Spotify Playlist So You Don't Have To",
    published: "2026-07-17",
    duration: "10:12",
    hook: "₹15,000 to grow a Spotify playlist from zero, with every number published.",
    summary: [
      "We invested ₹15,000 to grow a Spotify playlist from zero, then published everything: the raw data, the backend analytics and the conversion maths.",
      "Watch it before you spend money on 'Boost Post' buttons or playlist promotion sites. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "The raw campaign data from the ₹15,000 spend",
      "The backend analytics behind the playlist's growth",
      "The conversion maths, step by step",
      "Why 'Boost Post' and random playlist promotion sites are a poor use of money",
    ],
    related: [
      { label: "Spotify playlist promotion", href: "/services/spotify-playlisting" },
      { label: "Browse our Spotify playlists", href: "/playlists" },
      { label: "Cost Per Stream Calculator", href: "/tools/cost-per-stream" },
    ],
    seoTitle: "₹15,000 Spotify Playlist Experiment | DhunLabs",
    seoDescription:
      "We spent ₹15,000 growing a Spotify playlist from zero and published the raw data, analytics and conversion maths. Video in Hindi, summary in English.",
  },
  {
    id: "A_D18IaKgPw",
    slug: "spotify-promotion-methods-ranked",
    title: "Ranking Every Spotify Promotion Method: Music Marketing Tier List",
    published: "2026-07-14",
    duration: "11:54",
    hook: "Stop spending money on promotion that doesn't work. A tier list of promotion methods, ranked from our own campaign data.",
    summary: [
      "A tier list of music promotion methods, ranked from S-tier down to F-tier using backend data from our own campaigns at DhunLabs.",
      "It covers everything from Meta ads and playlists to meme marketing and stream packages, so you can stop spending on methods that bring no lasting listeners. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "Every common promotion method, ranked S to F",
      "Rankings based on backend data from our own campaigns",
      "Meta ads, playlists, meme marketing and stream packages compared",
      "Why some methods bring streams that vanish the next week",
    ],
    related: [
      { label: "Cost Per Stream Calculator", href: "/tools/cost-per-stream" },
      { label: "Our music promotion services", href: "/services" },
      { label: "Music Promotion Budget Planner", href: "/planner" },
    ],
    seoTitle: "Every Spotify Promotion Method, Ranked | DhunLabs",
    seoDescription:
      "A tier list (in Hindi) of music promotion methods, from Meta ads and playlists to stream packages, ranked from our own campaign data.",
  },
  {
    id: "3nq8tMKMDwg",
    slug: "spotify-popularity-index",
    title: "How to Trigger the Spotify Algorithm in 2026 (Popularity Index Explained)",
    published: "2026-07-09",
    duration: "7:31",
    hook: "Get Spotify's algorithm to push your songs. The exact framework we use to earn algorithmic streams for free.",
    summary: [
      "How do you get Spotify to recommend your music for free? This video explains the Spotify Popularity Index (popularity score) and how Spotify's recommendation system uses it to push independent artists into Release Radar, Discover Weekly and Radio.",
      "It also covers why broad Instagram boosts and playlist scams damage your data, and how precise conversion ads build the stream velocity that matters. The video is in Hindi.",
    ],
    summaryNeedsReview: true,
    takeaways: [
      "What the Spotify Popularity Index is",
      "How it feeds Release Radar, Discover Weekly and Radio",
      "Why broad boosts and playlist scams hurt your data",
      "How conversion ads build stream velocity",
    ],
    related: [
      { label: "Meta ads for music promotion", href: "/services/meta-ads" },
      { label: "Spotify Promotion Cost Estimator", href: "/estimator" },
      { label: "Cost Per Stream Calculator", href: "/tools/cost-per-stream" },
    ],
    seoTitle: "Spotify Popularity Index Explained | DhunLabs",
    seoDescription:
      "How the Spotify Popularity Index works and how it pushes songs into Release Radar, Discover Weekly and Radio. Video in Hindi, summary in English.",
  },
];

export const channelCard = {
  handle: "@DhunLabsNetwork",
  line: "Free music marketing education, in Hindi",
  cta: "Visit the DhunLabs YouTube channel",
};

export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** Where a video card links: its own page, or YouTube for videos without one. */
export const videoHref = (v: Video) => (v.noPage ? videoUrl(v.id) : `/learn/${v.slug}`);

/** Newest first. */
export const videosByDate = () => [...videos].sort((a, b) => b.published.localeCompare(a.published));

/** "13:04" → "PT13M4S" (the format Google wants). */
export function isoDuration(d: string): string {
  const parts = d.split(":").map(Number);
  const [h, m, s] = parts.length === 3 ? parts : [0, parts[0], parts[1]];
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}${s ? `${s}S` : ""}` || "PT0S";
}

/** "2026-07-30" → "30 Jul 2026" (same on the server and in the browser). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1]} ${y}`;
}

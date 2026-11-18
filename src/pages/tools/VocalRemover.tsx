// Vocal Remover (/tools/vocal-remover): splits a song into vocals (acapella) and
// instrumental (karaoke) with an AI model that runs inside the browser.
import { useEffect, useRef, useState } from "react";
import { ToolShell } from "../../components/tools/ToolShell";
import { Button } from "../../components/ui/Button";
import { ToolGuide, GuideJumpLinks } from "../../components/guide/ToolGuide";
import { vocalRemoverGuide } from "../../content/guides/vocalRemover";
import { Alert, DropZone, Panel, PrivacyNote, Progress, fileBase, solidBtn } from "../../components/studio/ui";
import { encodeWav } from "../../lib/hook/wav";
import { formatTime } from "../../lib/hook/analysis";
import { downloadBlob } from "../../lib/shareCard";
import { MODEL, SAMPLE_RATE } from "../../lib/vocal/model";

const MAX_MB = 80;
const MAX_SECONDS = 8 * 60;
type Stage = "idle" | "reading" | "ready" | "download" | "loading" | "separating" | "done" | "error";

function AC(opts?: AudioContextOptions): AudioContext {
  const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new C(opts);
}

function Track({ label, buf, name, color, playing, onPlay }: { label: string; buf: AudioBuffer; name: string; color: string; playing: boolean; onPlay: () => void }) {
  return (
    <li className="rounded-[var(--radius-md)] border border-line bg-surface-2 p-5" style={{ borderTopColor: color, borderTopWidth: 3 }}>
      <p className="eyebrow" style={{ color }}>
        {label}
      </p>
      <p className="mt-1 text-sm text-muted">{formatTime(buf.duration)} · WAV, 44.1 kHz stereo</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onPlay} aria-pressed={playing} className={solidBtn}>
          {playing ? "Stop" : "Play"}
          <span className="sr-only"> {label}</span>
        </button>
        <button
          type="button"
          onClick={() => downloadBlob(encodeWav(buf, 0, buf.duration), name)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium transition-colors hover:border-white/30 hover:bg-white/5"
        >
          Download<span className="sr-only"> {label} WAV</span>
        </button>
      </div>
    </li>
  );
}

export default function VocalRemover() {
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [mix, setMix] = useState<AudioBuffer | null>(null);
  const [p, setP] = useState(0);
  const [eta, setEta] = useState<number | null>(null);
  const [device, setDevice] = useState<"gpu" | "cpu" | null>(null);
  const [out, setOut] = useState<{ vocals: AudioBuffer; inst: AudioBuffer } | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const [cached, setCached] = useState(false);
  const worker = useRef<Worker | null>(null);
  const player = useRef<{ ctx: AudioContext; src: AudioBufferSourceNode | null } | null>(null);

  useEffect(() => {
    caches
      ?.open("dhunlabs-models")
      .then((c) => c.match(`${MODEL.url}?web=1`))
      .then((r) => setCached(!!r))
      .catch(() => undefined);
    return () => {
      worker.current?.terminate();
      player.current?.ctx.close().catch(() => undefined);
    };
  }, []);

  const stop = () => {
    const s = player.current?.src;
    if (s) {
      s.onended = null;
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    }
    if (player.current) player.current.src = null;
    setPlaying(null);
  };

  const play = async (key: string, buf: AudioBuffer) => {
    if (playing === key) return stop();
    stop();
    player.current ??= { ctx: AC(), src: null };
    await player.current.ctx.resume();
    const src = player.current.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(player.current.ctx.destination);
    src.start();
    src.onended = () => setPlaying(null);
    player.current.src = src;
    setPlaying(key);
  };

  const onFile = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    stop();
    setOut(null);
    setError("");
    if (!/\.(mp3|wav|m4a|aac|flac|ogg)$/i.test(f.name) && !f.type.startsWith("audio/")) {
      setStage("error");
      setError("Please choose an MP3, WAV or M4A file.");
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setStage("error");
      setError(`That file is ${(f.size / 1024 / 1024).toFixed(0)} MB. Please use a file under ${MAX_MB} MB.`);
      return;
    }
    setFile(f);
    setStage("reading");
    try {
      const ctx = AC({ sampleRate: SAMPLE_RATE });
      const buf = await ctx.decodeAudioData(await f.arrayBuffer());
      ctx.close().catch(() => undefined);
      if (buf.duration > MAX_SECONDS) {
        setStage("error");
        setError(`That song is ${formatTime(buf.duration)} long. Songs up to ${MAX_SECONDS / 60} minutes work best; please trim it first.`);
        return;
      }
      setMix(buf);
      setStage("ready");
    } catch {
      setStage("error");
      setError("Your browser couldn't read this file. Try exporting it as an MP3 or WAV.");
    }
  };

  const separate = () => {
    if (!mix) return;
    stop();
    worker.current?.terminate();
    const w = new Worker(new URL("../../lib/vocal/separate.worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    setStage(cached ? "loading" : "download");
    setP(0);
    setEta(null);
    w.onmessage = (e: MessageEvent) => {
      const m = e.data;
      if (m.type === "download") setP(m.p);
      else if (m.type === "stage") {
        setStage(m.stage);
        if (m.device) setDevice(m.device);
        setP(0);
      } else if (m.type === "progress") {
        setP(m.p);
        setEta(m.eta);
      } else if (m.type === "done") {
        const L = mix.getChannelData(0);
        const R = mix.numberOfChannels > 1 ? mix.getChannelData(1) : L;
        const vocals = new AudioBuffer({ length: mix.length, numberOfChannels: 2, sampleRate: SAMPLE_RATE });
        const inst = new AudioBuffer({ length: mix.length, numberOfChannels: 2, sampleRate: SAMPLE_RATE });
        const vl = m.left as Float32Array;
        const vr = m.right as Float32Array;
        vocals.copyToChannel(vl as Float32Array<ArrayBuffer>, 0);
        vocals.copyToChannel(vr as Float32Array<ArrayBuffer>, 1);
        const il = inst.getChannelData(0);
        const ir = inst.getChannelData(1);
        for (let i = 0; i < mix.length; i++) {
          il[i] = L[i] - vl[i];
          ir[i] = R[i] - vr[i];
        }
        setOut({ vocals, inst });
        setCached(true);
        setStage("done");
        w.terminate();
      } else if (m.type === "error") {
        setStage("error");
        setError(m.message);
        w.terminate();
      }
    };
    w.onerror = () => {
      setStage("error");
      setError("This browser couldn't run the separation. Try an up-to-date Chrome or Edge on a laptop.");
    };
    const left = mix.getChannelData(0).slice();
    const right = (mix.numberOfChannels > 1 ? mix.getChannelData(1) : mix.getChannelData(0)).slice();
    w.postMessage({ left, right }, [left.buffer, right.buffer]);
  };

  const cancel = () => {
    worker.current?.terminate();
    worker.current = null;
    setStage(mix ? "ready" : "idle");
  };

  const busy = stage === "reading" || stage === "download" || stage === "loading" || stage === "separating";
  const base = file ? fileBase(file.name) : "song";

  return (
    <ToolShell
      badge="FREE TOOL · VOCAL REMOVER"
      title={
        <>
          Vocal Remover: <span className="text-accent">Free AI Acapella &amp; Instrumental Maker</span>
        </>
      }
      kicker="Vocals out. Or vocals only."
      sub="Split any song into a clean acapella and a karaoke instrumental with a studio-grade AI model that runs in your browser. Free, no sign-up, no upload."
      guide={<ToolGuide g={vocalRemoverGuide} />}
      cta={
        <div className="md:flex md:items-center md:justify-between md:gap-10">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">Making a cover or a remix? Get it heard.</h2>
            <p className="mt-2 max-w-xl text-muted">Turn it into a reel in the Promo Studio, then let us put it in front of new listeners.</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 md:mt-0">
            <Button href="/tools/promo-studio" size="lg" arrow>
              Make a Reel
            </Button>
            <Button href="/services/meta-ads" variant="secondary" size="lg">
              Meta Ads Service
            </Button>
          </div>
        </div>
      }
    >
      <div className="mx-auto grid max-w-3xl gap-5">
        <PrivacyNote>
          <strong className="font-semibold">Your song never leaves your device.</strong> The AI model downloads to your browser and does all the work there, so it's safe
          for unreleased tracks.
        </PrivacyNote>

        <Panel step={1} title="Add your song">
          <DropZone
            id="vr-file"
            accept=".mp3,.wav,.m4a,audio/*"
            label={file && mix ? file.name : "Drop your song here, or tap to choose"}
            sub={mix ? `${formatTime(mix.duration)} · tap to change` : `MP3, WAV or M4A · up to ${MAX_MB} MB, ${MAX_SECONDS / 60} minutes`}
            onFiles={onFile}
            icon={
              <svg viewBox="0 0 24 24" className="h-9 w-9 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3" strokeLinecap="round" />
              </svg>
            }
          />
          {stage === "reading" && <Progress label="Reading your song…" pulse />}
          {stage === "error" && <Alert>{error}</Alert>}
        </Panel>

        <Panel step={2} title="Split it">
          {!cached && (
            <Alert tone="info">
              The first time, your browser downloads the AI model ({MODEL.label}, once; it's kept for next time). Use Wi-Fi. It's fastest in Chrome or Edge on a laptop,
              where a 3-minute song usually takes 1 to 4 minutes.
            </Alert>
          )}
          {busy && stage !== "reading" ? (
            <div className="grid gap-3">
              <Progress
                label={
                  stage === "download"
                    ? `Downloading the AI model (${MODEL.label}, first time only)…`
                    : stage === "loading"
                      ? "Starting the AI model…"
                      : `Separating vocals${device === "gpu" ? " (using your graphics card)" : ""}${eta !== null && eta > 3 ? ` · about ${eta > 90 ? `${Math.round(eta / 60)} min` : `${Math.round(eta)} s`} left` : ""}…`
                }
                value={stage === "loading" ? undefined : p}
                pulse={stage === "loading"}
              />
              <button type="button" onClick={cancel} className="inline-flex min-h-11 items-center justify-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-white/5">
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!mix || stage === "reading"}
              onClick={separate}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-base font-semibold text-[#04110a] transition-colors hover:bg-[#21cc5d] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {stage === "done" ? "Split again" : "Remove vocals"}
            </button>
          )}
          {!mix && <p className="text-sm text-muted">Add a song first.</p>}
        </Panel>

        {out && stage === "done" && (
          <section aria-labelledby="vr-results" className="card p-6 md:p-8">
            <h2 id="vr-results" className="font-heading text-2xl font-semibold tracking-tight">
              Your stems are ready
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              <Track label="Instrumental (no vocals)" buf={out.inst} name={`${base} - instrumental.wav`} color="#1db954" playing={playing === "inst"} onPlay={() => play("inst", out.inst)} />
              <Track label="Vocals only (acapella)" buf={out.vocals} name={`${base} - vocals.wav`} color="#4c8dff" playing={playing === "vocals"} onPlay={() => play("vocals", out.vocals)} />
            </ul>
            <p className="mt-5 rounded-xl border border-gold/30 bg-gold/[0.06] px-4 py-3 text-sm leading-relaxed text-ink/90">
              Only use songs you own or have permission to use. Covers and remixes of other people's songs need the right licences before you release them.
            </p>
          </section>
        )}
      </div>
      <GuideJumpLinks />
    </ToolShell>
  );
}

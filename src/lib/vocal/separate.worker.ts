// Vocal Remover: runs the HT-Demucs vocals model (MIT, by Meta AI; ONNX export by
// StemSplit) inside the browser with ONNX Runtime Web. Uses the graphics card (WebGPU)
// when the browser has it, otherwise the processor. The song never leaves the device.
import * as ort from "onnxruntime-web/webgpu";
import { MODEL, ORT_VERSION, SEGMENT } from "./model";
import { patchDoubles } from "./patchModel";

type Post = (msg: unknown, transfer?: Transferable[]) => void;
const post: Post = (msg, transfer = []) => (self as unknown as { postMessage: Post }).postMessage(msg, transfer);

ort.env.wasm.wasmPaths = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
ort.env.wasm.numThreads = (self as unknown as { crossOriginIsolated?: boolean }).crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;

let session: ort.InferenceSession | null = null;
let device: "gpu" | "cpu" = "cpu";

/** Cache key for the browser-ready (patched) model. */
const CACHE_KEY = `${MODEL.url}?web=1`;

/** Downloads the model once, makes it browser-ready and keeps it in the browser's cache for next time. */
async function modelBytes(): Promise<ArrayBuffer> {
  const cache = typeof caches !== "undefined" ? await caches.open("dhunlabs-models").catch(() => null) : null;
  const hit = await cache?.match(CACHE_KEY);
  if (hit) {
    post({ type: "stage", stage: "loading" });
    return hit.arrayBuffer();
  }
  const r = await fetch(MODEL.url);
  if (!r.ok || !r.body) throw new Error("download");
  const total = Number(r.headers.get("content-length")) || MODEL.bytes;
  const reader = r.body.getReader();
  const buf = new Uint8Array(total);
  let got = 0;
  const parts: Uint8Array[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (got + value.length <= buf.length) buf.set(value, got);
    else parts.push(value);
    got += value.length;
    post({ type: "download", p: Math.min(1, got / total) });
  }
  let bytes: Uint8Array = buf;
  if (got !== total) {
    // size header was missing or wrong: stitch what we got
    bytes = new Uint8Array(got);
    bytes.set(buf.subarray(0, Math.min(got, buf.length)));
    let o = Math.min(got, buf.length);
    for (const p of parts) {
      bytes.set(p, o);
      o += p.length;
    }
  }
  post({ type: "stage", stage: "loading" });
  const ready = patchDoubles(bytes);
  await cache?.put(CACHE_KEY, new Response(ready.slice().buffer, { headers: { "content-type": "application/octet-stream" } })).catch(() => undefined);
  return ready.buffer.byteLength === ready.length ? (ready.buffer as ArrayBuffer) : (ready.slice().buffer as ArrayBuffer);
}

async function getSession(): Promise<ort.InferenceSession> {
  if (session) return session;
  const bytes = await modelBytes();
  const hasGpu = typeof navigator !== "undefined" && "gpu" in navigator && !!(await (navigator as unknown as { gpu: { requestAdapter(): Promise<unknown> } }).gpu.requestAdapter().catch(() => null));
  if (hasGpu) {
    try {
      session = await ort.InferenceSession.create(bytes, { executionProviders: ["webgpu"], graphOptimizationLevel: "all" });
      device = "gpu";
      return session;
    } catch {
      /* fall back to the processor */
    }
  }
  session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
  device = "cpu";
  return session;
}

function transitionWindow(n: number): Float32Array {
  const w = new Float32Array(n).fill(1);
  const t = Math.floor(n / 4);
  for (let i = 0; i < t; i++) {
    const v = i / (t - 1);
    w[i] = v;
    w[n - 1 - i] = v;
  }
  return w;
}

self.onmessage = async (e: MessageEvent<{ left: Float32Array; right: Float32Array }>) => {
  const { left, right } = e.data;
  try {
    const sess = await getSession();
    post({ type: "stage", stage: "separating", device });
    const total = left.length;
    const N = SEGMENT;
    const stride = N - Math.floor(N / 4);
    const chunks = Math.max(1, Math.ceil(total / stride));
    const win = transitionWindow(N);
    const outL = new Float32Array(total);
    const outR = new Float32Array(total);
    const weight = new Float32Array(total);
    const input = new Float32Array(2 * N);
    const t0 = performance.now();
    for (let i = 0; i < chunks; i++) {
      const start = i * stride;
      const end = Math.min(start + N, total);
      const len = end - start;
      input.fill(0);
      input.set(left.subarray(start, end), 0);
      input.set(right.subarray(start, end), N);
      const res = await sess.run({ [sess.inputNames[0]]: new ort.Tensor("float32", input, [1, 2, N]) });
      const out = res[sess.outputNames[0]];
      const data = (await out.getData()) as Float32Array;
      // stems: [1, 4, 2, N]; vocals is source 3
      const base = 3 * 2 * N;
      for (let k = 0; k < len; k++) {
        const w = win[k];
        outL[start + k] += data[base + k] * w;
        outR[start + k] += data[base + N + k] * w;
        weight[start + k] += w;
      }
      out.dispose?.();
      const elapsed = (performance.now() - t0) / 1000;
      post({ type: "progress", p: (i + 1) / chunks, eta: (elapsed / (i + 1)) * (chunks - i - 1) });
    }
    for (let k = 0; k < total; k++) {
      const w = Math.max(weight[k], 1e-8);
      outL[k] /= w;
      outR[k] /= w;
    }
    post({ type: "done", left: outL, right: outR, device }, [outL.buffer, outR.buffer]);
  } catch (err) {
    console.error(err);
    const msg = err instanceof Error && err.message === "download" ? "The AI model didn't download. Check your connection and try again." : "This browser couldn't run the separation. Try an up-to-date Chrome or Edge on a laptop.";
    post({ type: "error", message: msg });
  }
};

export {};

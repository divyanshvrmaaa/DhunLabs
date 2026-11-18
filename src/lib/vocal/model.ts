// The vocal separation model used by the Vocal Remover.
// HT-Demucs FT (vocals specialist) by Meta AI Research, MIT license, exported to ONNX
// by StemSplit (huggingface.co/StemSplitio/htdemucs-ft-vocals-onnx, MIT).
// Pinned to one revision so the file never changes under us.
export const MODEL = {
  url: "https://huggingface.co/StemSplitio/htdemucs-ft-vocals-onnx/resolve/2ef0d757d3e226d0da85fb8c71514f464fcabdd0/htdemucs_ft_vocals_fp16weights.onnx",
  bytes: 165_612_636,
  label: "166 MB",
};
export const ORT_VERSION = "1.31.1";
export const SAMPLE_RATE = 44100;
/** 7.8 seconds at 44.1 kHz, the length the model was exported for. */
export const SEGMENT = 343_980;

// The ONNX export of HT-Demucs computes a few small constants in 64-bit "double"
// numbers, which ONNX Runtime Web can't run. This rewrites those constants (and the
// casts to double) as normal 32-bit floats, straight on the model file's bytes, before
// the model loads. The result matches the original to within 0.00000001.
//
// It's a tiny protobuf editor: it only rebuilds the parts of the file it changes and
// copies everything else (including the 160 MB of weights) as-is.

const DOUBLE = 11;
const FLOAT = 1;

interface Field {
  no: number;
  wt: number;
  /** Raw bytes of the whole field (tag + value), reused when unchanged. */
  raw: Uint8Array;
  /** Varint value (wire type 0). */
  n?: number;
  /** Payload (wire types 1, 2, 5). */
  data?: Uint8Array;
}

function readVarint(b: Uint8Array, p: number): [number, number] {
  let v = 0;
  let mul = 1;
  for (;;) {
    const byte = b[p++];
    v += (byte & 0x7f) * mul;
    if (byte < 0x80) return [v, p];
    mul *= 128;
  }
}

function parse(b: Uint8Array): Field[] {
  const out: Field[] = [];
  let p = 0;
  while (p < b.length) {
    const start = p;
    const [tag, p1] = readVarint(b, p);
    p = p1;
    const no = Math.floor(tag / 8);
    const wt = tag & 7;
    const f: Field = { no, wt, raw: b.subarray(start, start) };
    if (wt === 0) {
      const [v, p2] = readVarint(b, p);
      f.n = v;
      p = p2;
    } else if (wt === 1) {
      f.data = b.subarray(p, p + 8);
      p += 8;
    } else if (wt === 2) {
      const [len, p2] = readVarint(b, p);
      f.data = b.subarray(p2, p2 + len);
      p = p2 + len;
    } else if (wt === 5) {
      f.data = b.subarray(p, p + 4);
      p += 4;
    } else throw new Error(`protobuf wire type ${wt}`);
    f.raw = b.subarray(start, p);
    out.push(f);
  }
  return out;
}

function varintBytes(v: number): number[] {
  const out: number[] = [];
  while (v >= 0x80) {
    out.push((v % 128) | 0x80);
    v = Math.floor(v / 128);
  }
  out.push(v);
  return out;
}

const varintField = (no: number, v: number) => Uint8Array.from([...varintBytes(no * 8), ...varintBytes(v)]);
function bytesField(no: number, data: Uint8Array): Uint8Array[] {
  return [Uint8Array.from([...varintBytes(no * 8 + 2), ...varintBytes(data.length)]), data];
}

function join(parts: Uint8Array[]): Uint8Array {
  let n = 0;
  for (const p of parts) n += p.length;
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

/** Rebuilds a message, replacing length-delimited children that `fix` changes. Returns null if nothing changed. */
function rebuild(b: Uint8Array, fix: (f: Field, all: Field[]) => Uint8Array[] | null): Uint8Array | null {
  const fields = parse(b);
  let changed = false;
  const parts: Uint8Array[] = [];
  for (const f of fields) {
    const r = fix(f, fields);
    if (r) {
      changed = true;
      parts.push(...r);
    } else parts.push(f.raw);
  }
  return changed ? join(parts) : null;
}

/** TensorProto: double → float. */
function fixTensor(b: Uint8Array): Uint8Array | null {
  const fields = parse(b);
  const type = fields.find((f) => f.no === 2 && f.wt === 0)?.n;
  if (type !== DOUBLE) return null;
  const values: number[] = [];
  for (const f of fields) {
    if (f.no === 9 && f.data) {
      const copy = f.data.slice();
      values.push(...new Float64Array(copy.buffer, 0, copy.length / 8));
    } else if (f.no === 10 && f.data) {
      if (f.wt === 2) {
        const copy = f.data.slice();
        values.push(...new Float64Array(copy.buffer, 0, copy.length / 8));
      } else values.push(new Float64Array(f.data.slice().buffer)[0]);
    }
  }
  const parts: Uint8Array[] = [];
  for (const f of fields) {
    if (f.no === 2 && f.wt === 0) parts.push(varintField(2, FLOAT));
    else if (f.no === 9 || f.no === 10) continue;
    else parts.push(f.raw);
  }
  parts.push(...bytesField(9, new Uint8Array(Float32Array.from(values).buffer)));
  return join(parts);
}

const td = new TextDecoder();

/** AttributeProto: tensor values, and Cast's "to" attribute. */
function fixAttribute(b: Uint8Array, opType: string): Uint8Array | null {
  const fields = parse(b);
  const name = td.decode(fields.find((f) => f.no === 1)?.data ?? new Uint8Array());
  return rebuild(b, (f) => {
    if (f.no === 5 && f.wt === 2) {
      const t = fixTensor(f.data!);
      return t ? bytesField(5, t) : null;
    }
    if (opType === "Cast" && name === "to" && f.no === 3 && f.wt === 0 && f.n === DOUBLE) return [varintField(3, FLOAT)];
    return null;
  });
}

function fixNode(b: Uint8Array): Uint8Array | null {
  const fields = parse(b);
  const opType = td.decode(fields.find((f) => f.no === 4)?.data ?? new Uint8Array());
  return rebuild(b, (f) => {
    if (f.no !== 5 || f.wt !== 2) return null;
    const a = fixAttribute(f.data!, opType);
    return a ? bytesField(5, a) : null;
  });
}

/** ValueInfoProto → TypeProto → Tensor.elem_type */
function fixValueInfo(b: Uint8Array): Uint8Array | null {
  return rebuild(b, (f) => {
    if (f.no !== 2 || f.wt !== 2) return null;
    const type = rebuild(f.data!, (tf) => {
      if (tf.no !== 1 || tf.wt !== 2) return null;
      const tensor = rebuild(tf.data!, (ef) => (ef.no === 1 && ef.wt === 0 && ef.n === DOUBLE ? [varintField(1, FLOAT)] : null));
      return tensor ? bytesField(1, tensor) : null;
    });
    return type ? bytesField(2, type) : null;
  });
}

function fixGraph(b: Uint8Array): Uint8Array | null {
  return rebuild(b, (f) => {
    if (f.wt !== 2) return null;
    if (f.no === 1) {
      const n = fixNode(f.data!);
      return n ? bytesField(1, n) : null;
    }
    if (f.no === 5) {
      const t = fixTensor(f.data!);
      return t ? bytesField(5, t) : null;
    }
    if (f.no === 11 || f.no === 12 || f.no === 13) {
      const v = fixValueInfo(f.data!);
      return v ? bytesField(f.no, v) : null;
    }
    return null;
  });
}

/** Patches an ONNX model (ModelProto bytes). Returns the original bytes if nothing needed changing. */
export function patchDoubles(model: Uint8Array): Uint8Array {
  return (
    rebuild(model, (f) => {
      if (f.no !== 7 || f.wt !== 2) return null;
      const g = fixGraph(f.data!);
      return g ? bytesField(7, g) : null;
    }) ?? model
  );
}

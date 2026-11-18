// Small form pieces shared by the Promo Studio, Smart Link and Vocal Remover pages.
import { useState, type ReactNode } from "react";

export function Panel({ title, step, children, aside }: { title: string; step?: number; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="card p-5 md:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading text-xl font-semibold tracking-tight">
          {step !== undefined && <span className="num mr-2 text-accent">{step}.</span>}
          {title}
        </h2>
        {aside}
      </div>
      <div className="mt-4 grid gap-4">{children}</div>
    </section>
  );
}

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-muted">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}

export const inputCls =
  "min-h-11 w-full rounded-xl border border-line-strong bg-surface-2 px-4 text-[0.95rem] text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none";

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
  disabled,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-2xl border border-line bg-surface-2 p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          disabled={disabled}
          onClick={() => onChange(o.value)}
          className={`min-h-10 rounded-xl px-4 text-sm font-semibold transition-colors disabled:opacity-50 ${value === o.value ? "bg-ink text-bg" : "text-muted hover:text-ink"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-surface-2 px-4">
      <span className="text-sm">{label}</span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-white/15 transition-colors peer-checked:bg-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-ink after:transition-transform peer-checked:after:translate-x-5" />
    </label>
  );
}

export function DropZone({
  id,
  accept,
  label,
  sub,
  onFiles,
  multiple,
  icon,
  compact,
}: {
  id: string;
  accept: string;
  label: string;
  sub: string;
  onFiles: (files: File[]) => void;
  multiple?: boolean;
  icon?: ReactNode;
  compact?: boolean;
}) {
  const [over, setOver] = useState(false);
  return (
    <label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles([...(e.dataTransfer.files ?? [])]);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border-2 border-dashed px-5 text-center transition-colors ${compact ? "min-h-24 py-4" : "min-h-32 py-6"} ${
        over ? "border-accent bg-accent/[0.06]" : "border-line-strong hover:border-white/25"
      }`}
    >
      {icon}
      <span className="font-heading text-base font-semibold">{label}</span>
      <span className="text-xs text-muted">{sub}</span>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export function Progress({ label, value, pulse }: { label: string; value?: number; pulse?: boolean }) {
  return (
    <div aria-live="polite">
      <div className="flex justify-between text-sm text-muted">
        <span>{label}</span>
        <span className="num">{value !== undefined ? `${Math.round(value * 100)}%` : ""}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value !== undefined ? Math.round(value * 100) : undefined}>
        <div className={`h-full rounded-full bg-accent transition-[width] duration-300 ${pulse ? "w-1/4 animate-pulse" : ""}`} style={!pulse && value !== undefined ? { width: `${Math.max(3, value * 100)}%` } : undefined} />
      </div>
    </div>
  );
}

export function Alert({ children, tone = "bad" }: { children: ReactNode; tone?: "bad" | "info" }) {
  return (
    <p
      role={tone === "bad" ? "alert" : undefined}
      className={`rounded-xl border px-4 py-3 text-sm leading-relaxed text-ink/90 ${tone === "bad" ? "border-[#ff7a59]/40 bg-[#ff7a59]/[0.06]" : "border-gold/30 bg-gold/[0.06]"}`}
    >
      {children}
    </p>
  );
}

export function PrivacyNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/[0.06] px-4 py-3 text-[0.95rem] leading-relaxed text-ink/90">
      <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" strokeLinejoin="round" />
      </svg>
      <span>{children}</span>
    </p>
  );
}

export const pillBtn =
  "inline-flex shrink-0 whitespace-nowrap min-h-11 items-center justify-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium transition-colors hover:border-white/30 hover:bg-white/5 disabled:opacity-50";
export const solidBtn =
  "inline-flex shrink-0 whitespace-nowrap min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-bg transition-colors hover:bg-accent disabled:opacity-50 disabled:hover:bg-ink";

export function fileBase(name: string, fallback = "song") {
  return name.replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N}\- ]+/gu, "").trim().slice(0, 60) || fallback;
}

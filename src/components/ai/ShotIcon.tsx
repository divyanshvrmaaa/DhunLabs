// Little line drawings for the photo checklist (face front, profiles, smile, waist up, full body).
type Shot = "front" | "left" | "right" | "smile" | "half" | "full";

export function ShotIcon({ shot, className }: { shot: Shot; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      {shot === "front" && (
        <g {...common}>
          <ellipse cx="24" cy="20" rx="9" ry="11" />
          <path d="M20.5 18.5h.01M27.5 18.5h.01M22 25h4" />
          <path d="M9 44c1.5-7 7.5-11 15-11s13.5 4 15 11" />
        </g>
      )}
      {shot === "smile" && (
        <g {...common}>
          <ellipse cx="24" cy="20" rx="9" ry="11" />
          <path d="M20.5 18h.01M27.5 18h.01M20.5 23.5c2 2.2 5 2.2 7 0" />
          <path d="M9 44c1.5-7 7.5-11 15-11s13.5 4 15 11" />
        </g>
      )}
      {(shot === "left" || shot === "right") && (
        <g {...common} transform={shot === "right" ? "translate(48 0) scale(-1 1)" : undefined}>
          <path d="M28 9c-7 0-12 5-12 12 0 2 .4 3.6.6 4.4L14 29l3 1v3.5c0 1.5 1.2 2.5 2.7 2.5H23l1 4" />
          <path d="M28 9c5.5 0 9 4.5 9 10 0 6-3 10-6 12l1 9" />
          <path d="M19.5 18.5h.01" />
        </g>
      )}
      {shot === "half" && (
        <g {...common}>
          <circle cx="24" cy="11" r="6" />
          <path d="M13 44V27c0-6 5-9 11-9s11 3 11 9v17" />
          <path d="M18 30v14M30 30v14" />
        </g>
      )}
      {shot === "full" && (
        <g {...common}>
          <circle cx="24" cy="7" r="4" />
          <path d="M18 23v-6c0-2.5 2.5-4.5 6-4.5s6 2 6 4.5v6" />
          <path d="M20 23v21M28 23v21M24 30v14" />
          <path d="M18 17l-3 9M30 17l3 9" />
        </g>
      )}
    </svg>
  );
}

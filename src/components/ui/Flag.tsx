import { useId } from "react";

// Small country flags for Country/Region fields and the footer language picker.
// Drawn inline (30×20, rounded) so they look the same on every OS; emoji flags don't show on Windows.
const draw: Record<string, React.ReactNode> = {
  us: (
    <>
      <rect width="30" height="20" fill="#fff" />
      {[0, 2, 4, 6, 8, 10, 12].map((i) => (
        <rect key={i} y={(i * 20) / 13} width="30" height={20 / 13} fill="#b22234" />
      ))}
      <rect width="13" height={(7 * 20) / 13} fill="#3c3b6e" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => <circle key={`${r}${c}`} cx={1.6 + c * 2.5 + (r % 2) * 1.2} cy={1.4 + r * 2.6} r="0.45" fill="#fff" />),
      )}
    </>
  ),
  ca: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <rect width="7.5" height="20" fill="#d52b1e" />
      <rect x="22.5" width="7.5" height="20" fill="#d52b1e" />
      <path d="M15 4.2l1 2 1.3-.6-.5 3.4 1.6-1.6.4 1.1 1.9-.4-.7 2 .8.4-3.1 2.4.3 1h-2.6V17h-.8v-3.1h-2.6l.3-1-3.1-2.4.8-.4-.7-2 1.9.4.4-1.1 1.6 1.6-.5-3.4 1.3.6z" fill="#d52b1e" />
    </>
  ),
  gb: (
    <>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" strokeWidth="1.4" />
      <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6" />
      <path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="3.4" />
    </>
  ),
  nl: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.67" fill="#ae1c28" />
      <rect y="13.33" width="30" height="6.67" fill="#21468b" />
    </>
  ),
  de: (
    <>
      <rect width="30" height="6.67" fill="#000" />
      <rect y="6.67" width="30" height="6.67" fill="#dd0000" />
      <rect y="13.33" width="30" height="6.67" fill="#ffce00" />
    </>
  ),
  fr: (
    <>
      <rect width="10" height="20" fill="#002395" />
      <rect x="10" width="10" height="20" fill="#fff" />
      <rect x="20" width="10" height="20" fill="#ed2939" />
    </>
  ),
  es: (
    <>
      <rect width="30" height="20" fill="#aa151b" />
      <rect y="5" width="30" height="10" fill="#f1bf00" />
    </>
  ),
  am: (
    <>
      <rect width="30" height="6.67" fill="#d90012" />
      <rect y="6.67" width="30" height="6.67" fill="#0033a0" />
      <rect y="13.33" width="30" height="6.67" fill="#f2a800" />
    </>
  ),
};

const codes: Record<string, string> = {
  "united states": "us",
  usa: "us",
  canada: "ca",
  "united kingdom": "gb",
  uk: "gb",
  netherlands: "nl",
  germany: "de",
  deutschland: "de",
  france: "fr",
  spain: "es",
  españa: "es",
  armenia: "am",
};

export function flagCode(country: string) {
  return codes[country.trim().toLowerCase()];
}

export function Flag({ country, className = "" }: { country: string; className?: string }) {
  const id = useId();
  const code = flagCode(country);
  if (!code) return null;
  return (
    <svg viewBox="0 0 30 20" width="24" height="16" aria-hidden="true" className={`block shrink-0 ${className}`}>
      <clipPath id={id}>
        <rect width="30" height="20" rx="3.5" />
      </clipPath>
      <g clipPath={`url(#${id})`}>{draw[code]}</g>
      <rect x="0.4" y="0.4" width="29.2" height="19.2" rx="3.2" fill="none" stroke="rgb(47 39 34 / 0.14)" strokeWidth="0.8" />
    </svg>
  );
}

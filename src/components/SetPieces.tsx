// The things that sit on and around a 1991 TV set. Plain SVG, no images.

export function Antenna({ wobble }: { wobble: boolean }) {
  return (
    <svg className={`antenna ${wobble ? "wobble" : ""}`} viewBox="0 0 240 130" aria-hidden>
      <line x1="120" y1="122" x2="38" y2="8" stroke="#b9b4a8" strokeWidth="4" strokeLinecap="round" />
      <line x1="120" y1="122" x2="206" y2="14" stroke="#b9b4a8" strokeWidth="4" strokeLinecap="round" />
      <circle cx="38" cy="8" r="5" fill="#d8d3c6" />
      <circle cx="206" cy="14" r="5" fill="#d8d3c6" />
      <path d="M92 130 Q120 100 148 130 Z" fill="#2a2018" />
    </svg>
  );
}

export function Doily() {
  // Crochet doily: a ring of scallops with a lace pattern, hanging over the front edge.
  const scallops = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return <circle key={i} cx={(160 + Math.cos(a) * 128).toFixed(2)} cy={(40 + Math.sin(a) * 30).toFixed(2)} r="13" />;
  });
  const holes = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    return <circle key={i} cx={(160 + Math.cos(a) * 92).toFixed(2)} cy={(40 + Math.sin(a) * 21).toFixed(2)} r="5" />;
  });
  return (
    <svg className="doily" viewBox="0 0 320 90" aria-hidden>
      <g fill="#f4efe2" stroke="#d9d0bb" strokeWidth="1.2">{scallops}</g>
      <ellipse cx="160" cy="40" rx="128" ry="30" fill="#f4efe2" />
      <g fill="none" stroke="#d3c9b2" strokeWidth="2">{holes}</g>
      <ellipse cx="160" cy="40" rx="62" ry="14" fill="none" stroke="#d3c9b2" strokeWidth="2" strokeDasharray="4 5" />
    </svg>
  );
}

export function Vase() {
  return (
    <svg className="vase" viewBox="0 0 90 150" aria-hidden>
      <path d="M45 104 C40 70 30 46 22 26" stroke="#3f7d3a" strokeWidth="3" fill="none" />
      <path d="M45 104 C47 64 50 40 56 16" stroke="#3f7d3a" strokeWidth="3" fill="none" />
      <path d="M45 104 C52 76 62 58 74 40" stroke="#3f7d3a" strokeWidth="3" fill="none" />
      <g>
        <circle cx="22" cy="24" r="10" fill="#e0475b" />
        <circle cx="22" cy="24" r="4" fill="#f7d046" />
        <circle cx="56" cy="14" r="11" fill="#f28c28" />
        <circle cx="56" cy="14" r="4" fill="#f7d046" />
        <circle cx="74" cy="38" r="9" fill="#d94bb0" />
        <circle cx="74" cy="38" r="3.5" fill="#f7d046" />
      </g>
      <path d="M28 100 h34 l-4 46 h-26 z" fill="#2f6f8f" />
      <path d="M28 100 h34" stroke="#1d4a60" strokeWidth="4" />
      <path d="M34 112 q11 8 22 0" stroke="#f4efe2" strokeWidth="2" fill="none" />
    </svg>
  );
}

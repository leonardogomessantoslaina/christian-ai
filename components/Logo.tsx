// Logo Christian AI: livro aberto + cruz dourada + nós de circuito (SVG próprio).
export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Christian AI">
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#1d2a4a" />
      <path d="M32 18c-4-3.2-9-4.5-15-4.5v28c6 0 11 1.3 15 4.5 4-3.2 9-4.5 15-4.5v-28c-6 0-11 1.3-15 4.5z" fill="#f7f1de"/>
      <path d="M32 18v28" stroke="#c9b98a" strokeWidth="2"/>
      <path d="M32 22v14M26.5 27.5h11" stroke="#d4a017" strokeWidth="3.4" strokeLinecap="round"/>
      <g stroke="#7fd1c0" strokeWidth="1.6" fill="#7fd1c0">
        <path d="M14 50h10l4-5" fill="none"/><circle cx="14" cy="50" r="2.2"/><circle cx="28" cy="45" r="2.2"/>
        <path d="M50 50H40l-4-5" fill="none"/><circle cx="50" cy="50" r="2.2"/><circle cx="36" cy="45" r="2.2"/>
      </g>
    </svg>
  );
}

"use client";
import { useAppState } from "@/lib/store";
import { LOGO_VARIANTS } from "@/lib/themes";

// Logo Brasa & Verso IA: livro aberto + cruz dourada + nós de circuito (SVG próprio), 5 variantes.
export default function Logo({ size = 40 }: { size?: number }) {
  const { settings } = useAppState();
  const v = LOGO_VARIANTS.find(x => x.id === settings.logoVariant) ?? LOGO_VARIANTS[0];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Brasa & Verso IA">
      <rect x="2" y="2" width="60" height="60" rx="14" fill={v.bg} />
      <path d="M32 18c-4-3.2-9-4.5-15-4.5v28c6 0 11 1.3 15 4.5 4-3.2 9-4.5 15-4.5v-28c-6 0-11 1.3-15 4.5z" fill="#f7f1de"/>
      <path d="M32 18v28" stroke="#c9b98a" strokeWidth="2"/>
      <path d="M32 22v14M26.5 27.5h11" stroke={v.cross} strokeWidth="3.4" strokeLinecap="round"/>
      <g stroke={v.circuit} strokeWidth="1.6" fill={v.circuit}>
        <path d="M14 50h10l4-5" fill="none"/><circle cx="14" cy="50" r="2.2"/><circle cx="28" cy="45" r="2.2"/>
        <path d="M50 50H40l-4-5" fill="none"/><circle cx="50" cy="50" r="2.2"/><circle cx="36" cy="45" r="2.2"/>
      </g>
    </svg>
  );
}

"use client";
import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PREFERRED_TRANSLATION_KEY } from "@/lib/auth";
import { TRANSLATIONS } from "@/lib/bible";

// Sem ?traducao= na URL, aplica a tradução preferida salva do perfil.
export default function PreferredTranslation() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  useEffect(() => {
    if (params.get("traducao")) return;
    const preferred = localStorage.getItem(PREFERRED_TRANSLATION_KEY);
    if (preferred && TRANSLATIONS.some((t) => t.id === preferred)) {
      const next = new URLSearchParams(params.toString());
      next.set("traducao", preferred);
      router.replace(`${pathname}?${next.toString()}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

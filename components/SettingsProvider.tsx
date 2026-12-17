"use client";
import { useEffect } from "react";
import { useAppState } from "@/lib/store";
import { THEMES } from "@/lib/themes";

export default function SettingsProvider() {
  const { settings } = useAppState();
  useEffect(() => {
    const t = THEMES.find(x => x.id === settings.theme) ?? THEMES[0];
    const r = document.documentElement.style;
    r.setProperty("--bg", settings.customBg || t.bg);
    r.setProperty("--surface", t.surface);
    r.setProperty("--text", t.text);
    r.setProperty("--muted", t.muted);
    r.setProperty("--accent", settings.customAccent || t.accent);
    r.setProperty("--border", t.border);
    r.setProperty("--read-font", settings.font === "sans" ? "system-ui, sans-serif"
      : settings.font === "mono" ? "ui-monospace, monospace" : "Georgia, 'Times New Roman', serif");
    r.setProperty("--read-size", settings.fontSize + "px");
    r.setProperty("--read-lh", String(settings.lineHeight));
    document.documentElement.dataset.theme = t.dark ? "escuro" : "claro";
  }, [settings]);
  return null;
}

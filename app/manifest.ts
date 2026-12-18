import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Brasa & Verso IA", short_name: "Brasa & Verso IA",
    description: "Leitura bíblica, planos, medalhas, grupos de estudo e estudos com IA.",
    id: "/", start_url: "/", scope: "/", display: "standalone",
    background_color: "#f7f1de", theme_color: "#1d2a4a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ] };
}

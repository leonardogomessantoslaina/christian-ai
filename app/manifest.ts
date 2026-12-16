import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Christian AI", short_name: "Christian AI",
    description: "Leitura bíblica, planos, medalhas, grupos de estudo e estudos com IA.",
    start_url: "/", display: "standalone", background_color: "#f7f1de", theme_color: "#1d2a4a",
    icons: [{ src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }] };
}

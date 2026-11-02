import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mesbah Watches",
    short_name: "Mesbah",
    description: "Montres, accessoires et coffrets cadeaux au Maroc.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f7f7",
    theme_color: "#000000",
    lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}

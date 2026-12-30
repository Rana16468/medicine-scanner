import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RogeAchi",
    short_name: "RogeAchi",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f7f6",
    theme_color: "#0f766e",
    icons: [{ src: "/app-icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}

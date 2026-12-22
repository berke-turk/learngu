import type { MetadataRoute } from "next";

// Web uygulaması manifesti: telefonda "Ana ekrana ekle" ile uygulama gibi açılır.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Learngu — your language coach",
    short_name: "Learngu",
    description: "Your personal AI language tutor, running on your own computer",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f5f6f8",
    theme_color: "#4527d8",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Word cards", url: "/cards" },
      { name: "Conversation coach", url: "/speak" },
      { name: "Daily lesson", url: "/lesson" },
    ],
  };
}

export default function manifest() {
  return {
    name: "Observatoire de veille stratégique · ARPCE",
    short_name: "Veille ARPCE",
    description: "Veille réglementaire, technologique et économique du secteur des communications électroniques au Congo.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f5f3",
    theme_color: "#8e2f27",
    lang: "fr",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

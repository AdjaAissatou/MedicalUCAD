import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "UCAD Medical — Santé étudiante",
    short_name: "UCAD Medical",
    description:
      "Votre espace santé à l'UCAD : rendez-vous, dossier médical, suivi, ordonnances et notifications.",
    start_url: "/espace-etudiant",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#123b35",
    theme_color: "#087f72",
    lang: "fr",
    dir: "ltr",
    categories: ["health", "medical", "education"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Prendre un rendez-vous",
        short_name: "Rendez-vous",
        url: "/espace-etudiant/rendez-vous/nouveau",
      },
      {
        name: "Mon dossier",
        short_name: "Dossier",
        url: "/espace-etudiant/dossier",
      },
      {
        name: "Mon suivi",
        short_name: "Suivi",
        url: "/espace-etudiant/consultations",
      },
    ],
  };
}

import { createFileRoute } from "@tanstack/react-router";
import Atelier from "@/atelier/Atelier";

const title = "AXEM IMPACT-360 — Parcourez mon travail";
const description = "Un atelier interactif d'espace, de mouvement et d'expériences numériques : un portfolio architectural à parcourir en 3D.";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Atelier,
});

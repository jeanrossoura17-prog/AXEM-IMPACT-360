import { createFileRoute } from "@tanstack/react-router";
import Atelier from "@/atelier/Atelier";

const title = "AXEM IMPACT-360 — Walk through my work";
const description = "An interactive atelier of space, motion & digital experiences: a walkable architectural portfolio in 3D.";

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

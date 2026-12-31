export const BRAND = "AXEM";
export const BRAND_FULL = "AXEM IMPACT-360";

export const CHAPTERS = ["Arrival", "Atrium", "Stair", "Aura", "Azura", "Noir", "Axem", "Studio", "Terrace"] as const;

export type ProjectId = "aura" | "azura" | "noir" | "axem";

export type Project = {
  id: ProjectId;
  title: string;
  tagline: string;
  desc: string;
  tags: string[];
  year: string;
  role: string;
  stack: string;
  notes: { h: string; p: string }[];
};

export const PROJECTS: Record<ProjectId, Project> = {
  aura: {
    id: "aura",
    title: "AURA",
    tagline: "A house you can step inside",
    desc: "Scroll through a cinematic architectural story, then enter and explore the interior.",
    tags: ["Scroll narrative", "Walkable interior", "Architecture"],
    year: "2026",
    role: "Concept, 3D direction, build",
    stack: "Three.js · React-Three-Fiber · Post-processing",
    notes: [
      { h: "The brief", p: "Present a cliff-top residence before a single stone is laid — not as a gallery of renders, but as a place a visitor can walk into." },
      { h: "The idea", p: "The house assembles itself as you scroll: strata of limestone, then the tower, then the cantilevered decks. When the last slab lands, the model becomes a door and the visitor steps inside." },
      { h: "The craft", p: "Basalt, bronze and limestone were mapped from physical samples. Lighting follows one rule: a single warm key, everything else falls into shadow." },
      { h: "Field note", p: "People stay when they are allowed to move. Average time in the walkable interior was four times longer than on the flat case page it replaced." },
    ],
  },
  azura: {
    id: "azura",
    title: "AZURA",
    tagline: "The ocean, reimagined",
    desc: "A luxury yacht exploration concept with environmental storytelling.",
    tags: ["Yacht exploration", "Environmental storytelling", "Luxury"],
    year: "2026",
    role: "Art direction, real-time water, build",
    stack: "Three.js · Custom GLSL · React",
    notes: [
      { h: "The brief", p: "Let a buyer feel forty-six metres of yacht at night, under a single moon, before visiting a shipyard." },
      { h: "The idea", p: "The vessel is drawn first as a line of light on the water, then filled with hull and deck, then lit from within — the way a naval architect thinks." },
      { h: "The craft", p: "The sea is one shader: layered swell, a moon path and a horizon haze. Below the surface the same world turns teal and slow." },
      { h: "Field note", p: "The waterline cut — holding your breath as the camera goes under — is the moment visitors remember and describe to others." },
    ],
  },
  noir: {
    id: "noir",
    title: "NOIR",
    tagline: "A scent in motion",
    desc: "An atmospheric fragrance experience using cinematic interactions.",
    tags: ["Fragrance", "Cinematic interaction", "Atmosphere"],
    year: "2025",
    role: "Concept, product visualisation, motion",
    stack: "Three.js · Physical materials · Bloom",
    notes: [
      { h: "The brief", p: "Translate a fragrance — smoke, amber, resin — into something a screen can carry." },
      { h: "The idea", p: "A bottle under an eclipse. Light never touches the product directly; it only arrives as rim, ember and reflection." },
      { h: "The craft", p: "Glass is a physical material with a clear coat, lit by an ember under the base. The corona is drawn procedurally so it can breathe with the scroll." },
      { h: "Field note", p: "Darkness is a material. Removing two of the three lights made the product look twice as expensive." },
    ],
  },
  axem: {
    id: "axem",
    title: "AXEM",
    tagline: "Design beyond the expected",
    desc: "An editorial digital experience exploring space, identity, and motion.",
    tags: ["Editorial", "Identity", "Space & motion"],
    year: "2026",
    role: "Identity, spatial typography, build",
    stack: "React · Three.js · Editorial system",
    notes: [
      { h: "The brief", p: "Give the atelier its own identity — one that behaves like architecture rather than a logo on a page." },
      { h: "The idea", p: "Four letters at the scale of a building. You do not read the name, you walk through it; the wordmark only resolves once you are past it." },
      { h: "The craft", p: "Each letter is a set of black beams with a single hairline of light. The gallery is deliberately bright so the letters stay silhouettes." },
      { h: "Field note", p: "Identity is remembered through the body. Visitors recall the X they walked under long after they forget the typeface." },
    ],
  },
};

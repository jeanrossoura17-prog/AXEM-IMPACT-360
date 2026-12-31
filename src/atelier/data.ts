export const BRAND = "AXEM";
export const BRAND_FULL = "AXEM IMPACT-360";

export const CHAPTERS = ["Arrivée", "Atrium", "Escalier", "Aura", "Azura", "Noir", "Axem", "Studio", "Terrasse"] as const;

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
    tagline: "Une maison où l'on peut entrer",
    desc: "Faites défiler un récit architectural cinématographique, puis entrez et explorez l'intérieur.",
    tags: ["Récit au défilement", "Intérieur à parcourir", "Architecture"],
    year: "2026",
    role: "Concept, direction 3D, réalisation",
    stack: "Three.js · React-Three-Fiber · Post-traitement",
    notes: [
      { h: "La demande", p: "Présenter une résidence à flanc de falaise avant que la première pierre ne soit posée — non pas comme une galerie d'images, mais comme un lieu où le visiteur peut entrer." },
      { h: "L'idée", p: "La maison s'assemble au fil du défilement : les strates de calcaire, puis la tour, puis les terrasses en porte-à-faux. Quand la dernière dalle se pose, la maquette devient une porte et le visiteur entre." },
      { h: "Le savoir-faire", p: "Basalte, bronze et calcaire ont été reproduits d'après des échantillons réels. L'éclairage suit une seule règle : une source chaude, tout le reste tombe dans l'ombre." },
      { h: "Note de terrain", p: "Les gens restent quand on les laisse se déplacer. Le temps moyen passé dans l'intérieur à parcourir a été quatre fois plus long que sur la page classique qu'il remplaçait." },
    ],
  },
  azura: {
    id: "azura",
    title: "AZURA",
    tagline: "L'océan, réinventé",
    desc: "Un concept d'exploration de yacht de luxe porté par un récit d'environnement.",
    tags: ["Exploration de yacht", "Récit d'environnement", "Luxe"],
    year: "2026",
    role: "Direction artistique, eau en temps réel, réalisation",
    stack: "Three.js · GLSL sur mesure · React",
    notes: [
      { h: "La demande", p: "Faire ressentir à un acheteur quarante-six mètres de yacht, la nuit, sous une seule lune, avant toute visite de chantier naval." },
      { h: "L'idée", p: "Le navire est d'abord tracé comme une ligne de lumière sur l'eau, puis rempli par la coque et le pont, puis éclairé de l'intérieur — comme pense un architecte naval." },
      { h: "Le savoir-faire", p: "La mer tient en un seul shader : houle en couches, reflet de lune et brume d'horizon. Sous la surface, le même monde devient turquoise et lent." },
      { h: "Note de terrain", p: "Le passage sous la ligne de flottaison — retenir son souffle quand la caméra plonge — est le moment dont les visiteurs se souviennent et qu'ils racontent." },
    ],
  },
  noir: {
    id: "noir",
    title: "NOIR",
    tagline: "Un parfum en mouvement",
    desc: "Une expérience olfactive d'atmosphère, faite d'interactions cinématographiques.",
    tags: ["Parfum", "Interaction cinématographique", "Atmosphère"],
    year: "2025",
    role: "Concept, visualisation produit, animation",
    stack: "Three.js · Matériaux physiques · Bloom",
    notes: [
      { h: "La demande", p: "Traduire un parfum — fumée, ambre, résine — en quelque chose qu'un écran peut porter." },
      { h: "L'idée", p: "Un flacon sous une éclipse. La lumière ne touche jamais directement le produit ; elle n'arrive qu'en contour, en braise et en reflet." },
      { h: "Le savoir-faire", p: "Le verre est un matériau physique verni, éclairé par une braise sous la base. La couronne est dessinée de façon procédurale pour respirer avec le défilement." },
      { h: "Note de terrain", p: "L'obscurité est un matériau. Retirer deux des trois lumières a donné au produit l'air de coûter deux fois plus cher." },
    ],
  },
  axem: {
    id: "axem",
    title: "AXEM",
    tagline: "Le design au-delà de l'attendu",
    desc: "Une expérience numérique éditoriale qui explore l'espace, l'identité et le mouvement.",
    tags: ["Éditorial", "Identité", "Espace & mouvement"],
    year: "2026",
    role: "Identité, typographie spatiale, réalisation",
    stack: "React · Three.js · Système éditorial",
    notes: [
      { h: "La demande", p: "Donner à l'atelier sa propre identité — une identité qui se comporte comme une architecture plutôt que comme un logo sur une page." },
      { h: "L'idée", p: "Quatre lettres à l'échelle d'un bâtiment. On ne lit pas le nom, on le traverse ; le mot ne se révèle qu'une fois dépassé." },
      { h: "Le savoir-faire", p: "Chaque lettre est un ensemble de poutres noires avec un seul filet de lumière. La galerie est volontairement claire pour que les lettres restent des silhouettes." },
      { h: "Note de terrain", p: "L'identité se mémorise par le corps. Les visiteurs se souviennent du X sous lequel ils sont passés bien après avoir oublié la typographie." },
    ],
  },
};

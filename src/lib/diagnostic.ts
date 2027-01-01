export const PACKS = [
  { id: "essential", name: "AXEM ESSENTIAL", goal: "Continuité", includes: "Surveillance, support, corrections et revue périodique" },
  { id: "performance", name: "AXEM PERFORMANCE", goal: "Optimisation", includes: "Essential + suivi de l'adoption, indicateurs et améliorations" },
  { id: "strategic", name: "AXEM STRATEGIC", goal: "Partenariat stratégique", includes: "Performance + gouvernance, feuille de route et comité de pilotage" },
] as const;

export type PackId = (typeof PACKS)[number]["id"];

export type Answers = {
  postes: "1-10" | "11-50" | "51+";
  objectif: "continuite" | "optimisation" | "partenariat";
  indicateurs: boolean;
  gouvernance: boolean;
  support: "aucun" | "interne" | "prestataire";
};

/** Pack recommandé : la gouvernance mène à Strategic, le suivi d'indicateurs à Performance, sinon Essential. */
export function recommendPack(a: Answers): PackId {
  if (a.gouvernance || a.objectif === "partenariat") return "strategic";
  if (a.indicateurs || a.objectif === "optimisation") return "performance";
  return "essential";
}

export const AXEM_EMAIL = "contact@axem-impact360.com";

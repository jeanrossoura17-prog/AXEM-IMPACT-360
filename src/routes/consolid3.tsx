import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";
import { PACKS } from "@/lib/diagnostic";

export const Route = createFileRoute("/consolid3")({
  head: () => ({
    meta: [
      { title: "Consolid3 — les 3 packs AXEM IMPACT-360" },
      { name: "description", content: "AXEM Essential, Performance et Strategic : continuité, optimisation et partenariat stratégique." },
    ],
  }),
  component: Consolid3,
});

function Consolid3() {
  return (
    <SiteShell eyebrow="Consolid3" title="Trois packs pour consolider votre projet" lead="Chaque pack reprend le précédent et va plus loin : de la continuité au partenariat stratégique.">
      <div className="packs">
        {PACKS.map((p, i) => (
          <article key={p.id} className="card pack">
            <span className="pack__n">0{i + 1}</span>
            <h2>{p.name}</h2>
            <p className="pack__goal">{p.goal}</p>
            <p>{p.includes}</p>
          </article>
        ))}
      </div>
      <Link to="/diagnostic" className="btn">
        Trouver mon pack avec le diagnostic →
      </Link>
    </SiteShell>
  );
}

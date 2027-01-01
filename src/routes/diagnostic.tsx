import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { SiteShell } from "@/components/SiteShell";
import { AXEM_EMAIL, PACKS, recommendPack, type Answers } from "@/lib/diagnostic";

export const Route = createFileRoute("/diagnostic")({
  head: () => ({
    meta: [
      { title: "Diagnostic — AXEM IMPACT-360" },
      { name: "description", content: "Analyse automatique de vos besoins, synthèse en PDF et prise de rendez-vous avec AXEM IMPACT-360." },
    ],
  }),
  component: Diagnostic,
});

const LABELS = {
  postes: { "1-10": "1 à 10 postes", "11-50": "11 à 50 postes", "51+": "Plus de 50 postes" },
  objectif: { continuite: "Assurer la continuité", optimisation: "Optimiser l'existant", partenariat: "Construire un partenariat stratégique" },
  support: { aucun: "Aucun support aujourd'hui", interne: "Une équipe interne", prestataire: "Un prestataire externe" },
} as const;

function Diagnostic() {
  const [a, setA] = useState<Answers>({ postes: "1-10", objectif: "continuite", indicateurs: false, gouvernance: false, support: "aucun" });
  const [c, setC] = useState({ nom: "", entreprise: "", email: "", tel: "", date: "", creneau: "Matin", besoin: "" });
  const [done, setDone] = useState(false);
  const pack = PACKS.find((p) => p.id === recommendPack(a))!;
  const setc = (k: keyof typeof c) => (e: { target: { value: string } }) => setC({ ...c, [k]: e.target.value });

  const lines = () => [
    `Client : ${c.nom} — ${c.entreprise}`,
    `E-mail : ${c.email}   Téléphone : ${c.tel || "—"}`,
    "",
    `Taille du parc : ${LABELS.postes[a.postes]}`,
    `Objectif principal : ${LABELS.objectif[a.objectif]}`,
    `Support actuel : ${LABELS.support[a.support]}`,
    `Suivi de l'adoption et indicateurs : ${a.indicateurs ? "oui" : "non"}`,
    `Gouvernance et comité de pilotage : ${a.gouvernance ? "oui" : "non"}`,
    `Besoin exprimé : ${c.besoin || "—"}`,
    "",
    `Pack recommandé : ${pack.name} (${pack.goal})`,
    pack.includes,
    "",
    `Rendez-vous souhaité : ${c.date || "à convenir"} — ${c.creneau}`,
  ];

  const pdf = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    doc.setFontSize(18);
    doc.text("AXEM IMPACT-360", 20, 24);
    doc.setFontSize(12);
    doc.text("Synthèse de diagnostic", 20, 33);
    doc.setFontSize(10);
    doc.text(new Date().toLocaleDateString("fr-FR"), 20, 40);
    doc.setFontSize(11);
    let y = 54;
    for (const l of lines()) {
      for (const part of doc.splitTextToSize(l || " ", 170) as string[]) {
        doc.text(part, 20, y);
        y += 7;
      }
    }
    doc.save(`diagnostic-axem-${(c.entreprise || "client").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.pdf`);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setDone(true);
  };
  const mail = `mailto:${AXEM_EMAIL}?subject=${encodeURIComponent(`Diagnostic — ${c.entreprise}`)}&body=${encodeURIComponent(lines().join("\n"))}`;

  const radio = <K extends "postes" | "objectif" | "support">(k: K) => (
    <div className="choices">
      {(Object.entries(LABELS[k]) as [Answers[K], string][]).map(([v, label]) => (
        <label key={v} className={a[k] === v ? "is-on" : ""}>
          <input type="radio" name={k} checked={a[k] === v} onChange={() => setA({ ...a, [k]: v })} />
          {label}
        </label>
      ))}
    </div>
  );
  const yesNo = (k: "indicateurs" | "gouvernance") => (
    <div className="choices">
      {[true, false].map((v) => (
        <label key={String(v)} className={a[k] === v ? "is-on" : ""}>
          <input type="radio" name={k} checked={a[k] === v} onChange={() => setA({ ...a, [k]: v })} />
          {v ? "Oui" : "Non"}
        </label>
      ))}
    </div>
  );

  return (
    <SiteShell eyebrow="Diagnostic" title="Analysons vos besoins" lead="Répondez à cinq questions : vous recevez une synthèse en PDF et vous choisissez un créneau de rendez-vous.">
      <form className="card form" onSubmit={submit}>
        <fieldset className="form__wide">
          <legend>1. Combien de postes compte votre parc ?</legend>
          {radio("postes")}
        </fieldset>
        <fieldset className="form__wide">
          <legend>2. Quel est votre objectif principal ?</legend>
          {radio("objectif")}
        </fieldset>
        <fieldset className="form__wide">
          <legend>3. Qui assure votre support aujourd'hui ?</legend>
          {radio("support")}
        </fieldset>
        <fieldset>
          <legend>4. Souhaitez-vous suivre l'adoption et des indicateurs ?</legend>
          {yesNo("indicateurs")}
        </fieldset>
        <fieldset>
          <legend>5. Souhaitez-vous une gouvernance et un comité de pilotage ?</legend>
          {yesNo("gouvernance")}
        </fieldset>
        <label className="form__wide">
          Votre besoin en quelques mots
          <textarea rows={3} maxLength={1000} value={c.besoin} onChange={setc("besoin")} />
        </label>
        <label>
          Nom
          <input required maxLength={100} value={c.nom} onChange={setc("nom")} />
        </label>
        <label>
          Entreprise
          <input required maxLength={100} value={c.entreprise} onChange={setc("entreprise")} />
        </label>
        <label>
          E-mail
          <input required type="email" maxLength={255} value={c.email} onChange={setc("email")} />
        </label>
        <label>
          Téléphone
          <input type="tel" maxLength={30} value={c.tel} onChange={setc("tel")} />
        </label>
        <label>
          Date de rendez-vous souhaitée
          <input required type="date" value={c.date} onChange={setc("date")} />
        </label>
        <label>
          Créneau
          <select value={c.creneau} onChange={setc("creneau")}>
            <option>Matin</option>
            <option>Après-midi</option>
          </select>
        </label>
        <button className="btn" type="submit">
          Voir mon analyse →
        </button>
      </form>

      {done && (
        <section className="card result" aria-live="polite">
          <p className="eyebrow">Votre analyse</p>
          <h2>{pack.name}</h2>
          <p className="pack__goal">{pack.goal}</p>
          <p>{pack.includes}</p>
          <p>
            Rendez-vous souhaité : {c.date} — {c.creneau}
          </p>
          <div className="result__actions">
            <button className="btn" onClick={pdf}>
              Télécharger la synthèse PDF
            </button>
            <a className="btn btn--ghost" href={mail}>
              Envoyer à AXEM
            </a>
          </div>
        </section>
      )}
    </SiteShell>
  );
}

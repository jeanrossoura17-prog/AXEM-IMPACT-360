import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { SiteShell } from "@/components/SiteShell";
import { AXEM_EMAIL } from "@/lib/diagnostic";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support technique — AXEM IMPACT-360" },
      { name: "description", content: "Ouvrez une demande d'assistance auprès de l'équipe AXEM IMPACT-360." },
    ],
  }),
  component: Support,
});

function Support() {
  const [f, setF] = useState({ nom: "", email: "", sujet: "", priorite: "Normale", message: "" });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const send = (e: FormEvent) => {
    e.preventDefault();
    const body = `Nom : ${f.nom}\nE-mail : ${f.email}\nPriorité : ${f.priorite}\n\n${f.message}`;
    window.location.href = `mailto:${AXEM_EMAIL}?subject=${encodeURIComponent(`[Support] ${f.sujet}`)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <SiteShell eyebrow="Support technique" title="Un problème ? Nous sommes là." lead="Décrivez votre demande : elle part vers l'équipe AXEM depuis votre messagerie.">
      <form className="card form" onSubmit={send}>
        <label>
          Nom
          <input required maxLength={100} value={f.nom} onChange={set("nom")} />
        </label>
        <label>
          E-mail
          <input required type="email" maxLength={255} value={f.email} onChange={set("email")} />
        </label>
        <label>
          Sujet
          <input required maxLength={150} value={f.sujet} onChange={set("sujet")} />
        </label>
        <label>
          Priorité
          <select value={f.priorite} onChange={set("priorite")}>
            <option>Basse</option>
            <option>Normale</option>
            <option>Urgente</option>
          </select>
        </label>
        <label className="form__wide">
          Description
          <textarea required rows={5} maxLength={2000} value={f.message} onChange={set("message")} />
        </label>
        <button className="btn" type="submit">
          Envoyer la demande →
        </button>
      </form>
      <p className="site__lead">
        Déjà client ? Suivez vos demandes dans le <Link to="/portail">portail client</Link>.
      </p>
    </SiteShell>
  );
}

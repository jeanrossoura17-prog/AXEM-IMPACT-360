import { createFileRoute } from "@tanstack/react-router";
import { Building2, FileText, KeyRound, Laptop, MonitorUp, ShoppingBag, Star, Ticket, Users } from "lucide-react";
import { useState } from "react";
import { SiteShell } from "@/components/SiteShell";

export const Route = createFileRoute("/portail")({
  head: () => ({
    meta: [
      { title: "Votre espace client — AXEM IMPACT-360" },
      { name: "description", content: "Gérez vos services, tickets et appareils en un seul endroit." },
    ],
  }),
  component: Portail,
});

const TILES = [
  { icon: Ticket, title: "Mes tickets", sub: "Ouvrir et suivre vos tickets" },
  { icon: Laptop, title: "Mon parc", sub: "Vos postes et leur protection" },
  { icon: KeyRound, title: "Mes licences", sub: "Vos licences et abonnements" },
  { icon: Users, title: "Mes collaborateurs", sub: "Invitations et droits d'accès" },
  { icon: Building2, title: "Mon entreprise", sub: "Les données de votre entreprise" },
  { icon: FileText, title: "Mes factures", sub: "Retrouver toutes vos factures" },
  { icon: MonitorUp, title: "Prise en main à distance", sub: "Un technicien sur votre poste" },
  { icon: ShoppingBag, title: "La boutique", sub: "Commander du matériel" },
  { icon: Star, title: "Laisser un avis", sub: "Noter nos services sur Google" },
];

function Portail() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <SiteShell
      eyebrow="Portail client"
      title={
        <>
          Votre espace <span className="accent">client</span>
        </>
      }
      lead="Gérez vos services, tickets et appareils en un seul endroit."
    >
      <button className="btn portal__login" onClick={() => setPicked("Connexion")}>
        Connexion
      </button>
      {picked && (
        <p className="notice" role="status">
          {picked === "Connexion" ? "La connexion" : `« ${picked} »`} sera disponible dès l'ouverture des comptes clients.
        </p>
      )}
      <div className="tiles">
        {TILES.map((t) => (
          <button key={t.title} className="card tile" onClick={() => setPicked(t.title)}>
            <t.icon size={20} strokeWidth={1.4} aria-hidden="true" />
            <strong>{t.title}</strong>
            <span>{t.sub}</span>
          </button>
        ))}
      </div>
    </SiteShell>
  );
}

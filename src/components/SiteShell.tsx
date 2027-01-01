import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/cinzel/400.css";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BRAND_FULL } from "@/atelier/data";

export const SITE_LINKS = [
  { to: "/diagnostic", label: "Diagnostic" },
  { to: "/consolid3", label: "Consolid3" },
  { to: "/support", label: "Support technique" },
  { to: "/portail", label: "Portail client" },
] as const;

export function SiteShell({ eyebrow, title, lead, children }: { eyebrow: string; title: ReactNode; lead?: string; children: ReactNode }) {
  return (
    <div className="site">
      <header className="site__top">
        <Link to="/" className="site__brand">
          {BRAND_FULL}
        </Link>
        <nav className="site__nav" aria-label="Menu">
          {SITE_LINKS.map((l) => (
            <Link key={l.to} to={l.to} activeProps={{ className: "is-active" }}>
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="site__main">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="site__title">{title}</h1>
        {lead && <p className="site__lead">{lead}</p>}
        {children}
      </main>
    </div>
  );
}

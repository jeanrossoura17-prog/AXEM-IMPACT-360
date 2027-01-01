import "@fontsource/inter/200.css";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/cinzel/400.css";
import { Link } from "@tanstack/react-router";
import { SITE_LINKS } from "@/components/SiteShell";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BRAND, BRAND_FULL, CHAPTERS, PROJECTS, type ProjectId } from "./data";
import { CHAPTER_COUNT, readScroll, scrollToChapter, store } from "./store";

const World = lazy(() => import("./scene/World"));

const BEATS: Record<string, [number, number]> = {
  hero: [-1, 0.32],
  atrium: [0.95, 1.6],
  stair: [1.95, 2.9],
  aura: [3.3, 3.76],
  door: [3.92, 4.08],
  azura: [4.12, 4.5],
  breath: [4.93, 5.07],
  noir: [5.5, 5.82],
  seam: [5.93, 6.07],
  letters: [6.22, 6.6],
  axem: [6.72, 6.94],
  studio: [7.25, 7.78],
  contact: [8.5, 9.5],
};
const FADE = 0.07;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Mark = () => (
  <svg className="mark" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M6 34 20 6l14 28M12 24h16" />
  </svg>
);

function Beat({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <section className={`beat ${className}`} data-beat={id}>
      {children}
    </section>
  );
}

function Glass({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={`glass glass--card ${className}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      {children}
    </div>
  );
}

function ProjectBeat({ id, right, onOpen }: { id: ProjectId; right?: boolean; onOpen: (id: ProjectId) => void }) {
  const p = PROJECTS[id];
  return (
    <Beat id={id} className={`beat--project ${right ? "beat--right" : ""}`}>
      <h2 className="project__title">{p.title}</h2>
      <p className="project__tag">{p.tagline}</p>
      <p className="project__desc">{p.desc}</p>
      <ul className="chips">
        {p.tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="project__cta">
        <button className="btn" onClick={() => onOpen(id)}>
          Voir le projet <Arrow />
        </button>
        <button className="btn btn--ghost" onClick={() => onOpen(id)}>
          Étude de cas
        </button>
      </div>
    </Beat>
  );
}

function Fallback() {
  return (
    <main className="doc">
      <p className="wordmark">{BRAND}</p>
      <h1>Parcourez mon travail</h1>
      <p className="doc__lead">Un atelier interactif d'espace, de mouvement et d'expériences numériques. Votre navigateur ne peut pas afficher la promenade en 3D : voici l'atelier sur papier.</p>
      {Object.values(PROJECTS).map((p) => (
        <article key={p.id}>
          <h2>{p.title}</h2>
          <p className="project__tag">{p.tagline}</p>
          <p>{p.desc}</p>
          {p.notes.map((n) => (
            <p key={n.h}>
              <span className="doc__h">{n.h}</span> {n.p}
            </p>
          ))}
        </article>
      ))}
    </main>
  );
}

export default function Atelier() {
  const [webgl] = useState(hasWebGL);
  const [assets, setAssets] = useState(0);
  const [ready, setReady] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [panel, setPanel] = useState<ProjectId | "index" | null>(null);
  const [ribbons, setRibbons] = useState(true);
  const overlay = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!webgl) return;
    const bump = () => setAssets((a) => a + 1);
    for (const f of ["200 1em Inter", "400 1em Inter", "400 1em Cinzel"]) document.fonts.load(f).then(bump, bump);
    readScroll();
    store.c = store.target;
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    let raf = 0;
    let last = -1;
    const beats = Array.from(overlay.current?.querySelectorAll<HTMLElement>("[data-beat]") ?? []);
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const c = store.c;
      for (const el of beats) {
        const [a, b] = BEATS[el.dataset["beat"] ?? ""] ?? [0, 0];
        const o = clamp01((c - a) / FADE) * clamp01((b - c) / FADE);
        el.style.opacity = String(o);
        el.style.setProperty("--out", String(1 - o));
        el.classList.toggle("is-on", o > 0.5);
      }
      const n = Math.round(c);
      const d = n >= 4 && n <= 8 ? Math.abs(c - n) : 1;
      if (veil.current) veil.current.style.opacity = String(1 - clamp01((d - 0.015) / 0.05));
      if (bar.current) bar.current.style.transform = `scaleX(${clamp01(c / CHAPTER_COUNT)})`;
      const ch = Math.min(CHAPTER_COUNT - 1, Math.floor(c + 0.06));
      if (ch !== last) setChapter((last = ch));
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
    };
  }, [webgl]);

  useEffect(() => {
    document.documentElement.classList.toggle("is-locked", panel !== null);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [panel]);

  const onReady = useCallback(() => {
    setAssets((a) => a + 1);
    setReady(true);
  }, []);
  const go = (c: number) => {
    setPanel(null);
    document.documentElement.classList.remove("is-locked");
    scrollToChapter(c);
  };

  if (!webgl) return <Fallback />;
  const proj = panel && panel !== "index" ? PROJECTS[panel] : null;
  const hero = ["Parcourez", "mon travail"];

  return (
    <div className={ready ? "atelier is-ready" : "atelier"} data-scene-ready={ready ? "" : undefined}>
      <Suspense fallback={null}>
        <World onReady={onReady} />
      </Suspense>
      <div className="track" style={{ height: `calc(${CHAPTER_COUNT + 1} * 100svh)` }} />
      <div ref={veil} className="veil" />

      <div ref={overlay} className="overlay">
        <header className="topbar">
          <button className="wordmark" onClick={() => go(0)} aria-label={`${BRAND_FULL} — retour à l'arrivée`}>
            {BRAND_FULL}
          </button>
          <nav className="glass nav">
            <button onClick={() => setPanel("index")}>Index</button>
            <button onClick={() => go(8.9)}>Contact</button>
            {SITE_LINKS.map((l) => (
              <Link key={l.to} to={l.to}>
                {l.label}
              </Link>
            ))}
          </nav>
        </header>

        <nav className="glass rail" aria-label="Chapitres">
          {CHAPTERS.map((name, i) => (
            <button key={name} className={i === chapter ? "is-active" : ""} onClick={() => go(i === 0 ? 0 : i + 0.5)} aria-label={`${name}, chapitre ${i + 1}`} aria-current={i === chapter ? "step" : undefined}>
              {String(i + 1).padStart(2, "0")}
            </button>
          ))}
        </nav>

        <Beat id="hero" className="hero">
          <div className="hero__scrim" />
          <h1 className="hero__title" aria-label="Parcourez mon travail">
            {hero.map((line, li) => (
              <span key={line} className={`hero__line hero__line--${li}`} aria-hidden="true">
                {line.split("").map((ch, i) => (
                  <span key={i} className="hero__mask">
                    <span className={`hero__char ${li === 1 && i < 2 ? "is-bronze" : ""}`} style={{ "--i": li * 8 + i } as CSSProperties}>
                      {ch === " " ? "\u00a0" : ch}
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="hero__sub">Un atelier interactif d'espace, de mouvement et d'expériences numériques.</p>
          <button className="btn" onClick={() => scrollToChapter(1, true)}>
            Commencer la visite <Arrow />
          </button>
          <div className="hero__scroll" aria-hidden="true">
            <span className="hero__scroll-line" />
          </div>
        </Beat>

        <Beat id="atrium" className="beat--note">
          <h2>
            Une seule pierre
            <br />
            suspendue dans la lumière.
          </h2>
          <p>Ici, chaque projet est une pièce. Continuez à défiler, le bâtiment fait le reste.</p>
          <Link to="/diagnostic" className="btn">
            Lancer le diagnostic <Arrow />
          </Link>
        </Beat>
        <Beat id="stair" className="beat--note">
          <h2>
            Quarante marches,
            <br />
            vers la lumière.
          </h2>
        </Beat>
        <ProjectBeat id="aura" onOpen={setPanel} />
        <Beat id="door" className="beat--line">
          <h2>Certaines images sont des portes.</h2>
        </Beat>
        <ProjectBeat id="azura" right onOpen={setPanel} />
        <Beat id="breath" className="beat--line">
          <h2>Retenez votre souffle.</h2>
        </Beat>
        <ProjectBeat id="noir" onOpen={setPanel} />
        <Beat id="seam" className="beat--line">
          <h2>Un trait de lumière.</h2>
        </Beat>
        <Beat id="letters" className="beat--note">
          <h2>
            Quatre lettres,
            <br />
            à traverser.
          </h2>
        </Beat>
        <ProjectBeat id="axem" right onOpen={setPanel} />

        <Beat id="studio" className="beat--card beat--right">
          <Glass>
            <h2>Je conçois des lieux pour l'écran — des pièces où l'on entre, pas des pages que l'on survole.</h2>
            <p>Je suis designer produit créatif, spécialisé dans les sites immersifs, les expériences 3D, le motion design et le design numérique de nouvelle génération.</p>
            <p>J'associe design, technologie et narration pour créer des expériences numériques marquantes et porteuses de sens.</p>
            <ul className="chips">
              {["Design", "Motion", "Expérience 3D", "Direction créative", "Workflow IA"].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <button
              className="link"
              onClick={() => {
                store.ribbons = !ribbons;
                setRibbons(!ribbons);
              }}
            >
              {ribbons ? "❙❙ Mettre les rubans en pause" : "▶ Relancer les rubans"}
            </button>
          </Glass>
        </Beat>

        <Beat id="contact" className="beat--card">
          <Glass>
            <h2 className="contact__title">Donnons vie à ce qui semble impossible.</h2>
            <p>Ouvert aux commandes, aux collaborations et aux échanges autour des espaces pour l'écran.</p>
            <div className="contact__grid">
              {[
                ["E-mail", "mailto:hello@axem-impact360.com"],
                ["Instagram", "https://instagram.com"],
                ["LinkedIn", "https://linkedin.com"],
                ["Behance", "https://behance.net"],
              ].map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noreferrer">
                  {label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
            <button className="btn" onClick={() => go(0)}>
              Refaire la visite ↺
            </button>
          </Glass>
        </Beat>

        <div className="progress">
          <div ref={bar} className="progress__bar" />
        </div>
      </div>

      <div className={`scrim ${panel ? "is-open" : ""}`} onClick={() => setPanel(null)} />
      <aside className={`panel panel--side ${panel ? "is-open" : ""}`} aria-hidden={!panel} role="dialog" aria-label={proj ? `${proj.title} — étude de cas` : "Index"}>
        <button className="panel__close" onClick={() => setPanel(null)}>
          Fermer ✕
        </button>
        {proj && (
          <div className="panel__body" key={proj.id}>
            <p className="eyebrow">Étude de cas — {proj.year}</p>
            <h2 className="project__title">{proj.title}</h2>
            <p className="project__tag">{proj.tagline}</p>
            <dl className="panel__meta">
              <div>
                <dt>Rôle</dt>
                <dd>{proj.role}</dd>
              </div>
              <div>
                <dt>Conçu avec</dt>
                <dd>{proj.stack}</dd>
              </div>
            </dl>
            {proj.notes.map((n) => (
              <section key={n.h}>
                <h3>{n.h}</h3>
                <p>{n.p}</p>
              </section>
            ))}
          </div>
        )}
        {panel === "index" && (
          <div className="panel__body">
            <p className="eyebrow">{BRAND_FULL}</p>
            <h2 className="panel__h">Index</h2>
            <ol className="index">
              {CHAPTERS.map((name, i) => (
                <li key={name}>
                  <button onClick={() => go(i === 0 ? 0 : i + 0.5)}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {name}
                  </button>
                </li>
              ))}
            </ol>
            <div className="index-links">
              {SITE_LINKS.map((l) => (
                <Link key={l.to} to={l.to}>
                  {l.label} →
                </Link>
              ))}
            </div>
          </div>
        )}
      </aside>

      <div className={`loader ${ready ? "is-done" : ""}`} role="status" aria-hidden={ready}>
        <Mark />
        <p>{BRAND_FULL} une idée devient une première pierre angulaire</p>
        <div className="loader__track">
          <div className="loader__bar" style={{ transform: `scaleX(${assets / 4})` }} />
        </div>
        <p className="loader__count">
          {String(assets).padStart(2, "0")} / 04 assets
        </p>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const LIENS = [
  { href: "/#ce-que-tu-recois", texte: "Ce que tu reçois" },
  { href: "/#comment", texte: "Comment ça marche" },
  { href: "/#securite", texte: "Sécurité" },
  { href: "/#faq", texte: "FAQ" },
];

/** Bouton « Menu » + panneau déroulant, visible uniquement sur téléphone et tablette. */
export default function MenuMobile() {
  const [ouvert, setOuvert] = useState(false);
  const zone = useRef<HTMLDivElement>(null);

  // Fermer avec la touche Échap ou en touchant ailleurs sur la page
  useEffect(() => {
    if (!ouvert) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOuvert(false);
    };
    const surClic = (e: PointerEvent) => {
      if (zone.current && !zone.current.contains(e.target as Node)) setOuvert(false);
    };
    window.addEventListener("keydown", surTouche);
    document.addEventListener("pointerdown", surClic);
    return () => {
      window.removeEventListener("keydown", surTouche);
      document.removeEventListener("pointerdown", surClic);
    };
  }, [ouvert]);

  const fermer = () => setOuvert(false);

  return (
    <div className="menu-mobile" ref={zone}>
      <button
        type="button"
        className="menu-mobile__bouton"
        aria-expanded={ouvert}
        aria-controls="menu-mobile-panneau"
        aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOuvert((v) => !v)}
      >
        <span className={`menu-mobile__icone${ouvert ? " menu-mobile__icone--ouvert" : ""}`} aria-hidden>
          <span />
          <span />
          <span />
        </span>
        <span className="menu-mobile__texte">Menu</span>
      </button>

      {ouvert && (
        <nav id="menu-mobile-panneau" className="menu-mobile__panneau" aria-label="Menu">
          {LIENS.map((l) => (
            <a key={l.href} href={l.href} onClick={fermer}>
              {l.texte}
            </a>
          ))}
          <Link href="/suivi" onClick={fermer} className="menu-mobile__suivi">
            Suivre ma commande
          </Link>
        </nav>
      )}
    </div>
  );
}

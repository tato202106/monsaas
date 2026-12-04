import Link from "next/link";
import { SITE } from "@/lib/offres";
import MenuMobile from "@/components/MenuMobile";

export default function NavVerre({ liens = true }: { liens?: boolean }) {
  return (
    <header className="nav-verre">
      <Link href="/" className="nav-verre__logo">
        <span aria-hidden>{SITE.nom.charAt(0)}</span>
        {SITE.nom}
      </Link>
      {liens && (
        <nav className="nav-verre__liens" aria-label="Sections">
          <a href="/#ce-que-tu-recois">Ce que tu reçois</a>
          <a href="/#comment">Comment ça marche</a>
          <a href="/#securite">Sécurité</a>
          <a href="/#faq">FAQ</a>
        </nav>
      )}
      <div className="nav-verre__droite">
        <Link href="/suivi" className="nav-verre__suivi">Suivre ma commande</Link>
        {liens && <MenuMobile />}
        <Link href="/commencer" className="btn btn--primary">Commencer</Link>
      </div>
    </header>
  );
}

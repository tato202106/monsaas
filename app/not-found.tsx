import Link from "next/link";
import NavVerre from "@/components/NavVerre";
import { SITE } from "@/lib/offres";

export const metadata = { title: `Page introuvable — ${SITE.nom}`, robots: { index: false } };

export default function PageIntrouvable() {
  return (
    <div className="sombre">
      <NavVerre liens={false} />
      <main className="etape">
        <div className="etape__carte">
          <h1>Page introuvable</h1>
          <p className="lead">
            Cette page n&apos;existe pas ou a été déplacée. Tu peux revenir à l&apos;accueil ou
            commencer ton projet directement.
          </p>
          <div className="parcours__actions">
            <Link href="/" className="btn">← Accueil</Link>
            <Link href="/commencer" className="btn btn--primary">Commencer mon projet</Link>
          </div>
        </div>
      </main>
    </div>
  );
}

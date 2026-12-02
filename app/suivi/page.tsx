import NavVerre from "@/components/NavVerre";
import Link from "next/link";
import { SITE } from "@/lib/offres";
import SuiviForm from "./SuiviForm";

export const metadata = { title: `Suivre ma commande — ${SITE.nom}`, robots: { index: false } };

export default async function SuiviPage({
  searchParams,
}: {
  searchParams: Promise<{ commande?: string }>;
}) {
  const { commande } = await searchParams;
  return (
    <div className="sombre">
      <NavVerre liens={false} />
      <main className="etape">
      <div className="etape__carte">
        <Link href="/" className="retour">← Accueil</Link>
        <h1>Suivre ma commande</h1>
        <p className="lead">
          Saisis ton numéro de commande (indiqué sur la page de confirmation) et l'e-mail
          utilisé lors de l'achat.
        </p>
        <SuiviForm codeInitial={commande?.slice(0, 20) ?? ""} />
        <p className="mention">
          Numéro perdu ? Écris-nous : <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
        </p>
      </div>
    </main>
    </div>
  );
}

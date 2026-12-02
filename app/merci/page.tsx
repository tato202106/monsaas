import NavVerre from "@/components/NavVerre";
import Link from "next/link";
import { redirect } from "next/navigation";
import { marquerPayee } from "@/lib/db";
import { lireCommande } from "@/lib/commandes";
import { APRES_PAIEMENT, SITE, formatPrix, getOffre } from "@/lib/offres";
import { stripe } from "@/lib/stripe";

export const metadata = { title: `Merci ! — ${SITE.nom}` };
export const dynamic = "force-dynamic";

export default async function MerciPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  if (!session_id || !session_id.startsWith("cs_")) redirect("/");

  let session;
  try {
    session = await stripe().checkout.sessions.retrieve(session_id);
  } catch {
    redirect("/");
  }

  const offre = getOffre(session.metadata?.offre);
  const commandeId = session.metadata?.commande_id;
  const paye = session.payment_status === "paid";

  // Filet de sécurité si le webhook arrive avec un peu de retard
  // (l'information vient directement de Stripe, donc fiable). Idempotent.
  if (paye && commandeId) {
    await marquerPayee(commandeId, session.id).catch(() => {});
  }

  const commande = commandeId ? await lireCommande(commandeId).catch(() => null) : null;
  const code = commande?.code_suivi;

  return (
    <div className="sombre">
      <NavVerre liens={false} />
      <main className="etape">
      <div className="etape__carte etape__carte--centre">
        <div className={`pastille ${paye ? "pastille--ok" : "pastille--attente"}`} aria-hidden>
          {paye ? "✓" : "…"}
        </div>

        {paye ? (
          <>
            <h1>Merci pour ta commande !</h1>
            <p className="lead">
              Ton paiement de <strong>{formatPrix(session.amount_total ?? 0)}</strong> pour
              l'<strong>offre {offre?.nom}</strong> est confirmé.
            </p>
          </>
        ) : (
          <>
            <h1>Paiement en cours de traitement</h1>
            <p className="lead">
              Ton paiement pour l'<strong>offre {offre?.nom}</strong> est en cours de
              validation. Tu recevras une confirmation par e-mail dès qu'il sera finalisé.
            </p>
          </>
        )}

        <div className="recap recap--simple recap--colonne">
          {code && (
            <p>
              N° de commande : <strong className="code">{code}</strong>
            </p>
          )}
          <p>
            E-mail : <strong>{session.customer_details?.email ?? session.customer_email}</strong>
          </p>
        </div>

        {paye && <p>{APRES_PAIEMENT}</p>}

        {code && (
          <>
            <p className="mention">
              Note ton numéro de commande : il te permet de suivre l'avancement à tout moment.
            </p>
            <Link href={`/suivi?commande=${code}`} className="btn btn--primary btn--block">
              Suivre ma commande
            </Link>
          </>
        )}

        <p className="mention">
          Une question ? <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
        </p>
        <Link href="/" className="btn btn--ghost">Retour à l'accueil</Link>
      </div>
    </main>
    </div>
  );
}

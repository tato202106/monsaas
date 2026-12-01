import Link from "next/link";
import { redirect } from "next/navigation";
import { marquerPayee } from "@/lib/db";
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

  return (
    <main className="etape">
      <div className="etape__carte etape__carte--centre">
        <div className={`pastille ${paye ? "pastille--ok" : "pastille--attente"}`} aria-hidden>
          {paye ? "✓" : "…"}
        </div>

        {paye ? (
          <>
            <h1>Merci pour votre commande !</h1>
            <p className="lead">
              Votre paiement de <strong>{formatPrix(session.amount_total ?? 0)}</strong> pour
              l'<strong>offre {offre?.nom}</strong> est confirmé.
            </p>
          </>
        ) : (
          <>
            <h1>Paiement en cours de traitement</h1>
            <p className="lead">
              Votre paiement pour l'<strong>offre {offre?.nom}</strong> est en cours de
              validation. Vous recevrez une confirmation par e-mail dès qu'il sera finalisé.
            </p>
          </>
        )}

        <div className="recap recap--simple">
          <p>
            E-mail : <strong>{session.customer_details?.email ?? session.customer_email}</strong>
          </p>
        </div>

        {paye && <p>{APRES_PAIEMENT}</p>}

        <p className="mention">
          Une question ? <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
        </p>
        <Link href="/" className="btn btn--outline">Retour à l'accueil</Link>
      </div>
    </main>
  );
}

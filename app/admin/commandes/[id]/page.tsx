import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import Avancement from "@/components/Avancement";
import ReponsesQuestionnaire from "@/components/ReponsesQuestionnaire";
import { estAdmin } from "@/lib/auth";
import { lireCommande } from "@/lib/commandes";
import { siteUrl } from "@/lib/env";
import { STATUTS, formatPrix, getOffre } from "@/lib/offres";
import AvancementForm from "./AvancementForm";

export const metadata = { title: "Commande — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const dateFr = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

export default async function CommandeAdminPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await estAdmin())) redirect("/admin/login");
  const { id } = await params;

  const c = await lireCommande(id);
  if (!c) notFound();

  const h = await headers();
  const origine = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const base = siteUrl(new Request(origine));
  const suiviDispo = c.code_suivi !== undefined;
  const lienSuivi = c.code_suivi ? `${base}/suivi?commande=${c.code_suivi}` : null;
  const paye = c.statut === "paye";

  return (
    <main className="admin">
      <div className="container container--narrow">
        <header className="admin__entete">
          <h1>Commande {c.code_suivi ?? ""}</h1>
          <Link href="/admin" className="btn btn--ghost">← Commandes</Link>
        </header>

        {!suiviDispo && (
          <p className="admin__erreur">
            Le suivi n'est pas encore activé : exécutez <code>supabase/migration-002-suivi.sql</code>{" "}
            dans Supabase (SQL Editor → New query → Run), puis rechargez cette page.
          </p>
        )}

        <section className="panneau">
          <dl className="details">
            <div><dt>Client</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a></dd></div>
            <div><dt>Offre</dt><dd>{getOffre(c.offre)?.nom ?? c.offre} — {formatPrix(c.prix)}</dd></div>
            <div><dt>Commandée le</dt><dd>{dateFr.format(new Date(c.created_at))}</dd></div>
            <div>
              <dt>Paiement</dt>
              <dd>
                <span className={`statut statut--${c.statut}`}>{STATUTS[c.statut]}</span>
                {c.paid_at && <> le {dateFr.format(new Date(c.paid_at))}</>}
              </dd>
            </div>
            {lienSuivi && (
              <div className="details__large">
                <dt>Lien de suivi à envoyer au client</dt>
                <dd><code className="code code--bloc">{lienSuivi}</code></dd>
              </div>
            )}
          </dl>
        </section>

        <section className="panneau">
          <h2>Réponses au questionnaire</h2>
          {c.reponses ? (
            <ReponsesQuestionnaire
              reponses={c.reponses}
              offreRecommandee={c.offre_recommandee}
              offreChoisie={c.offre}
            />
          ) : (
            <p className="texte-doux" style={{ margin: 0 }}>
              {c.reponses === undefined
                ? "Colonnes du questionnaire absentes : exécutez supabase/migration-003-questionnaire.sql dans Supabase."
                : "Pas de questionnaire pour cette commande (commande passée directement depuis un lien d'offre)."}
            </p>
          )}
        </section>

        {suiviDispo && (
          <section className="panneau">
            <h2>Avancement</h2>
            {!paye && (
              <p className="alerte">
                Commande non payée : le client verra « en attente de paiement » tant que le paiement
                n'est pas confirmé.
              </p>
            )}
            <AvancementForm
              id={c.id}
              etape={c.etape ?? "recue"}
              message={c.message_client ?? ""}
            />
          </section>
        )}

        {suiviDispo && (
          <section className="panneau">
            <h2>Ce que voit le client</h2>
            <Avancement
              vue={{
                paye,
                etape: c.etape ?? "recue",
                dates: c.etape_dates ?? {},
                paidAt: c.paid_at,
                message: c.message_client ?? null,
                majLe: c.etape_updated_at ?? null,
              }}
            />
          </section>
        )}
      </div>
    </main>
  );
}

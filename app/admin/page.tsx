import Link from "next/link";
import { redirect } from "next/navigation";
import { estAdmin } from "@/lib/auth";
import { listerCommandes, lireFiltres } from "@/lib/commandes";
import { ETAPES, OFFRES, STATUTS, formatPrix, getEtape, getOffre } from "@/lib/offres";
import { deconnexion } from "./actions";

export const metadata = { title: "Commandes — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const dateFr = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string; offre?: string; etape?: string }>;
}) {
  if (!(await estAdmin())) redirect("/admin/login");

  const filtres = lireFiltres(await searchParams);
  let commandes, toutes;
  try {
    [commandes, toutes] = await Promise.all([listerCommandes(filtres), listerCommandes({})]);
  } catch (err) {
    console.error("[admin] lecture des commandes :", err);
    return (
      <main className="admin">
        <div className="container container--narrow">
          <h1>Commandes</h1>
          <p className="admin__erreur">
            Impossible de lire les commandes : la base de données ne répond pas ou est mal configurée.
          </p>
          <Link href="/admin/configuration" className="btn btn--primary">
            Vérifier la configuration
          </Link>
        </div>
      </main>
    );
  }

  const totalEncaisse = toutes.filter((c) => c.statut === "paye").reduce((s, c) => s + c.prix, 0);
  const encaisseFiltre = commandes.filter((c) => c.statut === "paye").reduce((s, c) => s + c.prix, 0);
  const nbPayees = toutes.filter((c) => c.statut === "paye").length;
  const nbAttente = toutes.length - nbPayees;
  const filtreActif = Boolean(filtres.statut || filtres.offre || filtres.etape);
  const aTraiter = toutes.filter((c) => c.statut === "paye" && (c.etape ?? "recue") !== "livree").length;

  const qs = new URLSearchParams();
  if (filtres.statut) qs.set("statut", filtres.statut);
  if (filtres.offre) qs.set("offre", filtres.offre);
  if (filtres.etape) qs.set("etape", filtres.etape);

  return (
    <main className="admin">
      <div className="container">
        <header className="admin__entete">
          <h1>Commandes</h1>
          <div className="admin__liens">
            <Link href="/admin/configuration" className="btn btn--ghost">Configuration</Link>
            <form action={deconnexion}>
              <button className="btn btn--ghost" type="submit">Se déconnecter</button>
            </form>
          </div>
        </header>

        <section className="stats">
          <div className="stat">
            <p className="stat__label">Total encaissé</p>
            <p className="stat__valeur">{formatPrix(totalEncaisse)}</p>
          </div>
          <div className="stat">
            <p className="stat__label">Commandes payées</p>
            <p className="stat__valeur">{nbPayees}</p>
          </div>
          <div className="stat">
            <p className="stat__label">À traiter (payées, non livrées)</p>
            <p className="stat__valeur">{aTraiter}</p>
          </div>
          <div className="stat">
            <p className="stat__label">En attente de paiement</p>
            <p className="stat__valeur">{nbAttente}</p>
          </div>
        </section>

        <form className="filtres" method="get">
          <label>
            Statut
            <select name="statut" defaultValue={filtres.statut ?? ""}>
              <option value="">Tous</option>
              {Object.entries(STATUTS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            Offre
            <select name="offre" defaultValue={filtres.offre ?? ""}>
              <option value="">Toutes</option>
              {OFFRES.map((o) => (
                <option key={o.id} value={o.id}>{o.nom}</option>
              ))}
            </select>
          </label>
          <label>
            Avancement
            <select name="etape" defaultValue={filtres.etape ?? ""}>
              <option value="">Tous</option>
              {ETAPES.map((e) => (
                <option key={e.id} value={e.id}>{e.nom}</option>
              ))}
            </select>
          </label>
          <button className="btn btn--primary" type="submit">Filtrer</button>
          {filtreActif && <Link href="/admin" className="btn btn--ghost">Réinitialiser</Link>}
          <a className="btn btn--outline filtres__export" href={`/api/admin/export?${qs}`}>
            Exporter en CSV
          </a>
        </form>

        {filtreActif && (
          <p className="admin__resume">
            {commandes.length} commande{commandes.length > 1 ? "s" : ""} · encaissé sur cette
            sélection : <strong>{formatPrix(encaisseFiltre)}</strong>
          </p>
        )}

        <div className="tableau">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>E-mail</th>
                <th>Offre</th>
                <th className="num">Prix</th>
                <th>Paiement</th>
                <th>Avancement</th>
                <th aria-label="Actions"></th>
              </tr>
            </thead>
            <tbody>
              {commandes.length === 0 && (
                <tr>
                  <td colSpan={7} className="vide">Aucune commande pour le moment.</td>
                </tr>
              )}
              {commandes.map((c) => (
                <tr key={c.id}>
                  <td data-label="Date">{dateFr.format(new Date(c.created_at))}</td>
                  <td data-label="E-mail">
                    <a href={`mailto:${c.email}`}>{c.email}</a>
                  </td>
                  <td data-label="Offre">
                    {getOffre(c.offre)?.nom ?? c.offre}
                    {c.reponses && <span className="texte-doux" title="Questionnaire rempli"> · 📋</span>}
                  </td>
                  <td data-label="Prix" className="num">{formatPrix(c.prix)}</td>
                  <td data-label="Paiement">
                    <span className={`statut statut--${c.statut}`}>{STATUTS[c.statut]}</span>
                  </td>
                  <td data-label="Avancement">
                    {c.statut === "paye" ? (
                      <span className={`statut etape--${c.etape ?? "recue"}`}>
                        {getEtape(c.etape ?? "recue")?.nom ?? c.etape}
                      </span>
                    ) : (
                      <span className="texte-doux">—</span>
                    )}
                  </td>
                  <td className="actions">
                    <Link href={`/admin/commandes/${c.id}`} className="btn btn--outline btn--petit">
                      Gérer
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

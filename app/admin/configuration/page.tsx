import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { estAdmin } from "@/lib/auth";
import { verifierConfiguration } from "@/lib/diagnostic";

export const metadata = { title: "Configuration — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const ICONES = { ok: "✓", erreur: "✕", attention: "!" } as const;

export default async function ConfigurationPage() {
  if (!(await estAdmin())) redirect("/admin/login");

  const h = await headers();
  const origine = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const verifs = await verifierConfiguration(origine);
  const erreurs = verifs.filter((v) => v.etat === "erreur").length;

  return (
    <main className="admin">
      <div className="container container--narrow">
        <header className="admin__entete">
          <h1>Configuration</h1>
          <Link href="/admin" className="btn btn--ghost">← Commandes</Link>
        </header>

        <p className={`alerte ${erreurs ? "" : "alerte--ok"}`}>
          {erreurs
            ? `${erreurs} problème${erreurs > 1 ? "s" : ""} à corriger. Après chaque modification dans Vercel : Deployments → ⋯ → Redeploy, puis rechargez cette page.`
            : "Tout est en ordre : le paiement peut fonctionner."}
        </p>

        <ul className="verifs">
          {verifs.map((v) => (
            <li key={v.nom} className={`verif verif--${v.etat}`}>
              <span className="verif__icone" aria-hidden>{ICONES[v.etat]}</span>
              <div>
                <p className="verif__nom">{v.nom}</p>
                <p className="verif__detail">{v.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

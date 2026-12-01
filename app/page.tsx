import Link from "next/link";
import { FAQ, GARANTIE, OFFRES, SITE, formatPrix } from "@/lib/offres";

export default function LandingPage() {
  return (
    <>
      <header className="nav">
        <div className="container nav__inner">
          <span className="logo">{SITE.nom}</span>
          <nav className="nav__liens">
            <a href="#offres" className="nav__link">Nos offres</a>
            <Link href="/suivi" className="nav__link nav__link--suivi">Suivre ma commande</Link>
          </nav>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="hero">
          <div className="container hero__inner">
            <p className="eyebrow">Offre {SITE.produit}</p>
            <h1>{SITE.titre}</h1>
            <p className="hero__lead">{SITE.accroche}</p>
            <a href="#offres" className="btn btn--primary btn--lg">
              Voir les offres <span aria-hidden>↓</span>
            </a>
            <ul className="hero__points">
              <li>✓ Paiement sécurisé</li>
              <li>✓ Livraison rapide</li>
              <li>✓ Satisfait ou remboursé</li>
            </ul>
          </div>
        </section>

        {/* OFFRES */}
        <section id="offres" className="section">
          <div className="container">
            <h2 className="section__title">Choisissez votre formule</h2>
            <p className="section__sub">Un prix fixe, sans abonnement ni surprise.</p>

            <div className="offres">
              {OFFRES.map((offre) => (
                <article
                  key={offre.id}
                  className={`carte${offre.populaire ? " carte--populaire" : ""}`}
                >
                  {offre.populaire && <span className="badge">La plus populaire</span>}
                  <h3 className="carte__nom">{offre.nom}</h3>
                  <p className="carte__desc">{offre.description}</p>
                  <p className="carte__prix">
                    {formatPrix(offre.prix)}
                    <span> TTC</span>
                  </p>
                  <ul className="carte__liste">
                    {offre.inclutPrecedente && (
                      <li className="carte__inclut">{offre.inclutPrecedente}, plus :</li>
                    )}
                    {offre.fonctionnalites.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <Link
                    href={`/commande?offre=${offre.id}`}
                    className={`btn btn--block ${offre.populaire ? "btn--primary" : "btn--outline"}`}
                  >
                    Choisir cette offre
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section section--alt">
          <div className="container container--narrow">
            <h2 className="section__title">Questions fréquentes</h2>
            <div className="faq">
              {FAQ.map((item) => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.reponse}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* GARANTIE */}
        <section className="section">
          <div className="container container--narrow">
            <div className="garantie">
              <div className="garantie__icone" aria-hidden>🛡️</div>
              <div>
                <h2>{GARANTIE.titre}</h2>
                <p>{GARANTIE.texte}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          © {new Date().getFullYear()} {SITE.nom} · <Link href="/suivi">Suivre ma commande</Link> ·{" "}
          <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
        </div>
      </footer>
    </>
  );
}

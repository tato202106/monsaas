import Link from "next/link";
import FondMarbre from "@/components/FondMarbre";
import NavVerre from "@/components/NavVerre";
import Revelation from "@/components/Revelation";
import { AVANTAGES, CHEMIN, FAQ, GARANTIE, PAIEMENT_PREMIUM, SECURITE, SITE } from "@/lib/offres";

const ICONES_SECURITE = ["🔒", "⇄", "◉", "◷"];

export default function LandingPage() {
  const garanties = (
    <>
      <li>✓ Paiement sécurisé</li>
      {SITE.paiementEnFois > 1 && <li>✓ Payable en {SITE.paiementEnFois}× sans frais</li>}
      <li>✓ Livré sous {SITE.delai}</li>
      <li>✓ Satisfait ou remboursé</li>
    </>
  );

  return (
    <div className="sombre accueil-marbre">
      {/* Arrière-plan de toute la page : marbre blanc / bleu marine, flouté et animé */}
      <FondMarbre />
      <Revelation />
      <NavVerre />

      <main>
        {/* HERO */}
        <section className="hero-x">
          {/* Scène : cercle noir centré, liseré lumineux sur son bord */}
          <div className="hero-x__scene">
            <div className="hero-x__halo hero-x__halo--lisere" aria-hidden />
            <div className="hero-x__cercle">
              <div className="hero-x__contenu">
                <p className="pilule apparition" style={{ "--d": "0.3s" } as React.CSSProperties}>
                  <span className="pilule__point" aria-hidden />
                  {SITE.produit} · livré sous {SITE.delai}
                </p>
                <h1 className="apparition" style={{ "--d": "0.45s" } as React.CSSProperties}>
                  {SITE.titre}
                </h1>
                <p className="hero-x__accroche apparition" style={{ "--d": "0.6s" } as React.CSSProperties}>
                  <span className="seulement-ordi">{SITE.accroche}</span>
                  <span className="seulement-mobile">{SITE.accrocheCourte}</span>
                </p>
                <div className="apparition" style={{ "--d": "0.75s" } as React.CSSProperties}>
                  <Link href="/commencer" className="btn btn--primary btn--lumiere">
                    Commencer mon projet <span aria-hidden>→</span>
                  </Link>
                </div>
                <ul
                  className="hero-x__garanties seulement-ordi apparition"
                  style={{ "--d": "0.9s" } as React.CSSProperties}
                >
                  {garanties}
                </ul>
              </div>
            </div>
          </div>
          {/* Sur téléphone, les garanties passent sous le cercle */}
          <ul
            className="hero-x__garanties hero-x__garanties--dessous seulement-mobile apparition"
            style={{ "--d": "0.9s" } as React.CSSProperties}
          >
            {garanties}
          </ul>
        </section>

        {/* CE QUE TU REÇOIS */}
        <section id="ce-que-tu-recois" className="section-x">
          <div className="container">
            <span className="etiquette revele">Ton SaaS clé en main</span>
            <h2 className="titre-x revele">Tout ce qu'il faut pour vendre en ligne</h2>
            <p className="sous-titre-x revele">
              Un SaaS, c'est un logiciel en ligne que tes clients utilisent et paient depuis leur
              navigateur. On le construit pour toi, de A à Z, et on te le livre prêt à l'emploi.
            </p>
            <div className="grille-3">
              {AVANTAGES.map((a, i) => (
                <article key={a.titre} className="carte-verre revele" style={{ "--d": `${(i % 3) * 0.08}s` } as React.CSSProperties}>
                  <span className="icone-lumiere" aria-hidden>{a.icone}</span>
                  <h3>{a.titre}</h3>
                  <p>{a.texte}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FONCTIONNALITÉ PHARE : PAIEMENT INSTALLÉ (PREMIUM) */}
        <section id="paiement" className="section-x">
          <div className="container">
            <div className="phare revele">
              <div className="phare__texte">
                <span className="etiquette" style={{ textAlign: "left" }}>{PAIEMENT_PREMIUM.etiquette}</span>
                <h2>{PAIEMENT_PREMIUM.titre}</h2>
                <p>{PAIEMENT_PREMIUM.texte}</p>
                <ul>
                  {PAIEMENT_PREMIUM.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <Link href="/commencer" className="btn btn--primary btn--lumiere">
                  Je veux encaisser dès le lancement <span aria-hidden>→</span>
                </Link>
              </div>
              <div className="phare__visuel" aria-hidden>
                <div className="paiement-demo">
                  <p className="paiement-demo__label">Paiement reçu</p>
                  <p className="paiement-demo__montant">+ 49,00 €</p>
                  <p className="paiement-demo__detail">Abonnement mensuel · Carte •••• 4242</p>
                  <div className="paiement-demo__barre"><span /></div>
                  <ul className="paiement-demo__liste">
                    <li><span>Abonnement Pro</span><strong>29,00 €</strong></li>
                    <li><span>Abonnement Équipe</span><strong>99,00 €</strong></li>
                    <li><span>Facture envoyée</span><strong>✓</strong></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CHIFFRES CLÉS */}
        <section className="section-x section-x--bande">
          <div className="container chiffres">
            {[
              ["24 h", "délai de livraison"],
              ["5", "questions pour cerner ton projet"],
              ["100 %", "paiement sécurisé Stripe"],
              ["14 j", "satisfait ou remboursé"],
            ].map(([valeur, label], i) => (
              <div key={label} className="revele" style={{ "--d": `${i * 0.08}s` } as React.CSSProperties}>
                <p className="chiffre__valeur">{valeur}</p>
                <p className="chiffre__label">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* COMMENT ÇA MARCHE */}
        <section id="comment" className="section-x">
          <div className="container">
            <span className="etiquette revele">Comment ça marche</span>
            <h2 className="titre-x revele">De ton idée à ton SaaS en 4 étapes</h2>
            <p className="sous-titre-x revele">
              Pas de devis interminable : tu réponds à quelques questions, on te conseille, et on
              livre.
            </p>
            <ol className="chemin">
              {CHEMIN.map((etape, i) => (
                <li key={etape.titre} className="revele" style={{ "--d": `${i * 0.1}s` } as React.CSSProperties}>
                  <span className="chemin__num">{i + 1}</span>
                  <h3>{etape.titre}</h3>
                  <p>{etape.texte}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* SÉCURITÉ */}
        <section id="securite" className="section-x">
          <div className="container">
            <span className="etiquette revele">Sécurité & sérénité</span>
            <h2 className="titre-x revele">Tu commandes en toute confiance</h2>
            <p className="sous-titre-x revele">
              Paiement protégé, données privées, suivi en temps réel : tu sais toujours où en est
              ton projet.
            </p>
            <div className="grille-2">
              {SECURITE.map((s, i) => (
                <article key={s.titre} className="carte-verre securite revele" style={{ "--d": `${(i % 2) * 0.08}s` } as React.CSSProperties}>
                  <span className="icone-lumiere" aria-hidden>{ICONES_SECURITE[i] ?? "✓"}</span>
                  <div>
                    <h3>{s.titre}</h3>
                    <p>{s.texte}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="section-x">
          <div className="container container--narrow">
            <span className="etiquette revele">FAQ</span>
            <h2 className="titre-x revele">Questions fréquentes</h2>
            <div className="faq revele">
              {FAQ.map((item) => (
                <details key={item.question}>
                  <summary>{item.question}</summary>
                  <p>{item.reponse}</p>
                </details>
              ))}
            </div>
            <div className="garantie revele" style={{ marginTop: 40 }}>
              <div className="garantie__icone" aria-hidden>🛡️</div>
              <div>
                <h2>{GARANTIE.titre}</h2>
                <p>{GARANTIE.texte}</p>
              </div>
            </div>
          </div>
        </section>

        {/* APPEL FINAL */}
        <section className="cta-final">
          <div className="container container--narrow">
            <h2 className="revele">Prêt à lancer ton SaaS ?</h2>
            <p className="revele">2 minutes de questions, une recommandation sur mesure, une livraison sous {SITE.delai}.</p>
            <div className="revele">
              <Link href="/commencer" className="btn btn--primary btn--lumiere">
                Commencer mon projet <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer-x">
        <div className="container">
          © {new Date().getFullYear()} {SITE.nom} · <Link href="/suivi">Suivre ma commande</Link> ·{" "}
          <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
        </div>
      </footer>
    </div>
  );
}

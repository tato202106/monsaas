import Link from "next/link";
import FondMarbre from "@/components/FondMarbre";
import NavVerre from "@/components/NavVerre";
import PourquoiMonSaas from "@/components/PourquoiMonSaas";
import Revelation from "@/components/Revelation";
import { AVANTAGES, CHEMIN, FAQ, GARANTIE, OFFRES, PAIEMENT_PREMIUM, SECURITE, SITE, formatPrix } from "@/lib/offres";

const ICONES_SECURITE = ["🔒", "⇄", "◉", "◷"];

export default function LandingPage() {
  const enFois = SITE.paiementEnFois;
  // Exemple d'échéancier : la première offre dont le prix se divise exactement (ex. 600 € → 3 × 200 €),
  // sinon l'offre la plus chère, avec des mensualités arrondies à l'euro (« ≈ 70 € »)
  const exempleExact = enFois > 1 ? OFFRES.find((o) => o.prix % (enFois * 100) === 0) : undefined;
  const exempleEnFois = enFois > 1 ? exempleExact ?? OFFRES[OFFRES.length - 1] : undefined;
  const mensualite = exempleEnFois
    ? exempleExact
      ? formatPrix(exempleEnFois.prix / enFois)
      : `≈ ${formatPrix(Math.round(exempleEnFois.prix / enFois / 100) * 100)}`
    : "";

  const garanties = (
    <>
      <li>✓ Paiement sécurisé</li>
      {enFois > 1 && <li className="garantie-forte">✓ Payable en {enFois}× sans frais</li>}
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

        {/* PAIEMENT EN PLUSIEURS FOIS */}
        {enFois > 1 && (
          <section id="en-plusieurs-fois" className="section-x">
            <div className="container">
              <div className="en-fois revele">
                <div className="en-fois__texte">
                  <span className="etiquette" style={{ textAlign: "left" }}>Paiement en {enFois} fois</span>
                  <h2>Lance ton SaaS sans vider ta trésorerie</h2>
                  <p>
                    Règle ton SaaS en {enFois} mensualités, <strong>sans frais et sans intérêts</strong>.
                    Ton SaaS est livré sous {SITE.delai} dès ta commande : tu peux commencer à vendre
                    avant même d&apos;avoir fini de le payer.
                  </p>
                  <ul>
                    <li>Tu choisis le paiement en {enFois} fois directement sur la page de paiement</li>
                    <li>Aucun frais caché : tu paies exactement le prix de l&apos;offre</li>
                    <li>Disponible sur toutes les offres</li>
                  </ul>
                  <Link href="/commencer" className="btn btn--primary btn--lumiere">
                    Commencer mon projet <span aria-hidden>→</span>
                  </Link>
                  <p className="en-fois__mention">Avec Klarna, sous réserve d&apos;acceptation par Klarna.</p>
                </div>
                {exempleEnFois && (
                  <div className="en-fois__visuel">
                    <p className="en-fois__exemple">
                      Exemple : offre {exempleEnFois.nom} · <strong>{formatPrix(exempleEnFois.prix)}</strong>
                    </p>
                    <ol className="en-fois__echeances">
                      {Array.from({ length: enFois }, (_, i) => (
                        <li key={i}>
                          <span className="en-fois__quand">{i === 0 ? "Aujourd'hui" : `Dans ${i * 30} jours`}</span>
                          <strong className="en-fois__montant">{mensualite}</strong>
                          <span className="en-fois__barre" aria-hidden>
                            <span style={{ width: `${((i + 1) / enFois) * 100}%` }} />
                          </span>
                        </li>
                      ))}
                    </ol>
                    <p className="en-fois__total">
                      <span>Frais</span>
                      <strong>0 €</strong>
                    </p>
                    {!exempleExact && (
                      <p className="en-fois__arrondi">Montants arrondis : Klarna répartit les centimes entre les mensualités.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* CHIFFRES CLÉS */}
        <section className="section-x section-x--bande">
          <div className="container chiffres">
            {[
              ["24 h", "délai de livraison"],
              enFois > 1 ? [`${enFois}×`, "payable sans frais"] : ["3", "questions pour cerner ton projet"],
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

        {/* POURQUOI MONSAAS (textes modifiables dans components/PourquoiMonSaas.tsx) */}
        <PourquoiMonSaas />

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
            <p className="revele">
              1 minute de questions, une recommandation sur mesure, une livraison sous {SITE.delai}
              {enFois > 1 ? ` — et payable en ${enFois}× sans frais.` : "."}
            </p>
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

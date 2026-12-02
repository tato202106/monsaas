import { NextResponse } from "next/server";
import { estAdmin } from "@/lib/auth";
import { listerCommandes, lireFiltres } from "@/lib/commandes";
import { STATUTS, getEtape, getOffre } from "@/lib/offres";
import { libelleChoix } from "@/lib/questionnaire";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cellule(v: string): string {
  // Neutralise les formules (=, +, -, @) et échappe les guillemets
  const sur = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${sur.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  if (!(await estAdmin())) {
    return NextResponse.json({ erreur: "Non autorisé." }, { status: 401 });
  }

  const params = Object.fromEntries(new URL(req.url).searchParams);
  const commandes = await listerCommandes(lireFiltres(params));

  const lignes = [
    ["Date", "N° commande", "E-mail", "Offre", "Prix (EUR)", "Paiement", "Date de paiement", "Avancement", "Message au client", "Offre conseillée", "Projet", "Cible", "Vente", "Style", "Style (précisions)", "Besoins", "ID interne"],
    ...commandes.map((c) => [
      new Date(c.created_at).toLocaleString("fr-FR", { timeZone: "Europe/Paris" }),
      c.code_suivi ?? "",
      c.email,
      getOffre(c.offre)?.nom ?? c.offre,
      (c.prix / 100).toFixed(2).replace(".", ","),
      STATUTS[c.statut],
      c.paid_at ? new Date(c.paid_at).toLocaleString("fr-FR", { timeZone: "Europe/Paris" }) : "",
      c.statut === "paye" ? (getEtape(c.etape ?? "recue")?.nom ?? c.etape ?? "") : "",
      c.message_client ?? "",
      getOffre(c.offre_recommandee)?.nom ?? "",
      c.reponses?.projet ?? "",
      c.reponses ? libelleChoix("cible", c.reponses.cible) : "",
      c.reponses ? libelleChoix("vente", c.reponses.vente) : "",
      c.reponses ? libelleChoix("style", c.reponses.style) : "",
      c.reponses?.styleDetails ?? "",
      c.reponses ? c.reponses.besoins.map((b) => libelleChoix("besoins", b)).join(", ") : "",
      c.id,
    ]),
  ];

  // Séparateur « ; » + BOM UTF-8 : s'ouvre correctement dans Excel en français
  const csv = "﻿" + lignes.map((l) => l.map(cellule).join(";")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="commandes-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

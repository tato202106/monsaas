import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { env, envOptionnelle } from "./env";

export const COOKIE_ADMIN = "admin_session";
const DUREE_SECONDES = 60 * 60 * 12; // 12 h

function signer(valeur: string): string {
  return createHmac("sha256", env("ADMIN_SESSION_SECRET")).update(valeur).digest("hex");
}

function egal(a: string, b: string): boolean {
  // Compare des empreintes de longueur fixe, en temps constant.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function motDePasseCorrect(saisi: string): boolean {
  return egal(saisi, env("ADMIN_PASSWORD"));
}

export function creerJeton(): { valeur: string; maxAge: number } {
  const expiration = Math.floor(Date.now() / 1000) + DUREE_SECONDES;
  const charge = `admin.${expiration}`;
  return { valeur: `${charge}.${signer(charge)}`, maxAge: DUREE_SECONDES };
}

export function configAdminManquante(): string | null {
  if (!envOptionnelle("ADMIN_PASSWORD")) return "ADMIN_PASSWORD";
  if (!envOptionnelle("ADMIN_SESSION_SECRET")) return "ADMIN_SESSION_SECRET";
  return null;
}

export function jetonValide(jeton: string | undefined): boolean {
  if (!jeton || configAdminManquante()) return false;
  const [role, exp, signature] = jeton.split(".");
  if (role !== "admin" || !exp || !signature) return false;
  if (Number(exp) < Date.now() / 1000) return false;
  return egal(signature, signer(`${role}.${exp}`));
}

export async function estAdmin(): Promise<boolean> {
  const store = await cookies();
  return jetonValide(store.get(COOKIE_ADMIN)?.value);
}

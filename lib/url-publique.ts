/** Adresse publique du site, pour robots.txt et sitemap.xml. */
export function urlPublique(): string {
  const configuree = process.env.NEXT_PUBLIC_SITE_URL;
  if (configuree && /^https?:\/\//.test(configuree)) return configuree.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "https://monsaas-pi.vercel.app";
}

import type { MetadataRoute } from "next";
import { urlPublique } from "@/lib/url-publique";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/commande", "/merci", "/suivi"] },
    sitemap: `${urlPublique()}/sitemap.xml`,
  };
}

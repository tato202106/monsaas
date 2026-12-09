import type { MetadataRoute } from "next";
import { urlPublique } from "@/lib/url-publique";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = urlPublique();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/commencer`, changeFrequency: "monthly", priority: 0.8 },
  ];
}

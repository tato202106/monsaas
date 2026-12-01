import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/offres";
import "./globals.css";

export const metadata: Metadata = {
  title: `${SITE.nom} — ${SITE.titre}`,
  description: SITE.accroche,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

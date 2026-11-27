import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Studia — Ton espace étudiant",
  description: "La plateforme pour suivre ton parcours étudiant.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

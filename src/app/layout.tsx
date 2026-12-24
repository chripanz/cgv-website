import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CGV — Comitato Genitori I.T.S. Francesco Viganò, Merate",
    template: "%s · CGV Merate",
  },
  description:
    "Comitato Genitori dell'I.T.S. Francesco Viganò di Merate: missione, verbali, rappresentanti, servizi alle famiglie, news e contatti.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-night font-sans text-paper antialiased">
        {children}
      </body>
    </html>
  );
}

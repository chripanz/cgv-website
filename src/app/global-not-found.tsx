import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { BrandLockup } from "@/components/public/brand";
import { ArrowLeft, ArrowRight, ScrollTextIcon } from "@/components/public/icons";

export const metadata: Metadata = {
  title: "Pagina non trovata",
  description: "La pagina richiesta non è disponibile.",
};

export default function GlobalNotFound() {
  return (
    <html lang="it">
      <body>
        <div className="flex min-h-screen flex-col bg-night">
          <header className="shell py-7">
            <BrandLockup />
          </header>

          <main className="shell flex flex-1 items-center py-12">
            <div className="max-w-3xl">
              <p className="eyebrow">Errore 404</p>
              <h1 className="mt-5 font-serif text-[clamp(2.6rem,6.4vw,4.8rem)] leading-[1] tracking-[-0.02em] text-paper">
                Questa pagina non è nel <span className="whitespace-nowrap">registro</span>
              </h1>
              <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-mist">
                Il link potrebbe essere cambiato oppure la pagina non esiste più.
                Torna alla home o consulta la bacheca del Comitato.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/" className="btn btn-marker px-5 py-3">
                  <ArrowLeft className="h-4 w-4" />
                  Torna alla home
                </Link>
                <Link href="/news" className="btn btn-ghost px-5 py-3">
                  <ScrollTextIcon className="h-4 w-4" />
                  Vai alle news
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </main>

          <footer className="shell py-7 font-mono text-[11px] leading-4 text-fog">
            Comitato Genitori · I.T.S. Francesco Viganò · Merate
          </footer>
        </div>
      </body>
    </html>
  );
}

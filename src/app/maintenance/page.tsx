import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BrandLockup } from "@/components/public/brand";
import { RefreshIcon } from "@/components/public/icons";
import { getPublicSnapshot } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sito in manutenzione",
  description:
    "Il sito del Comitato Genitori I.T.S. Viganò Merate è temporaneamente non disponibile.",
};

export default async function Maintenance() {
  if (await getPublicSnapshot()) redirect("/");
  return (
    <div className="flex min-h-screen flex-col bg-night">
      <header className="shell py-7">
        <BrandLockup />
      </header>

      <main className="shell flex flex-1 items-center py-12">
        <div className="max-w-2xl">
          <p className="eyebrow">Manutenzione</p>
          <h1 className="mt-5 font-serif text-[clamp(2.4rem,6vw,4rem)] leading-[1] tracking-[-0.02em] text-paper">
            Stiamo sistemando il registro
          </h1>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-mist">
            Il sito non è ancora stato pubblicato oppure i contenuti non sono
            raggiungibili in questo momento. Torna tra qualche minuto.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="/maintenance" className="btn btn-marker px-5 py-3">
              <RefreshIcon className="h-4 w-4" />
              Riprova
            </a>
          </div>
        </div>
      </main>

      <footer className="shell py-7 font-mono text-[11px] leading-4 text-fog">
        Comitato Genitori · I.T.S. Francesco Viganò · Merate
      </footer>
    </div>
  );
}

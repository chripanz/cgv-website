"use client";

import { useState } from "react";
import { adminJson } from "./admin-fetch";
import { RefreshIcon, ShieldCheckIcon } from "@/components/public/icons";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; message: string; detail?: string }
  | { status: "error"; message: string };

export function RebuildCacheButton() {
  const [state, setState] = useState<State>({ status: "idle" });

  async function handleRebuild() {
    setState({ status: "loading" });
    try {
      const res = await adminJson("/api/cache/rebuild", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as any;
      if (res.ok) {
        setState({
          status: "ok",
          message: `Cache pubblica aggiornata · versione ${data.version}`,
          detail: data.counts
            ? `${data.counts.contents} contenuti · ${data.counts.news} news · ${data.counts.people} referenti · ${data.counts.media} file`
            : undefined,
        });
      } else {
        setState({
          status: "error",
          message: data.error || "Ricostruzione cache fallita.",
        });
      }
    } catch {
      setState({
        status: "error",
        message: "Impossibile contattare il server.",
      });
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleRebuild}
        disabled={state.status === "loading"}
        className="btn btn-marker w-full py-2.5"
      >
        <RefreshIcon
          className={`h-4 w-4 ${state.status === "loading" ? "animate-spin" : ""}`}
        />
        {state.status === "loading"
          ? "Ricostruzione in corso…"
          : "Ricostruisci cache pubblica"}
      </button>

      {state.status === "ok" && (
        <div className="rounded-xl border border-ok/25 bg-ok/10 px-4 py-3 text-xs text-ok">
          <p className="font-medium">{state.message}</p>
          {state.detail && <p className="mt-1 text-ok/80">{state.detail}</p>}
        </div>
      )}
      {state.status === "error" && (
        <div
          role="alert"
          className="rounded-xl border border-err/30 bg-err/10 px-4 py-3 text-xs text-err"
        >
          {state.message}
        </div>
      )}

      <p className="flex items-start gap-2 text-xs leading-relaxed text-fog">
        <ShieldCheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-fog" />
        Le pagine pubbliche leggono solo lo snapshot su KV. Il salvataggio di
        contenuti, news, impostazioni e media aggiorna già la cache
        automaticamente.
      </p>
    </div>
  );
}

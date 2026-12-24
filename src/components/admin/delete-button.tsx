"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminJson } from "./admin-fetch";
import { TrashIcon } from "@/components/public/icons";

interface DeleteButtonProps {
  url: string;
  label?: string;
  onDeleted?: () => void;
  confirmMessage?: string;
}

export function DeleteButton({
  url,
  label = "Elimina",
  onDeleted,
  confirmMessage = "Confermi l'eliminazione? Questa azione è irreversibile.",
}: DeleteButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (busy) return;
    if (!window.confirm(confirmMessage)) return;
    setBusy(true);
    const res = await adminJson(url, { method: "DELETE" }).catch(() => null);
    setBusy(false);
    if (res?.ok) {
      onDeleted?.();
      router.refresh();
    } else {
      window.alert("Eliminazione fallita. Riprova più tardi.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={busy}
      title={confirmMessage}
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-err/80 transition-colors hover:bg-err/10 hover:text-err disabled:opacity-50"
    >
      <TrashIcon className="h-3.5 w-3.5" />
      {busy ? "Eliminazione…" : label}
    </button>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOutIcon } from "@/components/public/icons";

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    if (busy) return;
    setBusy(true);
    const res = await fetch("/api/auth/logout", { method: "POST" }).catch(
      () => null,
    );
    if (res?.ok) {
      router.push("/admin/login");
      router.refresh();
    } else {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={busy}
      title="Esci dal pannello"
      className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-mist transition-colors hover:border-line-strong hover:text-paper disabled:opacity-50"
    >
      <LogOutIcon className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{busy ? "Uscita…" : "Esci"}</span>
    </button>
  );
}

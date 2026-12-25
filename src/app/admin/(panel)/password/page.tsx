"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminJson } from "@/components/admin/admin-fetch";
import { AdminPageHeader, ErrorBanner } from "@/components/admin/ui";

export default function PasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError(""); setNotice("");
    if (newPassword !== confirmPassword) { setError("Le nuove password non coincidono."); return; }
    setSaving(true);
    try {
      const response = await adminJson("/api/admin/account/password", { method: "PUT", body: { currentPassword, newPassword } });
      if (!response.ok) { const result = await response.json().catch(() => ({})); throw new Error(result.error || "Modifica non riuscita."); }
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); setNotice("Password aggiornata. Le altre sessioni sono state chiuse.");
      router.replace("/admin/dashboard"); router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Modifica non riuscita."); }
    finally { setSaving(false); }
  }

  return <div className="space-y-7"><AdminPageHeader eyebrow="Account personale" title="Imposta la tua password" description="Al primo accesso questo passaggio è obbligatorio. Puoi usare la stessa pagina anche per aggiornarla in seguito." />
    <section className="panel max-w-2xl p-5 sm:p-7">{error && <ErrorBanner>{error}</ErrorBanner>}{notice && <p role="status" className="mb-4 border border-ok/25 bg-ok/10 px-4 py-3 text-sm text-ok">{notice}</p>}
      <form onSubmit={submit} className="space-y-4">
        <div><label htmlFor="current-password" className="field-label">Password attuale</label><input id="current-password" type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className="field" /></div>
        <div><label htmlFor="new-password" className="field-label">Nuova password</label><input id="new-password" type="password" autoComplete="new-password" minLength={10} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="field" /><p className="mt-1 text-xs text-fog">Almeno 10 caratteri.</p></div>
        <div><label htmlFor="confirm-password" className="field-label">Ripeti la nuova password</label><input id="confirm-password" type="password" autoComplete="new-password" minLength={10} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="field" /></div>
        <button type="submit" disabled={saving} className="btn btn-marker">{saving ? "Salvataggio…" : "Aggiorna password"}</button>
      </form>
    </section>
  </div>;
}

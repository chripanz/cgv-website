"use client";

import { useEffect, useState } from "react";
import { adminJson } from "@/components/admin/admin-fetch";
import {
  AdminPageHeader,
  EmptyState,
  ErrorBanner,
  LoadingState,
} from "@/components/admin/ui";
import { UserCogIcon } from "@/components/public/icons";

const ROLE_LABELS: Record<string, string> = {
  admin: "Amministratore",
  editor: "Redattore",
};

export default function AdminsPage() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [canDisable, setCanDisable] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "admin",
  });

  async function loadAdmins() {
    try {
      const res = await adminJson("/api/admin/admins", { method: "GET" });
      if (res.ok) {
        const data = await res.json();
        setAdmins(Array.isArray(data?.admins) ? data.admins : []);
        setCanDisable(Boolean(data?.can_disable));
        setCanDelete(Boolean(data?.can_delete));
      } else setError("Caricamento account non riuscito. Controlla l’accesso e lo schema del database locale.");
    } catch {
      setError("Impossibile caricare gli account. Controlla la connessione e la migrazione locale del database.");
    } finally {
      setLoading(false);
    }
  }

  async function setActive(admin: any) {
    setError("");
    const active = !Boolean(admin.is_active);
    const response = await adminJson(`/api/admin/admins/${admin.id}`, { method: "PATCH", body: { is_active: active } });
    if (!response.ok) { const data = await response.json().catch(() => ({})); setError(data.error || "Modifica non riuscita."); return; }
    setNotice(active ? "Account riattivato." : "Account disattivato e sessioni chiuse.");
    await loadAdmins();
  }

  async function removeAdmin(admin: any) {
    if (!window.confirm(`Eliminare definitivamente l’account «${admin.username}»?`)) return;
    const response = await adminJson(`/api/admin/admins/${admin.id}`, { method: "DELETE" });
    if (!response.ok) { const data = await response.json().catch(() => ({})); setError(data.error || "Eliminazione non riuscita."); return; }
    setNotice("Account eliminato.");
    await loadAdmins();
  }

  useEffect(() => {
    loadAdmins();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setCreating(true);
    try {
      const res = await adminJson("/api/admin/admins", {
        method: "POST",
        body: form,
      });
      if (res.ok) {
        setNotice(`Amministratore «${form.username}» creato.`);
        setForm({ username: "", password: "", role: "admin" });
        await loadAdmins();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Creazione fallita.");
      }
    } catch {
      setError("Impossibile contattare il server. Riprova.");
    }
    setCreating(false);
  }

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Sistema"
        title="Amministratori"
        description="Gestisci gli account del pannello. Gli account possono essere disattivati; l’eliminazione definitiva è riservata al superamministratore."
      />

      <div className="grid items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="panel p-6 sm:p-7">
          <p className="eyebrow">Nuovo account</p>
          <h2 className="mt-4 font-serif text-[1.85rem] leading-tight text-paper">
            Aggiungi amministratore
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mist">
            Scegli username e password di accesso. Condividi le credenziali
            solo con i membri autorizzati del Comitato.
          </p>

          {error && (
            <div className="mt-5">
              <ErrorBanner>{error}</ErrorBanner>
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-ok/25 bg-ok/10 px-4 py-3 text-sm text-ok"
            >
              {notice}
            </div>
          )}

          <form onSubmit={handleCreate} className="mt-6 space-y-5">
            <div>
              <label htmlFor="new-username" className="field-label">
                Username
              </label>
              <input
                id="new-username"
                value={form.username}
                onChange={(e) =>
                  setForm({ ...form, username: e.target.value })
                }
                autoComplete="off"
                required
                placeholder="es. mario.rossi"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="new-password" className="field-label">
                Password
              </label>
              <input
                id="new-password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Almeno 6 caratteri"
                className="field"
              />
            </div>
            <div>
              <label htmlFor="new-role" className="field-label">
                Ruolo
              </label>
              <select
                id="new-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="field"
              >
                <option value="admin">Amministratore</option>
                <option value="editor">Redattore</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="btn btn-marker w-full py-2.5"
            >
              {creating ? "Creazione in corso…" : "Crea amministratore"}
            </button>
          </form>
        </section>

        <section className="min-w-0">
          {loading ? (
            <LoadingState label="Caricamento account…" />
          ) : admins.length === 0 ? (
            <EmptyState
              icon={<UserCogIcon className="h-5 w-5" />}
              title="Nessun amministratore"
              description="Crea il primo account per accedere al pannello."
            />
          ) : (
            <div className="panel overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
                <span className="font-mono text-[11px] font-medium leading-4 text-fog">
                  {admins.length} {admins.length === 1 ? "account" : "account"}
                </span>
                <span className="font-mono text-[11px] leading-4 text-fog">
                  Accesso al pannello
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="table-cgv min-w-[600px]">
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Ruolo</th>
                      <th>Stato</th>
                      <th>Creato il</th>
                      {canDisable && <th>Gestione</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {admins.map((admin) => (
                      <tr key={admin.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-night-2 font-mono text-[11px] font-medium text-mist">
                              {String(admin.username ?? "?")
                                .slice(0, 2).toLowerCase()}
                            </span>
                            <span className="font-medium text-paper">
                              {admin.username}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="inline-flex rounded-md border border-line bg-night/50 px-2 py-0.5 font-mono text-[11px] font-medium leading-4 text-mist">
                            {ROLE_LABELS[admin.role] ?? admin.role}
                          </span>
                        </td>
                        <td>
                          {admin.is_active ? (
                            <span className="inline-flex items-center gap-2 rounded-md border border-ok/25 bg-ok/10 px-2.5 py-1 font-mono text-[11px] font-medium leading-4 text-ok">
                              <span className="h-1.5 w-1.5 rounded-full bg-ok" />
                              Attivo
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 rounded-md border border-err/25 bg-err/10 px-2.5 py-1 font-mono text-[11px] font-medium leading-4 text-err">
                              <span className="h-1.5 w-1.5 rounded-full bg-err" />
                              Disattivato
                            </span>
                          )}
                        </td>
                        <td className="font-mono text-xs text-fog">
                          {admin.created_at
                            ? new Date(admin.created_at).toLocaleDateString(
                                "it-IT",
                              )
                            : "—"}
                        </td>
                        {canDisable && <td><div className="flex justify-end gap-2"><button type="button" disabled={Boolean(admin.is_superadmin)} onClick={() => setActive(admin)} className="btn btn-ghost px-2.5 py-1.5">{admin.is_active ? "Disattiva" : "Riattiva"}</button>{canDelete && <button type="button" disabled={Boolean(admin.is_superadmin)} onClick={() => removeAdmin(admin)} className="btn btn-ghost px-2.5 py-1.5 text-err">Elimina</button>}</div></td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

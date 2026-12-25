import { q } from "@/lib/db";
import {
  AdminPageHeader,
  EmptyState,
} from "@/components/admin/ui";
import { ScrollTextIcon } from "@/components/public/icons";

const ACTION_LABELS: Record<string, string> = {
  create: "Creazione",
  update: "Modifica",
  delete: "Eliminazione",
  publish: "Pubblicazione cache",
  login: "Accesso",
  logout: "Uscita",
  upload: "Caricamento",
  delete_file: "Eliminazione file",
  disable_admin: "Disattivazione admin",
  enable_admin: "Riattivazione admin",
  change_password: "Cambio password",
};

function actionTone(action: string): string {
  if (action.startsWith("delete")) return "border-err/25 bg-err/10 text-err";
  if (action === "publish") return "border-line-strong bg-surface-2 text-mist";
  if (action === "login" || action === "create")
    return "border-ok/25 bg-ok/10 text-ok";
  return "border-line bg-night/50 text-fog";
}

export default async function LogsPage() {
  let logs: any[] = [];
  try {
    const rows = await q<any>(
      `SELECT admin_logs.*, admins.username AS admin_username
       FROM admin_logs
       LEFT JOIN admins ON admins.id = admin_logs.admin_id
       ORDER BY admin_logs.created_at DESC LIMIT 100`,
    );
    logs = Array.isArray(rows) ? rows : [];
  } catch {
    logs = [];
  }

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Sistema"
        title="Log attività"
        description="Le ultime 100 operazioni amministrative registrate: accessi, modifiche a contenuti e news, pubblicazioni della cache, caricamenti ed eliminazioni."
      />

      {logs.length === 0 ? (
        <EmptyState
          icon={<ScrollTextIcon className="h-5 w-5" />}
          title="Nessun log disponibile"
          description="Le operazioni amministrative compariranno qui non appena verranno registrate."
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
            <span className="font-mono text-[11px] font-medium leading-4 text-fog">
              {logs.length} {logs.length === 1 ? "voce" : "voci"}
            </span>
            <span className="font-mono text-[11px] leading-4 text-fog">
              Più recenti in alto
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="table-cgv min-w-[860px]">
              <thead>
                <tr>
                  <th>Data e ora</th>
                  <th>Amministratore</th>
                  <th>Azione</th>
                  <th>Oggetto</th>
                  <th className="text-right">IP</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap font-mono text-xs text-fog">
                      {log.created_at
                        ? new Date(log.created_at).toLocaleString("it-IT", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap text-xs text-mist">
                      {log.admin_username || (log.admin_id ? "Account rimosso" : "Sistema")}
                    </td>
                    <td>
                      <span
                        className={`inline-flex whitespace-nowrap rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium leading-4 ${actionTone(
                          String(log.action ?? ""),
                        )}`}
                      >
                        {ACTION_LABELS[log.action] ?? log.action}
                      </span>
                    </td>
                    <td className="font-mono text-xs text-fog">
                      <span className="text-mist">{log.target_type}</span>
                      {log.target_id ? ` · ${String(log.target_id).slice(0, 8)}…` : ""}
                    </td>
                    <td className="whitespace-nowrap text-right font-mono text-xs text-fog">
                      {log.ip ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

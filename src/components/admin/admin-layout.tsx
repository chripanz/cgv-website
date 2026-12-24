import { cookies } from "next/headers";
import { getAdminFromRequest } from "@/lib/auth";
import { AdminShell } from "./admin-shell";

/**
 * Layout server del pannello: recupera l'amministratore dalla sessione
 * (già garantita dal proxy) e passa il nome utente alla shell client.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let username = "admin";

  try {
    const cookieStore = await cookies();
    const result = await getAdminFromRequest(cookieStore);
    if (result?.admin?.username) {
      username = result.admin.username;
    }
  } catch {
    // In caso di errore il proxy ha già bloccato l'accesso (503/redirect).
  }

  return <AdminShell username={username}>{children}</AdminShell>;
}

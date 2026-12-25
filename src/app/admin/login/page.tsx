import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getAdminFromRequest } from "@/lib/auth";
import LoginForm from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  let admin = null;
  try {
    admin = (await getAdminFromRequest(await cookies()))?.admin ?? null;
  } catch {
    // Login resta disponibile se il database è momentaneamente irraggiungibile.
  }
  if (admin) redirect(Number(admin.must_change_password) === 1 ? "/admin/password" : "/admin/dashboard");
  return <LoginForm />;
}

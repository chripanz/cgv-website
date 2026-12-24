import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getAdminFromRequest } from "@/lib/auth";
import LoginForm from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  try {
    if ((await getAdminFromRequest(await cookies()))?.admin) {
      redirect("/admin/dashboard");
    }
  } catch {
    // Login resta disponibile se il database è momentaneamente irraggiungibile.
  }
  return <LoginForm />;
}

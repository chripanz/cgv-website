import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminFromRequest } from "@/lib/auth";
import AdminLayout from "@/components/admin/admin-layout";

export const dynamic = "force-dynamic";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // This server layout is the authorization boundary for every admin page;
  // API Route Handlers enforce the same session checks in their own handlers.
  const session = await getAdminFromRequest(await cookies());
  if (!session?.admin) redirect("/admin/login");
  const requestHeaders = await headers();
  const pathname = requestHeaders.get("x-cgv-admin-route") ?? "";
  if (!pathname.startsWith("/admin/")) redirect("/admin/login");
  if (Number(session.admin.must_change_password) === 1 && pathname !== "/admin/password") redirect("/admin/password");
  if ((pathname === "/admin/admins" || pathname.startsWith("/admin/admins/")) && Number(session.admin.is_superadmin) !== 1) redirect("/admin/dashboard");

  return <AdminLayout>{children}</AdminLayout>;
}

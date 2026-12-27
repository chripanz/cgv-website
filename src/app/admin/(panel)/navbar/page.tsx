import { qFirst } from "@/lib/db";
import { parseHomeNavbar } from "@/components/public/navigation";
import { NavbarEditor } from "@/components/admin/navbar-editor";

export const dynamic = "force-dynamic";

export default async function NavbarPage() {
  const setting = await qFirst<{ value: string }>("SELECT value FROM settings WHERE key = ?", ["home_navbar"]);
  return <NavbarEditor initial={parseHomeNavbar(setting?.value)} />;
}

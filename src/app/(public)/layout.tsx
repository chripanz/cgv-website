import { Navbar } from "@/components/public/navbar";
import { Footer } from "@/components/public/footer";
import { parseHomeNavbar } from "@/components/public/navigation";
import { getPublicSnapshot } from "@/lib/public-data";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const snapshot = await getPublicSnapshot();
  const navbar = parseHomeNavbar(snapshot?.settings?.find((setting) => setting.key === "home_navbar")?.value);
  return (
    <div id="top" className="public-site flex min-h-screen flex-col">
      <Navbar config={navbar} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

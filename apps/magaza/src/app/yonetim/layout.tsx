import Link from "next/link";
import { getAdmin } from "@/lib/auth";
import { logout } from "@/actions/admin";

export const metadata = { title: "Yönetim", robots: { index: false, follow: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const who = await getAdmin();
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      {who && (
        <nav className="cats" style={{ margin: "18px 0" }} aria-label="Yönetim menüsü">
          <Link className="chip" href="/yonetim">Bugün</Link>
          <Link className="chip" href="/yonetim/siparisler">Siparişler</Link>
          <Link className="chip" href="/yonetim/urunler">Ürünler</Link>
          <form action={logout} style={{ marginLeft: "auto" }}><button className="sec">Çıkış</button></form>
        </nav>
      )}
      {children}
    </div>
  );
}

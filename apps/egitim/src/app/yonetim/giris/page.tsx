import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { AdminLogin } from "@/components/AdminLogin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Yönetim girişi", robots: { index: false } };

export default async function Page() {
  if (await getAdmin()) redirect("/yonetim");
  return <div className="wrap" style={{ paddingBottom: 48 }}><h1 style={{ marginTop: 24 }}>Yönetim girişi</h1><AdminLogin /></div>;
}

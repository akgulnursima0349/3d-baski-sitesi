import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/forms";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function Page() {
  if (await getAdmin()) redirect("/yonetim");
  return (
    <>
      <h1 style={{ marginTop: 24 }}>Yönetim girişi</h1>
      {!env.ADMIN_PASSWORD_HASH && <div className="note">Yönetici parolası henüz tanımlanmamış. Sunucuda <code>pnpm --filter magaza admin:hash "parola"</code> çıktısını ortam değişkenine ekleyin.</div>}
      <LoginForm />
    </>
  );
}

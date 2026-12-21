import { LoginForm } from "@/components/LoginForm";
import { Crumbs } from "@/components/ui";

export const metadata = { title: "Giriş", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ sonra?: string }> }) {
  const { sonra } = await searchParams;
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], ["Giriş", null]]} />
      <h1>Giriş yap ya da kayıt ol</h1>
      <p className="hint">Parola yok; her girişte e-postana kod gönderiyoruz.</p>
      <LoginForm next={sonra ?? "/hesabim"} />
    </div>
  );
}

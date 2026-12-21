"use client";
import { useActionState } from "react";
import { joinWaitlist, type WaitState } from "@/actions/waitlist";

export function WaitlistForm({ groups }: { groups: { slug: string; name: string }[] }) {
  const [s, a, pending] = useActionState<WaitState, FormData>(joinWaitlist, {});
  if (s.ok) return <div className="note green" role="status">Bekleme listesine eklendin. Yer açıldığında haber vereceğiz.</div>;
  return (
    <form action={a}>
      <div className="row2">
        <div className="field"><label htmlFor="wl-email">E-posta</label><input id="wl-email" name="email" type="email" autoComplete="email" required /></div>
        <div className="field"><label htmlFor="wl-age">Yaş grubu</label><select id="wl-age" name="ageGroupSlug">{groups.map((g) => <option key={g.slug} value={g.slug}>{g.name}</option>)}</select></div>
      </div>
      <div className="field"><label htmlFor="wl-city">Şehir</label><input id="wl-city" name="city" defaultValue="Sivas" /></div>
      <label className="check"><input type="checkbox" name="notifyOptIn" /> Abonelik açıldığında bana e-posta gönderilsin.</label>
      {s.error && <p className="err" role="alert">{s.error}</p>}
      <button style={{ marginTop: 12 }} disabled={pending}>Listeye katıl</button>
    </form>
  );
}

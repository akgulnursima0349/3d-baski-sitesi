"use client";
import Link from "next/link";

export function ContactFields() {
  return (
    <>
      <div className="row2">
        <div className="field"><label htmlFor="fullName">Ad soyad</label><input id="fullName" name="fullName" autoComplete="name" required /></div>
        <div className="field"><label htmlFor="phone">Telefon <span className="hint">(WhatsApp için)</span></label><input id="phone" name="phone" inputMode="tel" autoComplete="tel" /></div>
      </div>
      <div className="row2">
        <div className="field"><label htmlFor="email">E-posta</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
        <div className="field"><label htmlFor="contactPreference">Teklifi nereden iletelim?</label>
          <select id="contactPreference" name="contactPreference"><option value="EMAIL">E-posta</option><option value="WHATSAPP">WhatsApp</option><option value="PHONE">Telefon</option></select></div>
      </div>
      <p className="hint">Bilgilerin <Link href="/yasal/kvkk-aydinlatma-metni">aydınlatma metni</Link> kapsamında yalnızca bu teklif ve sipariş için kullanılır.</p>
    </>
  );
}

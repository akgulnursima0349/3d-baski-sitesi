import { notFound } from "next/navigation";
import { LEGAL_PAGES, legalHtml, type LegalSlug } from "@/lib/legal";
import { Crumbs } from "@/components/ui";

export function generateStaticParams() {
  return Object.keys(LEGAL_PAGES).map((slug) => ({ slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(slug in LEGAL_PAGES)) notFound();
  const title = LEGAL_PAGES[slug as LegalSlug];
  const html = await legalHtml(slug as LegalSlug);
  return (
    <div className="wrap" style={{ maxWidth: 820, paddingBottom: 48 }}>
      <Crumbs items={[["Ana sayfa", "/"], [title, null]]} />
      <div className="note">Taslak metin; yayından önce avukat tarafından gözden geçirilecek.</div>
      <article dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/storefront/content-page";
import { SELLER } from "@/lib/constants";
import { getSiteContent } from "@/lib/queries";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const content = await getSiteContent("contacts");
  return {
    title: content?.title ?? "Контакты",
    description: "Свяжитесь с RST AERO SYSTEMS по телефону, электронной почте или в Telegram. Поможем выбрать FPV-технику и уточнить наличие.",
    alternates: { canonical: "/contacts" },
  };
}

export default async function ContactsPage() {
  const content = await getSiteContent("contacts");
  if (!content) notFound();
  return (
    <ContentPage title={content.title} body={content.body}>
      <section className="mt-10 rounded-3xl bg-surface p-6 text-[15px] leading-relaxed">
        <h2 className="text-lg font-semibold tracking-tight">Реквизиты продавца</h2>
        <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          <dt className="text-muted-foreground">Продавец</dt>
          <dd>{SELLER.name}</dd>
          <dt className="text-muted-foreground">Адрес</dt>
          <dd>{SELLER.address}</dd>
          <dt className="text-muted-foreground">ИНН</dt>
          <dd>{SELLER.inn}</dd>
          <dt className="text-muted-foreground">ОГРНИП</dt>
          <dd>{SELLER.ogrnip}</dd>
        </dl>
      </section>
    </ContentPage>
  );
}

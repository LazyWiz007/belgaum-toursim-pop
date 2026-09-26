import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { EVENTS } from "@/content/events";
import { Frame } from "@/components/media/Frame";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { VineDivider } from "@/components/ornament/Pattern";
import { ogImage } from "@/lib/og";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";

export const dynamicParams = false;

export function generateStaticParams() {
  return EVENTS.filter((e) => e.kind === "event").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams & { slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const locale = await localeOf(params);
  const e = EVENTS.find((x) => x.slug === slug);
  if (!e) return {};
  const t = await getTranslations<"events">({ locale, namespace: "events" });
  return {
    title: e.title,
    description: t(`cards.${e.slug}.summary`),
    alternates: alternates(locale, `/events/${e.slug}`),
    openGraph: { images: [{ url: ogImage(e.media) }] },
  };
}

export default async function EventPage({
  params,
}: { params: Promise<LocaleParams & { slug: string }> }) {
  const { slug } = await params;
  await enterLocale(params);

  const t = await getTranslations("events");
  const tCommon = await getTranslations("common");
  const tPageIntro = await getTranslations("pageIntro");

  const e = EVENTS.find((x) => x.slug === slug);
  if (!e || e.kind !== "event") notFound();

  return (
    <main>
      <section className="relative isolate overflow-hidden bg-forest">
        <div className="absolute inset-0 [&>picture]:block [&>picture]:h-full [&>picture]:w-full">
          <Frame slug={e.media} sizes="100vw" priority />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(14,34,25,0.92) 0%, rgba(14,34,25,0.6) 45%, rgba(14,34,25,0.35) 100%)",
          }}
        />
        <div className="relative mx-auto max-w-[1600px] px-4 pb-16 pt-40 sm:px-8 sm:pb-20 sm:pt-48">
          <p className="label text-warm">
            {e.date ? `${e.date.day} ${e.date.month}` : tCommon("datesToBeConfirmed")}
          </p>
          <h1
            className="mt-4 max-w-4xl font-serif font-medium leading-[1.04] text-ivory"
            style={{ fontSize: "clamp(2.75rem, 7vw, 5rem)", textShadow: "0 2px 28px rgba(10,24,17,0.75)" }}
          >
            {e.title}
          </h1>
        </div>
      </section>

      <section className="bg-ivory">
        <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-8 sm:py-24">
          <nav aria-label={tPageIntro("breadcrumb")} className="label text-moss">
            <Link href="/events" className="transition-colors hover:text-turmeric">
              {t("title")}
            </Link>
          </nav>

          <p className="mt-12 max-w-[34ch] font-serif text-[1.25rem] leading-[1.65] text-charcoal sm:text-[1.6rem]">
            {t(`cards.${e.slug}.summary`)}
          </p>

          {e.dateNote && (
            <p className="mt-6 max-w-xl border-l-2 border-sandstone/50 pl-5 leading-relaxed text-moss">
              {t(e.dateNote)}.{" "}
              {e.date
                ? t("dateNotePublished")
                : t("dateNoteNoDate")}
            </p>
          )}

          <p className="mt-8 max-w-xl text-[0.8125rem] leading-relaxed text-charcoal/50">
            {t("sourceLine")}
          </p>

          <div className="mt-16">
            <ToBeConfirmed
              items={[
                e.todo ? t(e.todo) : t("tbcFallback"),
                t("tbcWhere"),
                t("tbcAdvice"),
              ]}
            />
          </div>

          <VineDivider className="mt-24" />
        </div>
      </section>
    </main>
  );
}

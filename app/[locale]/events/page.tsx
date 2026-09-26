import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { EVENTS } from "@/content/events";
import { Frame } from "@/components/media/Frame";
import { PageIntro } from "@/components/site/PageIntro";
import { ToBeConfirmed } from "@/components/site/ToBeConfirmed";
import { VineDivider } from "@/components/ornament/Pattern";
import { enterLocale, localeOf, type LocaleParams } from "@/i18n/params";
import { alternates } from "@/lib/canonical";

export async function generateMetadata({
  params,
}: {
  params: Promise<LocaleParams>;
}): Promise<Metadata> {
  const locale = await localeOf(params);
  const t = await getTranslations<"events">({ locale, namespace: "events" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/events"),
  };
}

export default async function EventsPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);

  const t = await getTranslations("events");
  const tCommon = await getTranslations("common");

  const events = EVENTS.filter((e) => e.kind === "event");

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <PageIntro
            eyebrow={t("intro.eyebrow")}
            title={t("intro.title")}
            titleItalic={t("intro.titleItalic")}
            motif="mandala"
          >
            <p>{t("standfirst")}</p>
          </PageIntro>

          <ul className="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2">
            {events.map((e) => (
              <li key={e.slug}>
                <Link href={`/events/${e.slug}`} className="group block">
                  <div className="mask-arch relative aspect-[4/3] overflow-hidden">
                    <Frame
                      slug={e.media}
                      sizes="(max-width: 640px) 92vw, 46vw"
                      className="transition-transform duration-[900ms] group-hover:scale-[1.05]"
                    />
                  </div>
                  <p className="label mt-5 text-moss">
                    {e.date ? `${e.date.day} ${e.date.month}` : tCommon("datesToBeConfirmed")}
                  </p>
                  <h2 className="mt-2.5 font-serif text-[1.75rem] font-medium text-forest transition-colors duration-500 group-hover:text-turmeric">
                    {e.title}
                  </h2>
                  <p className="mt-2 leading-relaxed text-charcoal/75">{t(`cards.${e.slug}.summary`)}</p>
                  {e.dateNote && (
                    <p className="mt-2 text-[0.875rem] italic text-sandstone">
                      {t(e.dateNote)}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-20">
            <ToBeConfirmed
              items={[
                t("tbcProgramme"),
                t("tbcRajyotsava"),
                t("tbcJatra"),
                t("tbcOtherEvents"),
              ]}
            />
          </div>

          <VineDivider className="mt-24" />
        </div>
      </section>
    </main>
  );
}

import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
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
  const t = await getTranslations<"stories">({ locale, namespace: "stories" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/stories"),
  };
}

/**
 * `content/events.ts` marks the Travel Stories card `sourced: false` with the
 * note "Editorial slot — no stories written yet." This page says that, rather
 * than filling the section with invented travel writing under the state
 * government's name.
 */
export default async function StoriesPage({
  params,
}: {
  params: Promise<LocaleParams>;
}) {
  await enterLocale(params);

  const t = await getTranslations("stories");
  const tCommon = await getTranslations("common");

  return (
    <main>
      <section className="relative overflow-hidden bg-ivory">
        <div className="relative mx-auto max-w-[1600px] px-4 pb-28 pt-32 sm:px-8 sm:pt-40">
          <PageIntro eyebrow={tCommon("district")} title={t("h1a")} titleItalic={t("h1b")} motif="corner">
            <p>{t("standfirst")}</p>
          </PageIntro>

          <p className="mt-14 max-w-2xl font-serif text-[1.25rem] leading-relaxed text-charcoal sm:text-[1.4rem]">
            {t("empty1")}
          </p>

          <p className="mt-8 max-w-2xl leading-relaxed text-charcoal/75">
            {t("empty2")}
          </p>

          <Link href="/explore" className="group mt-8 inline-flex min-h-[44px] items-center gap-2.5">
            <span className="label text-forest transition-colors duration-500 group-hover:text-turmeric">
              {tCommon("browseEveryPlace")}
            </span>
            <svg width="13" height="9" viewBox="0 0 13 9" fill="none" aria-hidden="true" className="text-turmeric">
              <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>

          <div className="mt-16">
            <ToBeConfirmed
              items={[
                t("tbcCommissioned"),
                t("tbcApproval"),
                t("tbcReproduction"),
              ]}
            />
          </div>

          <VineDivider className="mt-24" />
        </div>
      </section>
    </main>
  );
}

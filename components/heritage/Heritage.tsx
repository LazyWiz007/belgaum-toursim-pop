import { getTranslations } from "next-intl/server";
import { HERITAGE } from "@/content/plan";
import { Frame } from "@/components/media/Frame";
import { Pattern } from "@/components/ornament/Pattern";
import { ScriptNote } from "@/components/ornament/ScriptNote";
import { messageList } from "@/lib/messages";
import { Link } from "@/i18n/navigation";

/**
 * Heritage.
 *
 * The image runs off the left edge of the screen and the text sits on ivory —
 * the same "continuing off-frame" idea as the carousel, so the page keeps
 * moving rather than settling into centred blocks.
 *
 * Every dynasty and date in the copy comes from the department's 2024 list;
 * the provenance is spelled out in content/plan.ts.
 */
export async function Heritage() {
  const t = await getTranslations("heritage");
  return (
    <section
      id="heritage"
      aria-labelledby="heritage-heading"
      className="relative overflow-hidden bg-ivory py-20 sm:py-24"
    >
      <div className="mx-auto grid max-w-[1600px] items-center gap-12 lg:grid-cols-2 lg:gap-20">
        {/* Image — full-bleed to the left edge on wide screens. */}
        <div className="group relative">
          <div className="relative aspect-[4/3] overflow-hidden lg:aspect-[5/4]">
            <Frame
              slug={HERITAGE.media}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="transition-transform duration-[1200ms] group-hover:scale-[1.04]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(18,42,31,0.72) 0%, rgba(18,42,31,0.18) 38%, rgba(18,42,31,0) 62%)",
              }}
            />
            <ScriptNote
              lines={messageList(t.raw("teaser.script"), "heritage.teaser.script")}
              className="absolute bottom-7 left-6 text-[1.375rem] sm:left-9 sm:text-[1.625rem]"
            />
          </div>
        </div>

        {/* Text */}
        <div className="relative px-4 sm:px-8 lg:pr-16">
          <Pattern
            name="arch"
            opacity={0.07}
            className="pointer-events-none absolute -top-10 right-0 hidden w-56 xl:block"
          />

          <p className="label text-moss">{t("teaser.eyebrow")}</p>

          <h2
            id="heritage-heading"
            className="mt-4 font-serif font-medium leading-[1.08] text-forest"
            style={{ fontSize: "clamp(2.25rem, 4.4vw, 3.5rem)" }}
          >
            {t("teaser.title")}
            <span className="block italic font-normal text-moss">{t("teaser.titleItalic")}</span>
          </h2>

          <p className="mt-7 max-w-xl text-[1.0625rem] font-normal leading-relaxed text-charcoal/80">
            {t("teaser.body")}
          </p>
          <p className="mt-4 max-w-xl text-[1.0625rem] font-normal leading-relaxed text-charcoal/65">
            {t("teaser.note")}
          </p>

          <Link
            href={HERITAGE.href}
            className="group mt-9 inline-flex items-center gap-3 rounded-full bg-forest py-3.5 pl-7 pr-6
                       transition-all duration-500 hover:bg-ghats"
            style={{ transitionTimingFunction: "var(--ease-cine)" }}
          >
            <span className="label text-ivory">{t("teaser.cta")}</span>
            <svg
              width="14"
              height="9"
              viewBox="0 0 13 9"
              fill="none"
              aria-hidden="true"
              className="text-warm transition-transform duration-700 group-hover:translate-x-1"
              style={{ transitionTimingFunction: "var(--ease-cine)" }}
            >
              <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>

          <ScriptNote
            tone="moss"
            lines={[t("scriptNoteA"), t("scriptNoteB")]}
            className="mt-10 hidden text-[1.375rem] xl:block"
          />
        </div>
      </div>
    </section>
  );
}

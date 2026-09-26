import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { talukSlug } from "@/content/destinations";

/**
 * "Browse by taluk" — thirteen links.
 *
 * On a phone those thirteen wrapped to four lines and pushed the grid most
 * of a screen down, so below `sm` they collapse into a disclosure. It is a
 * native `<details>`, not a `<select>` and not a JS menu:
 *
 *  - they are links, and they stay links. A `<select>` that navigates when
 *    its value changes is a WCAG 3.2.2 (On Input) failure, and adding a "Go"
 *    button to fix that is worse than the problem.
 *  - it costs no JavaScript and works before hydration.
 *  - the phone's own summary/disclosure semantics are already announced
 *    correctly by every screen reader.
 *
 * The desktop list and the mobile disclosure are two renderings of the same
 * array, so the thirteen anchors appear twice in the HTML. That is the price
 * of `<details>` not being collapsible by media query — there is no CSS that
 * reliably forces a closed `<details>` open — and duplicate same-page links
 * to the same URLs cost nothing.
 */
export async function TalukBrowse({ list }: { list: { taluk: string; count: number }[] }) {
  const t = await getTranslations("explore");
  return (
    <nav aria-label={t("taluksNav")} className="mt-12 sm:mt-14">
      {/* Phones: collapsed by default. */}
      <details className="group border-y border-sandstone/30 sm:hidden">
        <summary
          className="label flex min-h-[44px] cursor-pointer list-none items-center
                     justify-between text-sandstone [&::-webkit-details-marker]:hidden"
        >
          {t("browseByTaluk")}
          <svg
            width="13"
            height="8"
            viewBox="0 0 13 8"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-moss transition-transform duration-500 group-open:-rotate-180"
            style={{ transitionTimingFunction: "var(--ease-cine)" }}
          >
            <path d="M1 1.5L6.5 6.5L12 1.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </summary>

        <ul className="grid grid-cols-2 gap-x-4 pb-5">
          {list.map((t) => (
            <li key={t.taluk}>
              <Link
                href={`/explore/taluk/${talukSlug(t.taluk)}`}
                className="flex min-h-[44px] items-baseline gap-2 font-serif text-[1.125rem] text-forest"
              >
                {t.taluk}
                <span className="label tabular-nums text-moss/60">{t.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </details>

      {/* Everything wider: unchanged. */}
      <div className="hidden sm:block">
        <h2 className="label text-sandstone">{t("browseByTaluk")}</h2>
        <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
          {list.map((t) => (
            <li key={t.taluk}>
              <Link
                href={`/explore/taluk/${talukSlug(t.taluk)}`}
                className="group inline-flex items-baseline gap-2"
              >
                <span className="font-serif text-[1.25rem] text-forest transition-colors duration-500 group-hover:text-turmeric">
                  {t.taluk}
                </span>
                <span className="label tabular-nums text-moss/60">{t.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

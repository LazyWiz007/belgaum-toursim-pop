import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { cardImage, type Destination } from "@/content/destinations";
import { Frame } from "@/components/media/Frame";
import { Plaque } from "./Plaque";
import { compactVisitors } from "@/lib/format";

/**
 * One cell of the /explore grid — photograph or plaque, identical otherwise.
 *
 * Uniform height is what stops a mixed grid looking broken, and it comes
 * from two things: the arch is always 3:4, and the summary is always clamped
 * to three lines. `firstSentence()` already caps summaries at 180 characters
 * upstream, so three lines is the ceiling for effectively every entry. A
 * photographed cell and a plaque cell are the same height to the pixel.
 *
 * A server component — no state, and keeping `<Frame>` server-side means the
 * media manifest and its inline blur data URIs never reach the client.
 */
export async function DestinationCard({
  destination: d,
  index,
  sizes = "(max-width: 640px) 46vw, (max-width: 1024px) 46vw, (max-width: 1280px) 30vw, 23vw",
}: {
  destination: Destination;
  index: number;
  sizes?: string;
}) {
  // Our own photography if we have it, the department's thumbnail otherwise.
  // Null is the plaque's cue.
  const img = cardImage(d);
  const t = await getTranslations("explore");
  const tCommon = await getTranslations("common");

  return (
    <Link
      href={`/explore/${d.slug}`}
      className="group block"
      aria-label={
        d.taluk
          ? t("cardAriaWithTaluk", { name: d.name, taluk: d.taluk })
          : t("cardAria", { name: d.name })
      }
    >
      <div className="relative overflow-hidden transition-transform duration-[600ms] group-hover:-translate-y-2 group-focus-visible:-translate-y-2"
           style={{ transitionTimingFunction: "var(--ease-cine)" }}>
        {img ? (
          <div className="mask-arch relative aspect-[3/4] overflow-hidden">
            <Frame
              slug={img}
              /* Our own photography carries a written description. The
                 department's thumbnails all share one generated string
                 ("<name>, <taluk> taluk — photograph from…"), which a screen
                 reader would read straight after the card's own label — the
                 place name twice and nothing about the picture. Empty alt is
                 the correct answer for an image that adds nothing the label
                 has not already said. */
              alt={d.media ? undefined : ""}
              sizes={sizes}
              className="transition-transform duration-[900ms] group-hover:scale-[1.06]"
            />
          </div>
        ) : (
          <div className="transition-transform duration-[900ms] group-hover:scale-[1.03]">
            <Plaque destination={d} index={index} />
          </div>
        )}
      </div>

      <div className="relative pt-4 sm:pt-5">
        {/* Stacked on a phone. Two columns leaves a card about 157px wide,
            and the taluk and the visitor figure side by side in that either
            collide or truncate. */}
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
          <span className="label text-moss">{d.taluk ?? tCommon("district")}</span>
          {/* Only on photographed cards. A plaque already carries the figure
              as its whole subject, and printing it twice, two lines apart, in
              two formats, reads as a mistake. */}
          {d.annualVisitors !== null && img && (
            <span className="label shrink-0 tabular-nums text-sandstone">
              {tCommon("visitors", { count: compactVisitors(d.annualVisitors) })}
            </span>
          )}
        </div>

        <h3
          className="mt-1.5 font-serif text-[1.1875rem] font-medium leading-tight text-forest transition-colors duration-[700ms] group-hover:text-ghats sm:mt-2.5 sm:text-[1.65rem]"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        >
          {d.name}
        </h3>

        {/* No summary on a phone. At two columns the line is about twenty
            characters wide, and three lines of that is a column of broken
            phrases rather than a description — it also cost more vertical
            space than the photograph above it. The name and the taluk are
            what an index entry needs; the summary is one tap away. */}
        <p className="mt-2 hidden line-clamp-3 text-[0.9375rem] leading-relaxed text-charcoal/75 sm:block">
          {d.summary}
        </p>

        <span
          aria-hidden="true"
          className="absolute -bottom-3 left-0 h-[2px] w-full origin-left scale-x-0 bg-turmeric transition-transform duration-[800ms] group-hover:scale-x-100 group-focus-visible:scale-x-100"
          style={{ transitionTimingFunction: "var(--ease-cine)" }}
        />
      </div>
    </Link>
  );
}

import { getTranslations } from "next-intl/server";
import type { Destination, Category } from "@/content/destinations";
import { Pattern, MOTIF_CYCLE } from "@/components/ornament/Pattern";

/**
 * A destination we hold no photograph of.
 *
 * 92 of the district's 111 places have no image and most never will — the
 * photo library covers roughly 35 locations against an official list of 101.
 * So this is not a fallback. It is the majority case, and it is designed as
 * one: `/explore` is an index of 111 plaques, 19 of which happen to be
 * windows.
 *
 * What holds the grid together is that the arch was never a photo frame. It
 * is the shape of a card here, and a plaque fills it with ink exactly as a
 * photograph fills it with light — same silhouette, same 3:4 box, same
 * caption block beneath. Nothing is missing, so nothing looks broken.
 */

/** Ink by category. Palette only — no new colours. */
const INK: Record<Category, { bg: string; fg: string; sub: string; motif: string }> = {
  historic: { bg: "bg-forest", fg: "text-ivory", sub: "text-ivory/55", motif: "text-ivory" },
  temples: { bg: "bg-ghats", fg: "text-ivory", sub: "text-ivory/55", motif: "text-ivory" },
  nature: { bg: "bg-moss", fg: "text-ivory", sub: "text-ivory/60", motif: "text-ivory" },
  food: { bg: "bg-sandstone", fg: "text-charcoal", sub: "text-charcoal/60", motif: "text-charcoal" },
};

/** The reverse: ivory ground, ink type. */
const REVERSE: Record<Category, { fg: string; sub: string }> = {
  historic: { fg: "text-forest", sub: "text-moss" },
  temples: { fg: "text-ghats", sub: "text-moss" },
  nature: { fg: "text-moss", sub: "text-moss/80" },
  food: { fg: "text-sandstone", sub: "text-sandstone/80" },
};

export async function Plaque({ destination: d, index }: { destination: Destination; index: number }) {
  /**
   * Temples is 76 of 111, so colouring strictly by category gives long runs
   * of one green. Every third plaque reverses out to break them up. The
   * 3-step cadence against the 4-motif cycle gives a 12-cell period — long
   * enough that the wall never visibly repeats in one viewport.
   */
  const reversed = index % 3 === 2;
  const ink = INK[d.category];
  const rev = REVERSE[d.category];
  const motif = MOTIF_CYCLE[index % MOTIF_CYCLE.length];
  const t = await getTranslations("explore");
  const tCommon = await getTranslations("common");

  return (
    <div
      className={[
        // Everything sits in the lower block, like an inscription. The arch
        // narrows sharply at the top, so anything set against the upper
        // corners is clipped by the mask — the first cut put the
        // classification there and it lost its first few characters.
        "mask-arch relative flex aspect-[3/4] flex-col justify-end overflow-hidden p-5 sm:p-6",
        // The reverse is a faint sandstone wash, not ivory with a border.
        // A border would have to be masked to the arch to keep the
        // silhouette, and a masked 1px edge renders unreliably; a tinted
        // ground gives the same "lifted off the page" read with the arch
        // shape guaranteed, and keeps the cards borderless by rule.
        reversed ? "bg-sandstone/15" : ink.bg,
      ].join(" ")}
    >

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-10 -right-12 w-2/3 ${reversed ? rev.fg : ink.motif}`}
      >
        <Pattern name={motif} opacity={reversed ? 0.08 : 0.1} className="w-full" />
      </div>

      {/* Every plaque has an interior — the visitor figure where we have one,
          otherwise the taluk. A plaque with an empty middle is the one thing
          that would read as a missing image. */}
      <div className="relative">
        <p className={`label ${reversed ? rev.sub : ink.sub}`}>
          {d.officialCategory ?? tCommon("district")}
        </p>

        {d.annualVisitors !== null ? (
          <>
            <p
              className={`mt-3 font-serif font-medium leading-none tabular-nums ${reversed ? rev.fg : ink.fg}`}
              style={{ fontSize: "clamp(1.75rem, 3.4vw, 2.5rem)" }}
            >
              {d.annualVisitors.toLocaleString("en-IN")}
            </p>
            <p className={`label mt-2 ${reversed ? rev.sub : ink.sub}`}>{t("plaqueVisitors")}</p>
          </>
        ) : (
          <p
            className={`mt-3 font-serif italic leading-tight ${reversed ? rev.fg : ink.fg}`}
            style={{ fontSize: "clamp(1.5rem, 3vw, 2.125rem)" }}
          >
            {d.taluk ? t("talukKicker", { taluk: d.taluk }) : tCommon("district")}
          </p>
        )}
      </div>
    </div>
  );
}

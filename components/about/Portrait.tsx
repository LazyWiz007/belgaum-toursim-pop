import { useTranslations } from "next-intl";
import type { Official } from "@/content/officials";

/**
 * One office-holder.
 *
 * `alt` is a plain description of the photograph, and the name and office are
 * real text beneath it — so a screen reader hears the name once, from the
 * text, rather than twice from a duplicated alt.
 *
 * No `rounded-full`: the circular edge is already baked into each file's
 * alpha, and clipping again would shave the ring off the inside.
 */
/** "Geetha Kaulagi" -> "GK"; "Rohit Singh, IAS" -> "RS". */
function initials(name: string): string {
  return name
    .replace(/,.*$/, "")
    .split(/\s+/)
    .filter((w) => /[A-Za-z]/.test(w) && !/^(?:dr|shri|smt|mr|mrs|ms)\.?$/i.test(w))
    .slice(0, 2)
    .map((w) => w.replace(/[^A-Za-z]/g, "")[0] ?? "")
    .join("")
    .toUpperCase();
}

export function Portrait({ official: o }: { official: Official }) {
  const t = useTranslations("portrait");
  return (
    <figure className="flex flex-col items-center text-center">
      {o.photo === false ? (
        /* No photograph supplied. A monogram rather than a stock silhouette
           or a borrowed face: it holds the row's rhythm, and it is honest —
           it says we do not have a portrait rather than implying one. */
        <span
          aria-hidden="true"
          className="flex h-[5.5rem] w-[5.5rem] shrink-0 items-center justify-center
                     rounded-full bg-sandstone/25 font-serif text-[1.5rem] text-moss"
        >
          {initials(o.name)}
        </span>
      ) : (
        <img
          src={`/media/officials/${o.slug}.webp`}
          alt={t("alt", { name: o.name })}
          width={152}
          height={152}
          loading="lazy"
          decoding="async"
          className="h-[5.5rem] w-[5.5rem] shrink-0"
        />
      )}
      <figcaption className="mt-4">
        <span className="block font-serif text-[1.0625rem] font-medium leading-tight text-forest">
          {o.name}
        </span>
        <span className="mt-1.5 block text-[0.8125rem] leading-snug text-charcoal/75">
          {o.role}
        </span>
        <span className="mt-0.5 block text-[0.8125rem] leading-snug text-moss/80">
          {o.body}
        </span>
      </figcaption>
    </figure>
  );
}

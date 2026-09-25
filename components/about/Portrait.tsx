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
export function Portrait({ official: o }: { official: Official }) {
  const t = useTranslations("portrait");
  return (
    <figure className="flex flex-col items-center text-center">
      <img
        src={`/media/officials/${o.slug}.webp`}
        alt={t("alt", { name: o.name })}
        width={152}
        height={152}
        loading="lazy"
        decoding="async"
        className="h-[5.5rem] w-[5.5rem] shrink-0"
      />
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

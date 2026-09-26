import { Link } from "@/i18n/navigation";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Pattern, type PatternName } from "@/components/ornament/Pattern";

/**
 * The standard opening for a content page: eyebrow, two-line serif title,
 * optional standfirst, optional breadcrumb.
 *
 * Every page outside `/explore` uses it, so the family holds together
 * without each one re-deciding its own heading scale.
 */
export function PageIntro({
  eyebrow,
  title,
  titleItalic,
  children,
  motif = "lotus",
  breadcrumb,
}: {
  eyebrow: string;
  title: string;
  titleItalic?: string;
  children?: ReactNode;
  motif?: PatternName;
  breadcrumb?: { label: string; href: string };
}) {
  const t = useTranslations("pageIntro");
  return (
    <div className="relative">
      <Pattern
        name={motif}
        opacity={0.04}
        className="pointer-events-none absolute -right-40 -top-10 hidden w-[40rem] lg:block"
      />
      <div className="relative">
        {breadcrumb && (
          <nav aria-label={t("breadcrumb")} className="label mb-10 text-moss">
            <Link href={breadcrumb.href} className="transition-colors hover:text-turmeric">
              {breadcrumb.label}
            </Link>
          </nav>
        )}
        <p className="label text-moss">{eyebrow}</p>
        <h1
          className="mt-4 max-w-4xl font-serif font-medium leading-[1.08] text-forest"
          style={{ fontSize: "clamp(2.5rem, 5.2vw, 4rem)" }}
        >
          {title}
          {titleItalic && (
            <span className="block italic font-normal text-moss">{titleItalic}</span>
          )}
        </h1>
        {children && (
          <div className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-charcoal/75">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { openAsk } from "@/lib/ask-bus";

/**
 * Carries this place into the assistant.
 *
 * The one piece of client JS on a destination page. Everything else — the
 * hero, the description, nearby, the taluk list — is server-rendered, so a
 * 111-page build ships almost no JavaScript.
 *
 * This is also what makes a thin page useful: the department's paragraph is
 * all we can state, but the assistant can plan around it.
 */
export function AskAbout({
  name,
  taluk,
  label,
  /** `dark` for the ivory pill on a photograph or ink band; `light` for the
   *  forest pill on an ivory page. An ivory pill on ivory is invisible. */
  on = "dark",
}: {
  name: string;
  taluk: string | null;
  label?: string;
  on?: "dark" | "light";
}) {
  const t = useTranslations("common");
  const tPrompt = useTranslations("askAbout");
  return (
    <button
      type="button"
      onClick={() =>
        openAsk(
          taluk
            ? tPrompt("promptTaluk", { name, taluk })
            : tPrompt("prompt", { name }),
        )
      }
      className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-full px-6 transition-colors duration-500 ${
        on === "dark" ? "bg-ivory hover:bg-warm" : "bg-forest hover:bg-ghats"
      }`}
      style={{ transitionTimingFunction: "var(--ease-cine)" }}
    >
      <span className={`label ${on === "dark" ? "text-forest" : "text-ivory"}`}>{label ?? t("askAboutThisPlace")}</span>
    </button>
  );
}

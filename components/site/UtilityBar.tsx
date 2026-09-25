"use client";

import { DISTRICT_OFFICE } from "@/content/about";
import { CONTRIBUTE } from "@/content/official-links";

/**
 * The strip above the header: how to reach the office, and Contribute.
 *
 * Modelled on the department's own top bar on belagavitourism.com, in this
 * site's palette rather than theirs — forest and turmeric, not navy and
 * orange. The contact details are the district office's, already in
 * `DISTRICT_OFFICE`; the Contribute link is the department's own page.
 *
 * ── IT SITS INSIDE THE HEADER, NOT ABOVE IT ─────────────────────────────
 *
 * The header is the one `fixed top-0` element on the page. Putting a second
 * fixed bar above it would mean giving the header a hard-coded `top` offset
 * equal to this bar's height — which then has to be kept in step with the
 * font size, the padding and the reader's text-size setting, and is wrong
 * the moment any of them changes. As a child it just stacks.
 *
 * ── ON A PHONE ──────────────────────────────────────────────────────────
 *
 * The phone number keeps its digits, because on a phone that is a tap to
 * call and the most useful thing here. The address stays an icon: at 375px
 * the three of them plus the button do not fit, and the email is in the
 * footer in full. Its `aria-label` carries the whole address, so nothing is
 * lost to a screen reader.
 */
export function UtilityBar() {
  return (
    <div className="bg-forest text-ivory">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 pl-4 pr-0 sm:pl-8">
        <div className="flex items-center gap-4 sm:gap-7">
          <a
            href={DISTRICT_OFFICE.phoneHref}
            className="flex min-h-[38px] items-center gap-2 text-[0.8125rem] text-ivory/85
                       transition-colors duration-500 hover:text-warm"
          >
            <Icon>
              <path
                d="M3.4 2h2.4l1.2 3-1.5 1a8.5 8.5 0 0 0 3.5 3.5l1-1.5 3 1.2v2.4a1 1 0 0 1-1.1 1A11.5 11.5 0 0 1 2.4 3.1 1 1 0 0 1 3.4 2z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </Icon>
            <span className="tabular-nums">{DISTRICT_OFFICE.phone}</span>
            <span className="sr-only">— telephone, Department of Tourism, Belagavi</span>
          </a>

          <a
            href={`mailto:${DISTRICT_OFFICE.email}`}
            aria-label={`Email the Department of Tourism, Belagavi — ${DISTRICT_OFFICE.email}`}
            className="flex min-h-[38px] min-w-[38px] items-center justify-center gap-2
                       text-[0.8125rem] text-ivory/85 transition-colors duration-500
                       hover:text-warm sm:min-w-0 sm:justify-start"
          >
            <Icon>
              <rect x="1.5" y="3" width="13" height="10" rx="1.2" stroke="currentColor" strokeWidth="1.3" />
              <path d="M2 4.2l6 4.3 6-4.3" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
            </Icon>
            <span className="hidden sm:inline">{DISTRICT_OFFICE.email}</span>
          </a>
        </div>

        {/* Flush to the right edge and full height, as on the department's
            own bar — it reads as a tab on the end of the strip rather than a
            button floating in it. */}
        <a
          href={CONTRIBUTE.href}
          target="_blank"
          rel="noopener noreferrer"
          className="label flex min-h-[38px] shrink-0 items-center self-stretch bg-turmeric
                     px-4 text-forest transition-colors duration-500 hover:bg-warm sm:px-7"
        >
          {CONTRIBUTE.label}
          <span className="sr-only"> to the department&rsquo;s website (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-turmeric"
    >
      {children}
    </svg>
  );
}

import { Fragment } from "react";

/**
 * Renders an assistant reply.
 *
 * LINK HOSTS ARE ALLOWLISTED. The assistant composes these links, partly from
 * data Google returns, and this is a government site — an assistant that can
 * emit arbitrary clickable links is an open redirect with extra steps. Only
 * Google Maps and our own paths render as links; anything else is shown as
 * plain text so the visitor can still see what was suggested.
 *
 * ── WHY THIS IS MORE THAN LINE BREAKS ───────────────────────────────────
 *
 * Replies used to render as one undifferentiated run of text with `<br>`
 * between lines. An itinerary is a list and a distance is a number, and both
 * were being read as prose. This turns `- ` lines into a real `<ul>`, blank
 * lines into separate paragraphs, and highlights measurements so the facts a
 * visitor actually scans for — how far, how long — are findable without
 * reading the sentence around them.
 *
 * It emits block elements, so its container must NOT be a `<p>`.
 */

const ALLOWED_HOSTS = new Set([
  "google.com",
  "www.google.com",
  "maps.google.com",
  "maps.app.goo.gl",
  "goo.gl",
]);

function isSafe(href: string): boolean {
  // Our own paths.
  if (href.startsWith("/")) return true;
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  if (!ALLOWED_HOSTS.has(url.hostname)) return false;
  // Only the maps surface on google.com, not search or anything else.
  if (url.hostname.endsWith("google.com") && !url.pathname.startsWith("/maps")) {
    return url.hostname === "maps.google.com";
  }
  return true;
}

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const BOLD = /\*\*([^*]+)\*\*/g;
/** `- item`, `* item`, `• item`, and `1. item`. */
const BULLET = /^\s*(?:[-*•]|\d+\.)\s+(.*)$/;

/**
 * Distances and durations — the two things a visitor scans a reply for.
 *
 * Deliberately narrow. A bare `m` for metres would fire inside ordinary
 * words, and highlighting visitor counts or years as well would leave every
 * reply speckled in gold: if everything is highlighted, nothing is. Ranges
 * like "40–60 minutes" are matched whole so the dash does not split the chip.
 */
const MEASURE =
  /\b\d+(?:[.,]\d+)?(?:\s*[–—-]\s*\d+(?:[.,]\d+)?)?\s*(?:km|kms|kilometres|kilometers|hours|hour|hrs|hr|minutes|minute|mins|min)\b/gi;

/** Highlight measurements inside a stretch of plain text. */
function withMeasure(text: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(MEASURE)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(
      <span
        key={`${keyBase}-m${at}`}
        className="rounded-[3px] bg-turmeric/20 px-1 py-px font-medium tabular-nums text-forest"
      >
        {m[0]}
      </span>,
    );
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Bold runs inside a plain-text stretch; everything else goes to measure. */
function withBold(text: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(BOLD)) {
    const at = m.index ?? 0;
    if (at > last) out.push(...withMeasure(text.slice(last, at), `${keyBase}-${at}p`));
    out.push(
      <strong key={`${keyBase}-b${at}`} className="font-semibold text-forest">
        {m[1]}
      </strong>,
    );
    last = at + m[0].length;
  }
  if (last < text.length) out.push(...withMeasure(text.slice(last), `${keyBase}-tail`));
  return out;
}

function renderLine(text: string, keyBase: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    const [full, label, href] = m;
    const at = m.index ?? 0;
    if (at > last) out.push(...withBold(text.slice(last, at), `${keyBase}-${at}p`));
    if (href && isSafe(href)) {
      out.push(
        <a
          key={`${keyBase}-${at}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-forest underline decoration-turmeric decoration-2 underline-offset-2 transition-colors hover:text-turmeric"
        >
          {/* The label is NOT run through bold or measure: a gold chip inside
              an underlined link reads as two controls sitting on top of each
              other. */}
          {label}
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M4 2h6v6M10 2L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </a>,
      );
    } else {
      // Not allowlisted — show the label, drop the link.
      out.push(label ?? full);
    }
    last = at + full.length;
  }
  if (last < text.length) out.push(...withBold(text.slice(last), `${keyBase}-tail`));
  return out;
}

type Block = { kind: "p"; lines: string[] } | { kind: "ul"; items: string[] };

/**
 * Group lines into paragraphs and lists.
 *
 * A blank line closes the open block. Consecutive plain lines stay in one
 * paragraph separated by `<br>`, because the model uses a single newline for
 * a deliberate break inside a thought and a blank line between thoughts.
 */
function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let open = true;
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      open = false;
      continue;
    }
    const bullet = line.match(BULLET);
    const last = blocks[blocks.length - 1];
    if (bullet) {
      if (open && last?.kind === "ul") last.items.push(bullet[1]);
      else blocks.push({ kind: "ul", items: [bullet[1]] });
    } else if (open && last?.kind === "p") {
      last.lines.push(line);
    } else {
      blocks.push({ kind: "p", lines: [line] });
    }
    open = true;
  }
  return blocks;
}

export function RichText({ text }: { text: string }) {
  const blocks = parseBlocks(text);
  return (
    <>
      {blocks.map((b, i) =>
        b.kind === "ul" ? (
          <ul key={i} className="my-3 space-y-2 first:mt-0 last:mb-0">
            {b.items.map((item, j) => (
              <li key={j} className="flex gap-2.5">
                {/* A turmeric rule rather than a disc: the same mark the rest
                    of the site uses for a list item. */}
                <span aria-hidden="true" className="mt-[0.62em] h-px w-2.5 shrink-0 bg-turmeric" />
                <span>{renderLine(item, `b${i}-${j}`)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={i} className="my-3 first:mt-0 last:mb-0">
            {b.lines.map((line, j) => (
              <Fragment key={j}>
                {renderLine(line, `b${i}-${j}`)}
                {j < b.lines.length - 1 && <br />}
              </Fragment>
            ))}
          </p>
        ),
      )}
    </>
  );
}

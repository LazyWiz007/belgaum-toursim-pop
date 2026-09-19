import { Fragment } from "react";

/**
 * Renders an assistant reply, turning markdown links into real anchors.
 *
 * LINK HOSTS ARE ALLOWLISTED. The assistant composes these links, partly from
 * data Google returns, and this is a government site — an assistant that can
 * emit arbitrary clickable links is an open redirect with extra steps. Only
 * Google Maps and our own paths render as links; anything else is shown as
 * plain text so the visitor can still see what was suggested.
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

/**
 * Links and bold — deliberately the only markdown we support.
 *
 * The model reaches for `**bold**` to head the days of an itinerary, and
 * without this those render as literal asterisks. Everything else stays
 * plain: this is a chat reply, not a document.
 */
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const BOLD = /\*\*([^*]+)\*\*/g;

/** Bold runs inside a plain-text stretch. */
function withBold(text: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(BOLD)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(
      <strong key={`${keyBase}-b${at}`} className="font-semibold text-forest">
        {m[1]}
      </strong>,
    );
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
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

export function RichText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {renderLine(line, `l${i}`)}
          {i < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </>
  );
}

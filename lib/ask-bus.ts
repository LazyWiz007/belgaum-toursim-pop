/**
 * A one-event bus so anything on the page can open Ask Belagavi, optionally
 * with a question already asked.
 *
 * A context provider would mean wrapping the whole tree and turning the page
 * into a client component for the sake of one button. A window event keeps
 * the assistant self-contained and the page a server component.
 */

const EVENT = "belagavi:ask";

export type AskRequest = { prompt?: string };

/** Open the assistant. With a prompt, it is asked immediately. */
export function openAsk(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<AskRequest>(EVENT, { detail: { prompt } }));
}

/** Subscribe. Returns an unsubscribe function. */
export function onAsk(handler: (req: AskRequest) => void) {
  if (typeof window === "undefined") return () => {};
  const listener = (e: Event) => handler((e as CustomEvent<AskRequest>).detail ?? {});
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

/** The question the hero's primary call to action asks on the visitor's behalf. */
export const ITINERARY_PROMPT = "Plan me an itinerary for Belagavi district";

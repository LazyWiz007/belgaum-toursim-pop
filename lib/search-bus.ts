/**
 * Opening search from anywhere, without threading a callback through the
 * tree. Same pattern as `lib/ask-bus.ts` — a window event keeps the search
 * dialog self-contained and the pages server components.
 */
const EVENT = "belagavi:search";

export function openSearch() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function onSearch(handler: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

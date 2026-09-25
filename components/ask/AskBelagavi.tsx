"use client";

import { useEffect, useId, useRef, useState } from "react";
import { sendMessage, isLive, RateLimited, type ChatMessage } from "@/lib/chat-transport";
import { onAsk } from "@/lib/ask-bus";
import { Pattern, PatternMask } from "@/components/ornament/Pattern";
import { UseMyLocation } from "./UseMyLocation";
import { RichText } from "./RichText";
import type { LatLng } from "@/lib/geo";

const SUGGESTIONS = [
  "Best time to visit Savadatti?",
  "Plan a 2-day trip",
  "Where do I eat Belagavi kunda?",
];

let counter = 0;
const nextId = () => `m${++counter}`;

/**
 * The Ask Belagavi assistant.
 *
 * Deliberately built as a working chat surface rather than a mockup: it owns
 * the message list, streams the assistant's reply token by token, and handles
 * the thinking and error states. The only thing missing is the model — see
 * lib/chat-transport.ts, which is the single seam the API route plugs into.
 *
 * Building the states now against a replayed stream costs nothing; retrofitting
 * them onto a disabled input later would mean throwing this away.
 */
export function AskBelagavi() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState<boolean | null>(null);
  // Held here only — never localStorage, never a cookie.
  const [location, setLocation] = useState<LatLng | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const askRef = useRef<((text: string) => void) | null>(null);

  // Esc closes; focus moves into the field on open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab" || !panelRef.current) return;

      // Keep tabbing inside the panel while it's open.
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => inputRef.current?.focus(), 240);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
    };
  }, [open]);

  // Ask the server whether a model is actually configured, so the header
  // can say so rather than guessing.
  useEffect(() => {
    let cancelled = false;
    isLive().then((v) => {
      if (!cancelled) setLive(v);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // The hero's call to action opens the panel and asks on the visitor's
  // behalf. Declared after `ask` is hoisted, so the handler can call it.
  useEffect(() => {
    return onAsk(({ prompt }) => {
      setOpen(true);
      if (prompt) {
        // Let the panel finish opening before the reply starts streaming,
        // otherwise the first tokens land while it is still sliding up.
        setTimeout(() => askRef.current?.(prompt), 320);
      }
    });
  }, []);

  // Follow the reply as it arrives.
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  async function ask(text: string) {
    const question = text.trim();
    if (!question || streaming) return;

    setError(null);
    setInput("");

    const userMsg: ChatMessage = { id: nextId(), role: "user", content: question };
    const replyId = nextId();
    const history = [...messages, userMsg];

    setMessages([...history, { id: replyId, role: "assistant", content: "" }]);
    setStreaming(true);

    try {
      const stream = await sendMessage(history, location);
      for await (const chunk of stream) {
        setMessages((prev) =>
          prev.map((m) => (m.id === replyId ? { ...m, content: m.content + chunk } : m)),
        );
      }
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== replyId));
      setError(
        err instanceof RateLimited
          ? `That's a lot of questions at once. Try again in ${err.retryAfter} seconds.`
          : "Something went wrong. Try that again?",
      );
    } finally {
      setStreaming(false);
    }
  }

  /**
   * `ask` is recreated each render and the open-event listener (above) fires
   * long after mount, so it needs the current one. Assigning during render
   * is a React violation — a render can be thrown away, and a ref written in
   * a discarded render is a real inconsistency. An effect runs only on
   * commits that actually happened.
   */
  useEffect(() => {
    askRef.current = ask;
  });

  const empty = messages.length === 0;

  return (
    <>
      {/* Collapsed pill */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open Ask Belagavi"
        aria-expanded={open}
        /* Gold, not forest. Forest text on turmeric measures 5.6:1, which
           clears AA for this label's size; ivory on turmeric would have been
           2:1, so the type had to flip with the fill. The ring goes forest
           for the same reason — a turmeric ring on a turmeric pill is not a
           ring. The shadow does the work the dark fill used to: this sits
           over the hero video, and gold on a bright sky needs separating
           from it. */
        className={[
          "group fixed bottom-5 right-5 z-[70] flex items-center gap-2.5 rounded-full",
          "bg-turmeric py-3 pl-3.5 pr-5 ring-1 ring-forest/20",
          "transition-all duration-500 hover:bg-warm hover:ring-forest/40 hover:pr-6",
          open ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100",
          "sm:bottom-7 sm:right-7",
        ].join(" ")}
        style={{
          transitionTimingFunction: "var(--ease-cine)",
          boxShadow: "0 8px 28px rgba(10,24,17,0.32), 0 1px 4px rgba(10,24,17,0.22)",
        }}
      >
        {/* Masked rather than drawn, so the ivory artwork takes the pill's
            forest ink instead of vanishing into the gold. */}
        <PatternMask
          name="mandala"
          className="h-6 w-6 shrink-0 text-forest/70 animate-[ornament-turn_18s_linear_infinite]"
        />
        <span className="label text-forest">Ask Belagavi</span>
      </button>

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        aria-hidden={!open}
        // Without `inert`, the closed panel's buttons and input stay in the
        // tab order — a keyboard user tabs into a dialog they can't see, and
        // it's inside an aria-hidden subtree, which is invalid besides.
        inert={!open}
        className={[
          "fixed bottom-0 right-0 z-[70] flex w-full flex-col overflow-hidden bg-ivory",
          "ring-1 ring-sandstone/40 transition-all duration-[600ms]",
          "h-[100svh] sm:h-[min(36rem,88svh)] sm:bottom-7 sm:right-7 sm:w-[24.5rem] sm:rounded-sm",
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-6 opacity-0",
        ].join(" ")}
        style={{ transitionTimingFunction: "var(--ease-cine)" }}
      >
        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-forest px-5 py-4">
          <Pattern
            name="lotus"
            opacity={0.1}
            className="pointer-events-none absolute -right-8 -top-10 w-40"
          />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <h2 id={titleId} className="font-serif text-2xl font-medium text-ivory">
                Ask Belagavi
              </h2>
              <p className="label mt-1 text-[0.625rem] text-warm">
                {live === null
                  ? "Your guide to the district"
                  : live
                    ? "Every tourist place in the district"
                    : "Preview — not yet connected"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Ask Belagavi"
              className="-mr-1 -mt-1 p-1.5 text-ivory/60 transition-colors hover:text-ivory"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
          </div>
        </div>

        {/* Log */}
        <div ref={logRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {empty && (
            <div>
              <p className="text-[1rem] font-normal leading-relaxed text-charcoal/80">
                Ask about anywhere in the district — when to go, what&rsquo;s there, how
                to reach it.
              </p>
              <div className="mt-5 flex flex-col items-start gap-2.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="group text-left"
                  >
                    <span className="text-[0.9375rem] font-medium text-forest/85 transition-colors duration-300 group-hover:text-forest">
                      {s}
                    </span>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 block h-px w-full origin-left scale-x-0 bg-turmeric transition-transform duration-500 group-hover:scale-x-100"
                      style={{ transitionTimingFunction: "var(--ease-cine)" }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <p
                key={m.id}
                className="ml-auto max-w-[85%] bg-forest/5 px-4 py-3 text-[0.9375rem] font-medium leading-relaxed text-charcoal"
              >
                {m.content}
              </p>
            ) : (
              <div key={m.id} className="max-w-[92%]">
                {/* A <div>, not a <p>: `RichText` emits paragraphs and lists,
                    and a <ul> inside a <p> is invalid — the browser closes
                    the <p> early and React reports a hydration mismatch. */}
                <div className="text-[0.9375rem] font-normal leading-relaxed text-charcoal/85">
                  <RichText text={m.content} />
                  {streaming && m.content === "" && (
                    <span className="inline-flex gap-1 align-middle">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="inline-block h-1 w-1 rounded-full bg-moss/60"
                          style={{
                            animation: "rise 900ms ease-in-out infinite alternate",
                            animationDelay: `${i * 140}ms`,
                          }}
                        />
                      ))}
                    </span>
                  )}
                  {streaming && m.content !== "" && (
                    <span className="ml-0.5 inline-block h-3.5 w-px translate-y-0.5 bg-turmeric" />
                  )}
                </div>
              </div>
            ),
          )}

          {error && (
            <p role="alert" className="text-[0.875rem] font-medium text-red-800/85">
              {error}
            </p>
          )}
        </div>

        {/* Composer */}
        <div className="shrink-0 border-t border-sandstone/35 px-5 pt-3">
          <UseMyLocation location={location} onChange={setLocation} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="shrink-0 px-5 pb-3.5 pt-2"
        >
          <div className="flex items-center gap-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={streaming}
              placeholder="Ask about a place…"
              inputMode="text"
              enterKeyHint="send"
              autoComplete="off"
              aria-label="Ask a question about Belagavi"
              className="min-w-0 flex-1 bg-transparent text-[0.9375rem] font-normal text-charcoal placeholder:text-charcoal/45 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={streaming || input.trim() === ""}
              aria-label="Send"
              className="-mr-2 flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center text-turmeric transition-opacity disabled:opacity-25"
            >
              <svg width="15" height="10" viewBox="0 0 13 9" fill="none" aria-hidden="true">
                <path d="M8.5 1L12 4.5L8.5 8M12 4.5H0" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

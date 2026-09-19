/**
 * What this page cannot yet say, and why.
 *
 * The department's 2024 list is the only source we have, and it contains no
 * opening hours, no entry fees, no transport timetables, no accommodation
 * and no festival dates. The project rule is that nothing may be invented
 * (CLAUDE.md §3), so pages that need those facts show this instead of
 * plausible filler.
 *
 * Written to be read by the department as much as by a visitor: each item is
 * a specific request, so the block doubles as the brief for what to send us.
 * An empty page says "unfinished"; this says "unanswered", which is true and
 * more useful.
 */
export function ToBeConfirmed({ items }: { items: string[] }) {
  return (
    <aside className="border-l-2 border-sandstone/60 pl-5 sm:pl-6">
      <p className="label text-sandstone">To be confirmed with the Department</p>
      <p className="mt-4 max-w-2xl leading-relaxed text-charcoal/80">
        We publish only what the Department of Tourism&rsquo;s own list records.
        It does not cover the following, so rather than estimate, we have left
        it out and asked:
      </p>
      <ul className="mt-5 max-w-2xl space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 leading-relaxed text-charcoal/75">
            <span aria-hidden="true" className="mt-[0.6em] h-px w-4 shrink-0 bg-turmeric" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/**
 * Reading a LIST message.
 *
 * A few catalogue entries are arrays rather than strings — the Plan pages'
 * `confirm` bullets, the heritage band's script lines, a publication's contents
 * — and next-intl serves those through `t.raw(key)`, which is typed loosely
 * because it can return anything the JSON held.
 *
 * Every call site used to cast blindly with `as string[]`. That is exactly the
 * shape of a bug that already happened once: `npm run translate` rebuilt lists
 * as `{"0": …, "1": …}` objects, and a blind cast turns that into
 * `.map is not a function` thrown from inside a component, naming neither the
 * key nor the file. Checking here names the key instead.
 *
 * It throws rather than degrading. These lists are the department's outstanding
 * questions and a publication's contents; rendering nothing where a list of
 * commitments should be is worse than failing the build that produced it.
 */
export function messageList(raw: unknown, key: string): string[] {
  if (Array.isArray(raw) && raw.every((item) => typeof item === "string")) {
    return raw;
  }
  const saw = Array.isArray(raw)
    ? "an array containing a non-string"
    : raw === undefined
      ? "nothing"
      : `a ${typeof raw}`;
  throw new Error(
    `Message "${key}" must be a list of strings — got ${saw}. ` +
      `If this followed a translation run, check that messages/*.json still ` +
      `has an array here and not an object (see scripts/lib/message-tree.mjs).`,
  );
}

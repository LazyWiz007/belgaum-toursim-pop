/**
 * Walking and rebuilding a next-intl message catalogue.
 *
 * Shared by `scripts/check-i18n.mjs` and `scripts/translate.mjs`, which used to
 * carry their own copies and disagreed about the one case that matters.
 *
 * ── LISTS ARE THE AWKWARD CASE ──────────────────────────────────────────
 *
 * A catalogue leaf is normally a string, but a few messages are arrays — the
 * Plan pages' `confirm` bullets, the heritage band's script lines — which
 * next-intl serves whole through `t.raw(key)`. That gives the two callers
 * different needs, so there are two flatteners:
 *
 *  - `flattenMessages` treats a list as ONE leaf. That is the key a component
 *    can actually ask for; `planPages.best-time.confirm.0` is not.
 *  - `flattenStrings` descends into a list. Translation happens per sentence,
 *    so each element has to be its own job.
 *
 * `nest` rebuilds against the English shape and must put a list back as an
 * ARRAY. Rebuilding it as `{"0": …, "1": …}` is not a cosmetic difference:
 * `t.raw()` would hand a component an object, and `.map()` on it throws.
 */

/** Leaves are strings and whole lists — the keys `t()` and `t.raw()` accept. */
export function flattenMessages(node, trail = []) {
  return Object.entries(node).flatMap(([k, v]) =>
    typeof v === "string" || Array.isArray(v)
      ? [[...trail, k].join(".")]
      : flattenMessages(v, [...trail, k]),
  );
}

/** Every individual string, list elements included, as `[key, text]`. */
export function flattenStrings(node, trail = []) {
  return Object.entries(node).flatMap(([k, v]) => {
    const path = [...trail, k];
    if (typeof v === "string") return [[path.join("."), v]];
    return flattenStrings(v, path);
  });
}

/**
 * Rebuild `[key, text]` pairs into the shape of `shape`, dropping anything
 * absent.
 *
 * A list is all-or-nothing: a partially translated list would renumber the
 * bullets that follow the gap, so it is omitted entirely rather than emitted
 * short. For a locale that is actually live, `check-i18n` requires every key,
 * so nothing can be missing there anyway.
 */
export function nest(pairs, shape) {
  const flat = pairs instanceof Map ? pairs : new Map(pairs);

  const build = (node, trail) => {
    if (Array.isArray(node)) {
      const out = node.map((_, i) => flat.get([...trail, i].join(".")));
      return out.every((v) => v !== undefined) ? out : undefined;
    }

    const out = {};
    for (const [k, v] of Object.entries(node)) {
      const path = [...trail, k];
      if (typeof v === "string") {
        const hit = flat.get(path.join("."));
        if (hit !== undefined) out[k] = hit;
      } else {
        const child = build(v, path);
        const filled = Array.isArray(child) ? child.length > 0 : child && Object.keys(child).length > 0;
        if (filled) out[k] = child;
      }
    }
    return out;
  };

  return build(shape, []);
}

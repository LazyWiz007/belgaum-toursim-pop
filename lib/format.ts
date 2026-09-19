/**
 * Visitor counts, in the units the audience actually uses.
 *
 * The first cut divided by 1,000 and appended "K", which is fine up to about
 * a lakh and then falls apart: Chinchali's 20,03,000 visitors rendered as
 * "2003K", which nobody reads as two million and which was live on the
 * homepage's Temples carousel.
 *
 * This is a Karnataka government tourism site and the full figures are
 * already printed with `toLocaleString("en-IN")` (2,60,64,480), so the
 * compact form uses the same system: thousands, then lakh, then crore.
 */
export function compactVisitors(n: number): string {
  if (n >= 10_000_000) {
    const cr = n / 10_000_000;
    return `${cr >= 10 ? Math.round(cr) : cr.toFixed(1)} crore`;
  }
  if (n >= 100_000) {
    const lakh = n / 100_000;
    return `${lakh >= 10 ? Math.round(lakh) : lakh.toFixed(1)} lakh`;
  }
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

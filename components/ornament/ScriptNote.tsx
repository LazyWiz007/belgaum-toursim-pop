/**
 * The handwritten-looking annotations in the layout.
 *
 * Set in Cormorant italic at a slight rotation rather than a script face. The
 * brand carries exactly two fonts — adding a third for four short phrases
 * would be a real change to the design system, not a detail, and Cormorant's
 * italic already has the annotated, marginal quality these need.
 */
export function ScriptNote({
  lines,
  className = "",
  tone = "ivory",
}: {
  lines: string[];
  className?: string;
  tone?: "ivory" | "moss";
}) {
  return (
    <p
      aria-hidden="true"
      className={`pointer-events-none select-none font-serif italic leading-[1.25] ${
        tone === "ivory" ? "text-ivory/75" : "text-moss/70"
      } ${className}`}
      style={{
        transform: "rotate(-4deg)",
        textShadow: tone === "ivory" ? "0 1px 14px rgba(12,28,20,0.6)" : undefined,
      }}
    >
      {lines.map((line, i) => (
        <span key={i} className="block">
          {line}
        </span>
      ))}
    </p>
  );
}

import type { PlanEntry } from "@/content/plan";

/**
 * Line icons for the Plan Your Trip entries.
 *
 * Drawn at 1.5 stroke rather than the hairline weight the first pass used —
 * thin strokes disappear at this size, the same problem the type had.
 */
const PATHS: Record<PlanEntry["icon"], React.ReactNode> = {
  plane: (
    <path d="M2 13.5l20-7.5-6.5 16-3.5-6.5L2 13.5z" strokeLinejoin="round" strokeLinecap="round" />
  ),
  bed: (
    <>
      <path d="M2 18v-9M2 18h20M22 18v-6a3 3 0 00-3-3H10v6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6.5" cy="11.5" r="2" />
    </>
  ),
  bus: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2.5" />
      <path d="M3 10h18M7 20v-2M17 20v-2" strokeLinecap="round" />
      <circle cx="7.5" cy="13.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="13.5" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path
        d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7"
        strokeLinecap="round"
      />
    </>
  ),
  map: (
    <>
      <path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4z" strokeLinejoin="round" />
      <path d="M9 4v13M15 6.5v13" />
    </>
  ),
};

export function PlanIcon({ name }: { name: PlanEntry["icon"] }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

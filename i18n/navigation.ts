import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * Locale-aware navigation exports (typed by `routing`).
 *
 * Unused while there is a single locale — plain `href="/explore"` renders
 * the identical URL. They become load-bearing in Phase 2: on a `/kn` page
 * a plain href would silently lead back to English, so every internal link
 * must switch to these. The seam exists from day one so that change is a
 * mechanical import swap, not a restructure.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);

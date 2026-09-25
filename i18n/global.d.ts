import { routing } from "./routing";
import en from "../messages/en.json";

/**
 * Makes `tsc` check every message key: `t("explore.heading")` with no such
 * key, or a namespace that does not exist, is a type error, not a runtime
 * blank. `en.json` is the source of truth for the shape — every locale file
 * must match it exactly, so a missing Kannada key is also a compile error.
 *
 * ⚠️ **The two imports below are load-bearing and fail silently.** They were
 * written as `./i18n/routing` and `./messages/en.json` — correct from the
 * repo root, but this file lives inside `i18n/`, so both resolved to nothing.
 * `tsconfig.json` sets `skipLibCheck: true`, which suppresses errors in
 * declaration files, so `tsc` exited 0 while `Messages` was an error type and
 * **not one message key was actually checked**. Nothing failed; the guarantee
 * simply was not there.
 *
 * If a deliberately bogus key ever stops being a type error, suspect these
 * two lines first. `npm run check:i18n` verifies every key independently of
 * the type system for exactly that reason.
 */
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof en;
  }
}

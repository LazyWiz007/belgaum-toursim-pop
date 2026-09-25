import { routing } from "./i18n/routing";
import en from "./messages/en.json";

/**
 * Makes `tsc` check every message key: `t("explore.heading")` with no such
 * key, or a namespace that does not exist, is a type error, not a runtime
 * blank. `en.json` is the source of truth for the shape — every locale file
 * must match it exactly, so a missing Kannada key is also a compile error.
 */
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof en;
  }
}

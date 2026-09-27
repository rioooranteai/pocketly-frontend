import type { Locale } from "@/lib/i18n/config";
import type { id } from "@/lib/i18n/messages/id";

// Types `useTranslations` / `createTranslator`: unknown keys and missing
// ICU arguments are compile errors.
declare module "use-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof id;
  }
}

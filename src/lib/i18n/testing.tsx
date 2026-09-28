import { render, type RenderOptions } from "@testing-library/react";
import { IntlProvider } from "use-intl";

import { DEFAULT_LOCALE, getTimeZone, type Locale } from "@/lib/i18n/config";
import { MESSAGES } from "@/lib/i18n/translator";

/** Testing Library's `render` inside the app's translations (tests only). */
export function renderWithIntl(
  ui: React.ReactElement,
  {
    locale = DEFAULT_LOCALE,
    ...options
  }: RenderOptions & { locale?: Locale } = {}
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <IntlProvider
        locale={locale}
        messages={MESSAGES[locale]}
        timeZone={getTimeZone()}
      >
        {children}
      </IntlProvider>
    ),
    ...options,
  });
}

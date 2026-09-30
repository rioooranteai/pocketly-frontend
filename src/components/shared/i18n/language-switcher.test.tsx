import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTranslations } from "use-intl";
import { afterEach, describe, expect, it } from "vitest";

import { I18nProvider } from "@/components/shared/providers/i18n-provider";
import { LanguageSwitcher } from "@/components/shared/i18n/language-switcher";
import { STORAGE_KEYS } from "@/lib/constants";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { useLocaleStore } from "@/stores/locale-store";

function Greeting() {
  const t = useTranslations("common");
  return <p>{t("tryAgain")}</p>;
}

afterEach(() => {
  useLocaleStore.setState({ locale: DEFAULT_LOCALE });
});

describe("LanguageSwitcher", () => {
  it("switches the UI language, <html lang> and the saved choice", async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider>
        <LanguageSwitcher />
        <Greeting />
      </I18nProvider>
    );

    expect(screen.getByText("Coba lagi")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Bahasa Indonesia" })
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "English" }));

    expect(screen.getByText("Try again")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(document.documentElement.lang).toBe("en");
    expect(localStorage.getItem(STORAGE_KEYS.LOCALE)).toContain('"en"');
  });
});

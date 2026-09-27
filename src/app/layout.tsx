import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { Providers } from "@/app/providers";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
  display: "swap",
});

// No `title` here: the UI language is only known in the browser, so each
// page renders a translated <DocumentTitle> instead.
export const metadata: Metadata = {
  description: "Track your expenses with AI-powered insights",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // I18nProvider updates `lang` once the saved language is read.
    <html lang={DEFAULT_LOCALE} className={roboto.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

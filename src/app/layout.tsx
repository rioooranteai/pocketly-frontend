import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import { Providers } from "@/app/providers";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import "./globals.css";

// Trying Google Sans in place of Roboto (2026-09-30). A variable font, so
// every weight the UI uses (400–700) comes from one file.
const googleSans = Google_Sans({
  subsets: ["latin"],
  variable: "--font-google-sans",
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
    <html lang={DEFAULT_LOCALE} className={googleSans.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

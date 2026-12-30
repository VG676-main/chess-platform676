import type { Metadata } from "next";
import { Literata, Manrope } from "next/font/google";
import { AppearanceProvider } from "@/components/customize/AppearanceProvider";
import { AppChrome } from "@/components/layout/AppChrome";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
});

const literata = Literata({
  subsets: ["latin", "cyrillic"],
  variable: "--font-literata",
});

export const metadata: Metadata = {
  title: {
    default: "Larpchess — шахматная платформа",
    template: "%s · Larpchess",
  },
  description: "Шахматная платформа Larpchess: аккаунты, профили и доска.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${manrope.variable} ${literata.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AppearanceProvider>
          <AppChrome>{children}</AppChrome>
        </AppearanceProvider>
      </body>
    </html>
  );
}

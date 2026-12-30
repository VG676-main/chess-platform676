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
      <head>
        <meta property="og:title" content="Larpchess" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className="flex min-h-full flex-col">
        <AppearanceProvider>
          <AppChrome>{children}</AppChrome>
        </AppearanceProvider>
      </body>
    </html>
  );
}

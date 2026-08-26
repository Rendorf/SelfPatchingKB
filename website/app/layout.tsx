import type { Metadata } from "next";
import { YandexMetrica } from "./components/YandexMetrica";
import { LocaleProvider } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Self-Patching — Awareness and Development",
    template: "%s · Self-Patching",
  },
  description:
    "A practical framework and open knowledge base for Physical, Intellectual, and Existential Awareness.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
  },
  openGraph: {
    title: "Self-Patching",
    description:
      "An approach to awareness and development — explore the framework and its open knowledge base.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Self-Patching — An Approach to Awareness and Development" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Self-Patching",
    description: "An approach to awareness and development.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <LocaleProvider>
          {children}
          <YandexMetrica />
        </LocaleProvider>
      </body>
    </html>
  );
}

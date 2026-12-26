import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { defaultLocale, pageTitle, profile, siteUrl } from "@/content/portfolio";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

const title = pageTitle[defaultLocale];
const description = profile.pitch[defaultLocale];

// The preview image is src/app/opengraph-image.jpg.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  title,
  description,
  authors: [{ name: profile.name, url: profile.github }],
  openGraph: {
    type: "website",
    url: "/",
    locale: "fr_FR",
    alternateLocale: "en_US",
    siteName: profile.name,
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#0b1730", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={defaultLocale} className={`${bricolage.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}

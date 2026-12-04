import type { Metadata, Viewport } from "next";
import {
  Cinzel_Decorative,
  Cormorant_Garamond,
  Montserrat,
  Amiri,
} from "next/font/google";
import "./globals.css";

const display = Cinzel_Decorative({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-display",
});

const body = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-body",
});

const sans = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
});

const arabic = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-arabic",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#71588F",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Mustopha & Iman — #MOSOPE'27",
  description:
    "Aqd & Waleematun-Nikaah Notification between Mustopha (Abū Chioma) & Īmān (Umm Umaymah) · 30th January, 2027.",
  openGraph: {
    title: "Mustopha & Iman — #MOSOPE'27",
    description:
      "Aqd & Waleematun-Nikaah Notification · Saturday, 30th January, 2027.",
    type: "website",
    images: [
      {
        url: "/images/iv-updated.jpg",
        width: 604,
        height: 854,
        alt: "Mustopha & Īmān — #MOSOPE'27 Wedding Invitation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mustopha & Iman — #MOSOPE'27",
    description:
      "Aqd & Waleematun-Nikaah Notification · Saturday, 30th January, 2027.",
    images: ["/images/iv-updated.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${sans.variable} ${arabic.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-porcelain text-berry font-body antialiased">
        {children}
      </body>
    </html>
  );
}

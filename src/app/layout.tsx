import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const gabarito = Gabarito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-gabarito",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FCE7F3",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL || "https://viwash-headlesscms.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "viwash — Urus cucian semudah balas chat",
    template: "%s",
  },
  description:
    "Pesan laundry kiloan atau satuan, cek estimasi biaya, dan pantau status cucian secara real-time dalam satu tempat.",
  keywords: [
    "viwash",
    "laundry",
    "manajemen laundry",
    "laundry kiloan",
    "laundry satuan",
    "status cucian",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: appUrl,
    siteName: "viwash",
    title: "viwash — Urus cucian semudah balas chat",
    description:
      "Pesan laundry kiloan atau satuan, cek estimasi biaya, dan pantau status cucian secara real-time dalam satu tempat.",
  },
  twitter: {
    card: "summary_large_image",
    title: "viwash — Urus cucian semudah balas chat",
    description:
      "Pesan laundry kiloan atau satuan, cek estimasi biaya, dan pantau status cucian dalam satu tempat.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={gabarito.variable}>
      <body className="min-h-screen font-sans antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}

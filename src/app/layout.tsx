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
  themeColor: "#0f5f52",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "viwash — Sistem Manajemen Laundry",
  description:
    "Pesanan kiloan atau satuan, estimasi biaya, dan status dalam satu tempat.",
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

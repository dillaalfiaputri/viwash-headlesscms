import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "ViWash — Sistem Manajemen Laundry Serverless",
  description:
    "Aplikasi manajemen operasional laundry berbasis Next.js 16, Supabase, Zod, dan Framer Motion (UTS Milestone 1).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}

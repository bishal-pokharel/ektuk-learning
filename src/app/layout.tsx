import type { Metadata } from "next";
import { Anek_Devanagari, Mukta } from "next/font/google";
import "./globals.css";

const mukta = Mukta({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "700"],
  variable: "--font-mukta",
});

const anek = Anek_Devanagari({
  subsets: ["latin", "devanagari"],
  weight: ["700"],
  variable: "--font-anek",
});

export const metadata: Metadata = {
  title: "EkTuk",
  description: "Short stories from Nepal, with exercises and scores.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mukta.variable} ${anek.variable}`}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-ink">{children}</body>
    </html>
  );
}
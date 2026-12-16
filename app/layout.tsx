import type { Metadata } from "next";
import { Albert_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display" });
const body = Albert_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body-next" });

export const metadata: Metadata = {
  title: "StudioSpark AI — YouTube Idea Machine",
  description: "Turn a song or film concept into titles, description, hashtags, SEO tags, thumbnail concepts, and a social caption.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}

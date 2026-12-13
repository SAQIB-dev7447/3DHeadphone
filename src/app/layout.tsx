import type { Metadata } from "next";
import { Syne, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "FYNITE ECHO — Hear Beyond Limits",
  description:
    "Interactive 3D acoustic showcase for FYNITE ECHO flagship wireless studio headphones. Adaptive Noise Cancelling, Premium Memory Foam, Hi-Res Spatial Audio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link
          rel="preload"
          href="/models/OIP.glb"
          as="fetch"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#f97316] selection:text-white">
        {children}
      </body>
    </html>
  );
}

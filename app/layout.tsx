import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "OffshoreMATE - Rotation Schedule Tracker",
  description: "The ultimate rotation schedule tracker for maritime and offshore workers. Visualize your work cycles, plan ahead, and never lose track of your schedule again.",
  keywords: ["offshore", "maritime", "rotation", "schedule", "tracker", "rig", "work", "calendar"],
  authors: [{ name: "OffshoreMATE Team" }],
  viewport: "width=device-width, initial-scale=1",
  themeColor: "#1e40af",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

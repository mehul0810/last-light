import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Last Light · Story Campaign",
  description: "A private first-person survival campaign through twelve chapters, with story checkpoints and survivor records.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

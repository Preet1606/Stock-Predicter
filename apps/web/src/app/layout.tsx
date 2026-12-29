import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NSE AI Stock Research Desk",
  description: "Calm research desk for Indian equities (NSE). Local sample-data mode.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

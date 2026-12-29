import type { Metadata } from "next";
import "./globals.css";
import { DeskProvider } from "@/lib/deskStore";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "NSE AI Stock Research Desk",
  description: "Calm research desk for Indian equities (NSE). Phase 2 sample-data preview.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <DeskProvider>
          <AppShell>{children}</AppShell>
        </DeskProvider>
      </body>
    </html>
  );
}

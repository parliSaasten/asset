import type { Metadata } from "next";
import { ActionToastProvider } from "@/components/action-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "AssetFlow — Office Asset Management",
  description: "Modern office asset lifecycle management.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <ActionToastProvider>{children}</ActionToastProvider>
      </body>
    </html>
  );
}

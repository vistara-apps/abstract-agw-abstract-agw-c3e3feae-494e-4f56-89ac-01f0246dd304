import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Perpetual Pulse - Copy Trading Platform",
  description: "Unlocking Perpetual DEX Profits: Copy Top Traders, Secure Your Capital",
  keywords: ["perpetual", "dex", "copy trading", "abstract", "blockchain"],
  openGraph: {
    title: "Perpetual Pulse",
    description: "Copy top perpetual DEX traders with automated risk management",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

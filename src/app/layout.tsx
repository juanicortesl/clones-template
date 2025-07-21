import type { Metadata } from "next";
import { Inconsolata } from "next/font/google";
import { memo } from "react";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import "./globals.css";
import { NextLayout } from "@/lib/types/next";

const inconsolata = Inconsolata({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inconsolata",
});

export const metadata: Metadata = {
  title: "Matrices - Training Environments for LLM Agents",
  description:
    "Training environments for multimodal LLM-based agents on realistic computer use tasks.",
  icons: {
    icon: "/favicon-dev.png",
  },
};

const RootLayout: NextLayout = memo(function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inconsolata.variable}`}>
      <body className="font-sans antialiased">
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  );
});

export default RootLayout;

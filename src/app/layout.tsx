import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "BizFlow AI - AI-Based Business Process Analyzer for UMKM",
  description:
    "BizFlow AI membantu UMKM menganalisis proses bisnis secara otomatis dan memberikan rekomendasi perbaikan yang actionable berbasis AI.",
  keywords: [
    "UMKM",
    "business analysis",
    "AI",
    "machine learning",
    "business process",
    "Indonesia",
  ],
  authors: [{ name: "BizFlow AI Team" }],
  openGraph: {
    title: "BizFlow AI - AI-Based Business Process Analyzer",
    description:
      "Analisis bisnis UMKM berbasis AI dengan rekomendasi actionable",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}


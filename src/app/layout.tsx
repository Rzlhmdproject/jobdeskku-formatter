import type { Metadata } from "next";
import { Inter, Roboto_Condensed } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

// Crisp condensed sans fallback so "Arial Narrow" visually looks condensed on every OS/browser
const robotoCondensed = Roboto_Condensed({
  subsets: ["latin"],
  variable: "--font-condensed",
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Jobdeskku — Studio Deskripsi Jabatan Standar Perusahaan",
  description:
    "Studio modern untuk menyusun Deskripsi Jabatan resmi berformat Arial Narrow 12 pt dengan cetak miring istilah bahasa Inggris, ekspor DOCX presisi, dan Print PDF.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${robotoCondensed.variable}`}>
      <body className="font-sans antialiased text-[#111827] bg-[#ECEEF2] selection:bg-indigo-100 selection:text-indigo-900">
        {children}
      </body>
    </html>
  );
}

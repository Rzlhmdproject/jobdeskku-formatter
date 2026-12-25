import type { Metadata } from "next";
import { Inter, Roboto_Condensed } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700", "800"],
});

const robotoCondensed = Roboto_Condensed({
  subsets: ["latin"],
  variable: "--font-condensed",
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Jobdeskku Formatter — Warm Spatial OD Studio",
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
      <body className="font-sans antialiased text-[#F7F5EE] selection:bg-[#F7F5E8] selection:text-[#1C1B18]">
        {children}
      </body>
    </html>
  );
}

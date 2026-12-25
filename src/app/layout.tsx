import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Jobdeskku Formatter — Penyusun Deskripsi Jabatan Standar Perusahaan",
  description:
    "Ruang kerja Organization Development untuk menyusun Deskripsi Jabatan resmi sesuai template perusahaan, lengkap dengan inline editing, export DOCX, dan Print PDF.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="font-sans antialiased text-[#0F172A] bg-[#F4F5F7] selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}

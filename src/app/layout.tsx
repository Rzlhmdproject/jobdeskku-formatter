import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Jobdeskku Formatter — Penyusun Deskripsi Jabatan Standar OD",
  description:
    "Aplikasi web untuk menyusun ulang file mentah Job Analysis menjadi dokumen Deskripsi Jabatan (Job Description) resmi perusahaan siap export DOCX dan PDF.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${inter.variable}`}
    >
      <body className="font-sans antialiased text-[#F8FAFC] selection:bg-blue-500/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}

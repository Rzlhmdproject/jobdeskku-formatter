# Jobdeskku Formatter

Aplikasi web berbasis **Next.js 14 (App Router)**, **Tailwind CSS**, dan **Gemini API** untuk menyusun ulang file mentah *Job Analysis* menjadi dokumen **Deskripsi Jabatan (Job Description)** resmi standar Organization Development (OD), lengkap dengan *inline editing*, ekspor **DOCX (.docx)** berformat A4 dengan *vertical merge* pada kolom Kategori, serta **Print / Save PDF**.

## Fitur Utama

- **Dark Glassmorphism Dashboard (3 Kolom)**: Tema deep navy / midnight blue (`#0B1020` – `#111936`) dengan aksen glow biru elektrik (`#3B82F6` / `#4F8CFF`), sidebar kompak, area kerja utama, dan utility panel kanan.
- **Ekstraksi File Mentah di Client-Side**: Mendukung unggahan `.docx` (`mammoth`), `.pdf` (`pdfjs-dist`), `.txt`, serta input tempel teks manual.
- **Integrasi Gemini API (`/api/generate`)**: System instruction OD profesional dengan output JSON tervalidasi, otomatis menjaga 3 poin baku penutup Tugas Utama, poin LPJ mingguan pada Laporan, standar fisik & mental, hard skill Ms. Office, serta bagian Wewenang khusus `Leader ke atas`.
- **Inline Editing**: Seluruh bagian dokumen hasil generate dapat diedit langsung sebelum diekspor.
- **Export Dokumen Resmi A4 (Latar Putih)**:
  - Unduh `.docx` menggunakan library `docx` dengan tabel bernomor Identitas Jabatan, tabel 3 kolom Tugas & Tanggung Jawab (*vertical merge* kolom Kategori), Wewenang kondisional, Kualifikasi & Kompetensi, dan Blok Tanda Tangan.
  - Print / Save PDF dengan stylesheet `@media print` A4 bersih berlatar putih.
- **Manajemen Lokal (`localStorage`)**: Riwayat Dokumen, Template Perusahaan, Pengesahan (edit penanda tangan default Arleni & Yuke Santoso), dan Settings.
- **Tombol "Isi Contoh"**: Memuat data dummy *E-Commerce Manager* agar aplikasi dapat langsung diuji coba tanpa API key maupun upload file.

## Menjalankan di Lokal

1. Ekstrak folder proyek dan masuk ke direktori:
   ```bash
   cd jobdeskku-formatter
   npm install
   ```
2. Salin `.env.example` menjadi `.env.local` lalu masukkan API key Gemini Anda:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. Jalankan server development:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Deploy ke GitHub & Vercel

1. Inisialisasi git dan push ke repositori GitHub Anda:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Jobdeskku Formatter"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
2. Buka [Vercel](https://vercel.com/), klik **Add New → Project**, lalu impor repositori GitHub tersebut.
3. Pada bagian **Environment Variables**, tambahkan:
   - `GEMINI_API_KEY`: API key dari Google AI Studio
   - `GEMINI_MODEL` *(opsional)*: `gemini-2.5-flash`
4. Klik **Deploy**.

## Struktur Proyek

```
src/
├── app/
│   ├── api/generate/route.ts   # Endpoint server-side Gemini API (output JSON)
│   ├── globals.css             # Dark glassmorphism + aturan @media print A4
│   ├── layout.tsx              # Font Inter & Plus Jakarta Sans
│   └── page.tsx                # Entry point
├── components/
│   ├── views/                  # HistoryView, TemplatesView, ApprovalView, SettingsView
│   ├── DocumentPreview.tsx     # Stacked glass cards dengan inline editing
│   ├── JobdeskApp.tsx          # Orchestrator 3 kolom
│   ├── MetadataBar.tsx         # Bar input kapsul + tombol Generate Dokumen
│   ├── PrintDocument.tsx       # Layout resmi A4 putih untuk Print / Save PDF
│   ├── Sidebar.tsx             # Sidebar navigasi kompak + logo Jobdeskku
│   ├── Toast.tsx               # Notifikasi non-blocking
│   └── UtilityPanel.tsx        # Panel kanan: Catatan, Upload File, Siap Export
├── lib/
│   ├── constants.ts            # System prompt Gemini, default template, & dummy E-Commerce Manager
│   ├── docxExport.ts           # Generator .docx A4 dengan vertical merge
│   ├── fileParser.ts           # Ekstraksi teks client-side (.docx, .pdf, .txt)
│   └── storage.ts              # Helper localStorage
└── types/
    └── jobdesk.ts              # Definisi tipe TypeScript
```

## Validasi Kode

```bash
npm run typecheck
npm run lint
npm run build
```

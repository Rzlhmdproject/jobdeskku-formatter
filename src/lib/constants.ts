import type {
  AppSettings,
  ApprovalConfig,
  CompanyTemplate,
  JobdeskData,
  JobdeskMetadata,
  JobdeskNotes,
} from "@/types/jobdesk";

export const STANDARD_TUGAS_UTAMA_CLOSING: readonly string[] = [
  "Bertanggung jawab atas rahasia perusahaan.",
  "Menjaga kebersihan dan kerapian pada area kerjanya masing – masing.",
  "Mematuhi dan melaksanakan setiap perintah kerja (tugas) yang diberikan oleh atasan dengan baik dan benar.",
];

export const STANDARD_FISIK_MENTAL = "Sehat jasmani dan rohani";

export const STANDARD_HARD_SKILL_MS_OFFICE =
  "Mampu mengoperasikan Ms. Office (Microsoft Word, Microsoft Excel, dan Microsoft Powerpoint)";

export function getStandardLpjClosing(atasanLangsung?: string): string {
  const target =
    atasanLangsung && atasanLangsung.trim().length > 0
      ? atasanLangsung.trim()
      : "Chief Executive Officer (CEO)";
  return `Membuat dan menyerahkan Laporan Pertanggungjawaban (LPJ) kepada ${target} setiap minggunya.`;
}

export const GEMINI_SYSTEM_INSTRUCTION = `Kamu adalah spesialis Organization Development (OD) profesional. Tugasmu adalah menyusun ulang isi file mentah Job Analysis/Jobdesk menjadi dokumen Deskripsi Jabatan (Job Description) standar perusahaan dalam bahasa Indonesia formal, efektif, lugas, dan sesuai bahasa dokumen HR/Jobdesk.

ATURAN WAJIB:
1. Gunakan kalimat efektif: langsung ke inti pekerjaan, diawali kata kerja aktif operasional (contoh: Menyusun, Mengelola, Mengawasi, Merencanakan, Menganalisis, Memantau, Memastikan, Mengoordinasikan, Bertanggung jawab dalam, Membuat dan menyerahkan).
2. Jangan mengarang tugas di luar konteks file mentah. Pecah poin yang terlalu panjang atau mengandung lebih dari satu fungsi ke kategori yang sesuai.
3. Kelompokkan seluruh poin Tanggung Jawab menjadi tepat 3 kategori:
  - 'tugas_utama': Seluruh aktivitas inti, strategis, operasional, dan koordinasi posisi tersebut. WAJIB selalu akhiri array ini dengan tepat 3 poin baku berikut (jangan ubah kalimatnya):
     1) 'Bertanggung jawab atas rahasia perusahaan.'
     2) 'Menjaga kebersihan dan kerapian pada area kerjanya masing – masing.'
     3) 'Mematuhi dan melaksanakan setiap perintah kerja (tugas) yang diberikan oleh atasan dengan baik dan benar.'
  - 'administrasi': Poin yang berkaitan dengan akurasi data, kelengkapan dokumen/informasi, arsip, katalog, atau administrasi pendukung. Awali dengan 'Bertanggung jawab dalam ...' bila sesuai konteks.
  - 'laporan': Poin yang berkaitan dengan penyusunan dan penyampaian laporan berkala. WAJIB selalu akhiri array ini dengan poin baku:
     'Membuat dan menyerahkan Laporan Pertanggungjawaban (LPJ) kepada [Atasan Langsung / Chief Executive Officer (CEO) sesuai input] setiap minggunya.'
4. Jika file mentah tidak menuliskan tugas administrasi secara eksplisit, ekstrak aspek pengelolaan/akurasi data, informasi, atau dokumen dari tugas yang ada ke kategori 'administrasi' tanpa mengarang pekerjaan baru di luar konteks posisi.
5. Untuk 'wewenang': isi hanya jika Level Jabatan = 'Leader ke atas'. Jika 'Staff / Non-Leader', kembalikan array kosong [].
6. Untuk 'kualifikasi':
  - 'standar_fisik_mental': selalu berisi 'Sehat jasmani dan rohani'
  - 'hard_skill': wajib selalu menyertakan 'Mampu mengoperasikan Ms. Office (Microsoft Word, Microsoft Excel, dan Microsoft Powerpoint)' ditambah hard skill spesifik posisi tersebut.
7. Kembalikan respons HANYA dalam format JSON valid (tanpa teks pembuka/penutup) dengan struktur:
{
  "identitas": {
    "nama_jabatan": "string",
    "nomor_dokumen": "string",
    "badan_usaha": "string",
    "divisi": "string",
    "atasan_langsung": "string",
    "bawahan_langsung": "string"
  },
  "ringkasan_pekerjaan": "string",
  "tugas_utama": ["string"],
  "administrasi": ["string"],
  "laporan": ["string"],
  "wewenang": ["string"],
  "kualifikasi": {
    "pendidikan": "string",
    "pengalaman": "string",
    "standar_fisik_mental": "Sehat jasmani dan rohani",
    "soft_skill": ["string"],
    "hard_skill": ["string"]
  }
}`;

export const DEFAULT_APPROVAL_CONFIG: ApprovalConfig = {
  left: {
    label: "Diketahui oleh,",
    role: "Assistant Human Capital Manager",
    name: "Arleni",
  },
  right: {
    label: "Disetujui oleh,",
    role: "Chief Executive Officer",
    name: "Yuke Santoso",
  },
};

export const DEFAULT_SETTINGS: AppSettings = {
  enforceStandardClosingPoints: true,
  defaultBadanUsaha: "PT Nusantara Niaga Digital",
  exportFont: "Arial",
};

export const DEFAULT_TEMPLATES: CompanyTemplate[] = [
  {
    id: "tpl-nnd",
    namaBadanUsaha: "PT Nusantara Niaga Digital",
    prefixNomor: "OD/JD/NND/2026/",
    defaultDivisi: "E-Commerce & Growth",
    defaultAtasan: "Chief Executive Officer (CEO)",
    deskripsi: "Entitas ritel dan kanal penjualan digital utama (marketplace & webstore).",
  },
  {
    id: "tpl-krm",
    namaBadanUsaha: "PT Karya Ritel Mandiri",
    prefixNomor: "OD/JD/KRM/2026/",
    defaultDivisi: "Operational & Retail",
    defaultAtasan: "Head of Operations",
    deskripsi: "Unit operasional gudang, fulfillment, dan jaringan toko offline.",
  },
  {
    id: "tpl-skb",
    namaBadanUsaha: "CV Sinar Kreasi Bersama",
    prefixNomor: "OD/JD/SKB/2026/",
    defaultDivisi: "Brand & Creative",
    defaultAtasan: "Creative Director",
    deskripsi: "Unit produksi konten, kampanye kreatif, dan pengelolaan media sosial.",
  },
];

export const EMPTY_METADATA: JobdeskMetadata = {
  namaPosisi: "",
  nomorDokumen: "",
  badanUsaha: "",
  levelJabatan: "Leader ke atas",
};

export const EMPTY_NOTES: JobdeskNotes = {
  atasanLangsung: "",
  bawahanLangsung: "",
  divisi: "",
  instruksiKhusus: "",
};

export const DUMMY_ECOMMERCE_METADATA: JobdeskMetadata = {
  namaPosisi: "E-Commerce Manager",
  nomorDokumen: "OD/JD/NND/2026/014",
  badanUsaha: "PT Nusantara Niaga Digital",
  levelJabatan: "Leader ke atas",
};

export const DUMMY_ECOMMERCE_NOTES: JobdeskNotes = {
  atasanLangsung: "Chief Executive Officer (CEO)",
  bawahanLangsung: "Marketplace Specialist, Live Streaming Host, Admin CS E-Commerce",
  divisi: "E-Commerce & Growth",
  instruksiKhusus: "Fokuskan pada pengelolaan omzet marketplace, kampanye tanggal kembar, dan akurasi katalog SKU.",
};

export const DUMMY_ECOMMERCE_RAW_TEXT = `Raw Job Analysis - E-Commerce Manager
- Bertanggung jawab terhadap pertumbuhan penjualan di seluruh platform marketplace (Shopee, Tokopedia, TikTok Shop) dan website resmi.
- Membuat perencanaan kalender promo bulanan, campaign payday, dan tanggal kembar bersama tim marketing.
- Mengelola alokasi budget iklan marketplace (Shopee Ads, GMV Max, Tokopedia Ads) serta mengevaluasi ROAS dan konversi.
- Memimpin dan mengevaluasi kinerja harian tim Marketplace Specialist, Host Live, dan Admin CS.
- Berkoordinasi dengan tim gudang dan PPIC untuk memastikan ketersediaan stok SKU hero agar tidak terjadi out of stock saat campaign besar.
- Memastikan seluruh harga produk, deskripsi, foto katalog, dan arsip dokumen promosi selalu rapi dan akurat di sistem.
- Membuat analisa performa penjualan mingguan dan bulanan termasuk GMV, AOV, return rate, dan evaluasi kompetitor.
- Menyetujui pengajuan voucher/diskon promo dalam batas kewenangan serta mengusulkan strategi bundling produk baru.
- Minimal pendidikan S1 Manajemen/Pemasaran/Bisnis Digital, pengalaman minimal 3 tahun di bidang E-Commerce (minimal 1 tahun sebagai leader).
- Menguasai dashboard Seller Center, Meta/TikTok Ads dasar, analisis data Excel, komunikasi persuasif, kepemimpinan, dan problem solving.`;

export const DUMMY_ECOMMERCE_JOBDESK: JobdeskData = {
  identitas: {
    nama_jabatan: "E-Commerce Manager",
    nomor_dokumen: "OD/JD/NND/2026/014",
    badan_usaha: "PT Nusantara Niaga Digital",
    divisi: "E-Commerce & Growth",
    atasan_langsung: "Chief Executive Officer (CEO)",
    bawahan_langsung: "Marketplace Specialist, Live Streaming Host, Admin CS E-Commerce",
  },
  ringkasan_pekerjaan:
    "Bertanggung jawab merencanakan, mengelola, dan mengoptimalkan seluruh strategi operasional serta pertumbuhan penjualan pada kanal marketplace dan website resmi perusahaan melalui manajemen kampanye promosi, alokasi anggaran iklan, koordinasi ketersediaan stok, serta pembinaan tim E-Commerce guna mencapai target omzet dan profitabilitas perusahaan.",
  tugas_utama: [
    "Merencanakan dan mengelola strategi pertumbuhan penjualan di seluruh platform marketplace (Shopee, Tokopedia, TikTok Shop) serta website resmi perusahaan.",
    "Menyusun kalender promosi bulanan, kampanye payday, dan program tanggal kembar bersama tim Marketing.",
    "Mengelola alokasi anggaran iklan digital marketplace (Shopee Ads, GMV Max, Tokopedia Ads) serta mengevaluasi efektivitas ROAS dan tingkat konversi secara berkala.",
    "Memimpin, mengawasi, dan mengevaluasi kinerja harian tim Marketplace Specialist, Live Streaming Host, serta Admin CS E-Commerce.",
    "Mengoordinasikan kesiapan stok SKU unggulan bersama tim Gudang dan PPIC guna mencegah kehabisan stok (out of stock) selama periode kampanye.",
    "Menganalisis pergerakan kompetitor dan merumuskan usulan strategi bundling produk guna meningkatkan daya saing dan nilai transaksi rata-rata.",
    ...STANDARD_TUGAS_UTAMA_CLOSING,
  ],
  administrasi: [
    "Bertanggung jawab dalam menjaga akurasi harga produk, deskripsi, dan kelengkapan informasi pada katalog SKU di seluruh platform penjualan.",
    "Bertanggung jawab dalam pengelolaan arsip dokumen promosi, perencanaan kampanye, serta dokumentasi perubahan harga secara tertib dan sistematis.",
    "Memastikan seluruh data performa iklan, retur pesanan, dan rekap penjualan tercatat dengan benar pada sistem perusahaan.",
  ],
  laporan: [
    "Menyusun dan menyampaikan laporan analisis performa penjualan mingguan dan bulanan yang mencakup GMV, AOV, conversion rate, ROAS, dan return rate.",
    "Menyusun laporan evaluasi efektivitas kampanye promosi serta pemetaan pergerakan kompetitor secara berkala.",
    getStandardLpjClosing("Chief Executive Officer (CEO)"),
  ],
  wewenang: [
    "Menyetujui pengajuan voucher, diskon, dan mekanisme promosi marketplace sesuai batas kewenangan anggaran yang ditetapkan manajemen.",
    "Mengatur alokasi anggaran iklan harian pada masing-masing platform e-commerce berdasarkan hasil evaluasi ROAS.",
    "Menetapkan target kerja harian, pembagian jadwal live streaming, dan memberikan arahan serta penilaian kinerja terhadap tim di bawah koordinasinya.",
    "Menghentikan sementara kampanye iklan atau SKU yang mengalami ketidaksesuaian harga maupun kekosongan stok guna melindungi margin perusahaan.",
  ],
  kualifikasi: {
    pendidikan: "Minimal S1 Manajemen, Pemasaran, Bisnis Digital, atau bidang relevan.",
    pengalaman:
      "Minimal 3 tahun pengalaman di bidang pengelolaan E-Commerce/Marketplace, dengan minimal 1 tahun pengalaman pada posisi kepemimpinan tim (Leader/Supervisor/Manager).",
    standar_fisik_mental: STANDARD_FISIK_MENTAL,
    soft_skill: [
      "Kepemimpinan dan pengembangan tim (Leadership & Coaching)",
      "Kemampuan komunikasi dan negosiasi persuasif",
      "Berpikir analitis dan berorientasi pada target (Result-Oriented)",
      "Ketelitian tinggi dan pemecahan masalah (Problem Solving)",
    ],
    hard_skill: [
      STANDARD_HARD_SKILL_MS_OFFICE,
      "Menguasai operasional dan analitik Seller Center (Shopee, Tokopedia, TikTok Shop)",
      "Memahami pengelolaan iklan marketplace (Shopee Ads, GMV Max, Tokopedia Ads) serta dasar Meta/TikTok Ads",
      "Mampu melakukan pengolahan dan visualisasi data penjualan menggunakan Microsoft Excel (Pivot Table & rumus analitik)",
    ],
  },
};

export function normalizeJobdeskData(
  raw: Partial<JobdeskData>,
  metadata: JobdeskMetadata,
  notes: JobdeskNotes,
  enforceStandards = true
): JobdeskData {
  const atasan =
    raw.identitas?.atasan_langsung?.trim() ||
    notes.atasanLangsung.trim() ||
    "Chief Executive Officer (CEO)";

  const identitas = {
    nama_jabatan:
      raw.identitas?.nama_jabatan?.trim() || metadata.namaPosisi.trim() || "-",
    nomor_dokumen:
      raw.identitas?.nomor_dokumen?.trim() || metadata.nomorDokumen.trim() || "-",
    badan_usaha:
      raw.identitas?.badan_usaha?.trim() || metadata.badanUsaha.trim() || "-",
    divisi: raw.identitas?.divisi?.trim() || notes.divisi.trim() || "-",
    atasan_langsung: atasan,
    bawahan_langsung:
      raw.identitas?.bawahan_langsung?.trim() ||
      notes.bawahanLangsung.trim() ||
      "-",
  };

  let tugasUtama = Array.isArray(raw.tugas_utama)
    ? raw.tugas_utama.map((item) => String(item).trim()).filter(Boolean)
    : [];

  let administrasi = Array.isArray(raw.administrasi)
    ? raw.administrasi.map((item) => String(item).trim()).filter(Boolean)
    : [];

  let laporan = Array.isArray(raw.laporan)
    ? raw.laporan.map((item) => String(item).trim()).filter(Boolean)
    : [];

  if (enforceStandards) {
    const closingSet = new Set(
      STANDARD_TUGAS_UTAMA_CLOSING.map((s) => s.toLowerCase().replace(/\s+/g, " "))
    );
    tugasUtama = tugasUtama.filter(
      (item) => !closingSet.has(item.toLowerCase().replace(/\s+/g, " "))
    );
    tugasUtama.push(...STANDARD_TUGAS_UTAMA_CLOSING);

    const lpjRegex = /laporan pertanggungjawaban\s*\(lpj\)/i;
    laporan = laporan.filter((item) => !lpjRegex.test(item));
    laporan.push(getStandardLpjClosing(atasan));
  }

  const wewenang =
    metadata.levelJabatan === "Leader ke atas" && Array.isArray(raw.wewenang)
      ? raw.wewenang.map((item) => String(item).trim()).filter(Boolean)
      : [];

  const hardSkillRaw = Array.isArray(raw.kualifikasi?.hard_skill)
    ? raw.kualifikasi.hard_skill.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const hasMsOffice = hardSkillRaw.some(
    (s) =>
      s.toLowerCase().includes("ms. office") ||
      s.toLowerCase().includes("microsoft office") ||
      (s.toLowerCase().includes("word") && s.toLowerCase().includes("excel"))
  );

  const hardSkill =
    enforceStandards && !hasMsOffice
      ? [STANDARD_HARD_SKILL_MS_OFFICE, ...hardSkillRaw]
      : hardSkillRaw;

  const softSkill = Array.isArray(raw.kualifikasi?.soft_skill)
    ? raw.kualifikasi.soft_skill.map((s) => String(s).trim()).filter(Boolean)
    : [];

  return {
    identitas,
    ringkasan_pekerjaan: String(raw.ringkasan_pekerjaan || "").trim(),
    tugas_utama: tugasUtama,
    administrasi,
    laporan,
    wewenang,
    kualifikasi: {
      pendidikan: String(raw.kualifikasi?.pendidikan || "").trim(),
      pengalaman: String(raw.kualifikasi?.pengalaman || "").trim(),
      standar_fisik_mental: enforceStandards
        ? STANDARD_FISIK_MENTAL
        : String(raw.kualifikasi?.standar_fisik_mental || STANDARD_FISIK_MENTAL).trim(),
      soft_skill: softSkill,
      hard_skill: hardSkill,
    },
  };
}

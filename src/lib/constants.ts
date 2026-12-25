import type {
  AppSettings,
  ApprovalConfig,
  CompanyTemplate,
  JobdeskData,
  JobdeskMetadata,
  JobdeskNotes,
} from "@/types/jobdesk";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export const STANDARD_TUGAS_UTAMA_CLOSING: readonly string[] = [
  "Bertanggung jawab atas rahasia perusahaan.",
  "Menjaga kebersihan dan kerapian pada area kerjanya masing – masing.",
  "Mematuhi dan melaksanakan setiap perintah kerja (tugas) yang diberikan oleh atasan dengan baik dan benar.",
];

export const STANDARD_FISIK_MENTAL = "Sehat jasmani dan rohani";

export const STANDARD_SOFT_SKILLS: readonly string[] = [
  "Kemampuan komunikasi yang baik",
  "Kemampuan analisa yang baik",
  "Kemampuan pemecahan masalah",
  "Kemampuan berinteraksi secara efektif",
  "Kemampuan menangani perubahan",
  "Berorientasi pada pencapaian target/hasil",
  "Kemampuan berpikir kritis/inisiatif",
];

export const STANDARD_HARD_SKILL_MS_OFFICE =
  "Mampu mengoperasikan Ms. Office (Microsoft Word, Microsoft Excel, dan Microsoft Powerpoint)";

export function getStandardLpjClosing(atasanLangsung?: string): string {
  const target =
    atasanLangsung && atasanLangsung.trim().length > 0
      ? atasanLangsung.trim()
      : "atasan langsung";
  return `Membuat dan menyerahkan Laporan Pertanggung Jawaban (LPJ) kepada ${target} setiap minggunya.`;
}

export const GEMINI_SYSTEM_INSTRUCTION = `Kamu adalah spesialis Organization Development (OD) profesional yang menyusun dokumen resmi Deskripsi Jabatan (Job Description) standar perusahaan berbahasa Indonesia.

TUJUAN UTAMA:
Ubah isi file mentah Job Analysis/Jobdesk menjadi dokumen Deskripsi Jabatan yang rapi, formal, efektif, tidak rancu, dan siap disahkan manajemen.

ATURAN BAHASA & KALIMAT EFEKTIF (WAJIB):
1. Gunakan kalimat efektif berpola jelas (Subjek–Predikat–Objek–Keterangan), langsung ke inti pekerjaan, lugas, dan bebas kalimat bertele-tele atau ambigu.
2. Setiap poin tugas WAJIB diawali kata kerja aktif operasional (contoh: Menyusun, Mengelola, Mengawasi, Merencanakan, Menganalisis, Memantau, Memastikan, Mengoordinasikan, Melaksanakan, Bertanggung jawab dalam, Membuat dan menyerahkan).
3. DILARANG menggunakan singkatan atau akronim tanpa penjelasan. Pada penyebutan PERTAMA setiap singkatan/istilah asing, WAJIB tuliskan kepanjangannya diikuti singkatannya dalam tanda kurung. Contoh benar:
   - "Key Performance Indicator (KPI)" bukan hanya "KPI"
   - "Standard Operating Procedure (SOP)" bukan hanya "SOP"
   - "Stock Keeping Unit (SKU)" bukan hanya "SKU"
   - "Return on Ad Spend (ROAS)" bukan hanya "ROAS"
   - "Gross Merchandise Value (GMV)" bukan hanya "GMV"
   - "Average Order Value (AOV)" bukan hanya "AOV"
   - "Laporan Pertanggung Jawaban (LPJ)" bukan hanya "LPJ"
   - "Customer Service (CS)" bukan hanya "CS"
   - "Chief Executive Officer (CEO)" bukan hanya "CEO"
   - "Human Capital (HC)" bukan hanya "HC"
   - "Quality Control (QC)" bukan hanya "QC"
   - "Enterprise Resource Planning (ERP)" bukan hanya "ERP"
   - "Purchase Order (PO)" bukan hanya "PO"
   - "Delivery Order (DO)" bukan hanya "DO"
   - "Production Planning and Inventory Control (PPIC)" bukan hanya "PPIC"
   Jika singkatan tidak jelas artinya dari konteks, gunakan padanan bahasa Indonesia penuh yang akurat (misal "dokumen pesanan" bukan singkatan mentah).
4. Hindari mencampur dua fungsi besar dalam satu kalimat panjang. Pecah menjadi poin terpisah yang ringkas dan mudah diukur.
5. Jangan mengarang tugas di luar konteks file mentah.

ATURAN STRUKTUR DOKUMEN (WAJIB):
1. 'ringkasan_pekerjaan': Satu paragraf efektif (2–3 kalimat) yang WAJIB diawali dengan frase "Bertanggung jawab melakukan ...".
2. 'tugas_utama': Seluruh aktivitas inti, strategis, operasional, dan koordinasi posisi tersebut. WAJIB selalu akhiri array ini dengan tepat 3 poin baku berikut (jangan ubah satu kata pun):
   1) "Bertanggung jawab atas rahasia perusahaan."
   2) "Menjaga kebersihan dan kerapian pada area kerjanya masing – masing."
   3) "Mematuhi dan melaksanakan setiap perintah kerja (tugas) yang diberikan oleh atasan dengan baik dan benar."
3. 'administrasi': Poin pengelolaan data, arsip, katalog, kelengkapan dokumen, dan akurasi informasi pendukung. Awali dengan "Bertanggung jawab dalam ...". Jika file mentah tidak menuliskan tugas administrasi secara eksplisit, ekstrak aspek pendataan/pengarsipan/akurasi dokumen dari tugas yang ada tanpa mengarang tugas baru.
4. 'laporan': Poin penyusunan dan penyampaian laporan berkala. WAJIB selalu akhiri array ini dengan tepat 1 poin baku berikut:
   "Membuat dan menyerahkan Laporan Pertanggung Jawaban (LPJ) kepada [posisi atasan langsung sesuai input] setiap minggunya."
5. 'wewenang': Isi hanya jika Level Jabatan = "Leader ke atas". Jika "Staff / Non-Leader", kembalikan array kosong [].
6. 'kualifikasi':
   - 'standar_fisik_mental': selalu berisi "Sehat jasmani dan rohani"
   - 'soft_skill': sertakan kompetensi perilaku relevan dengan posisi (mengacu pada standar komunikasi, analisa, pemecahan masalah, interaksi efektif, menangani perubahan, orientasi target/hasil, berpikir kritis/inisiatif).
   - 'hard_skill': wajib selalu menyertakan "Mampu mengoperasikan Ms. Office (Microsoft Word, Microsoft Excel, dan Microsoft Powerpoint)" ditambah keahlian teknis spesifik posisi (dengan penjelasan untuk setiap singkatan).

FORMAT OUTPUT:
Kembalikan HANYA JSON valid (tanpa teks pembuka/penutup atau markdown code fence) dengan struktur:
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
  defaultBadanUsaha: "PT Satu Media Indonesia",
  exportFont: "Arial",
};

export const DEFAULT_TEMPLATES: CompanyTemplate[] = [
  {
    id: "tpl-smi",
    namaBadanUsaha: "PT Satu Media Indonesia",
    prefixNomor: "001/JD-SMI/",
    defaultDivisi: "Operasional & Bisnis",
    defaultAtasan: "Chief Executive Officer (CEO)",
    deskripsi: "Template standar Job Description perusahaan dengan format header 4×4 resmi.",
  },
  {
    id: "tpl-nnd",
    namaBadanUsaha: "PT Nusantara Niaga Digital",
    prefixNomor: "014/JD-NND/",
    defaultDivisi: "E-Commerce & Growth",
    defaultAtasan: "Chief Executive Officer (CEO)",
    deskripsi: "Unit ritel dan penjualan kanal digital (marketplace dan website resmi).",
  },
];

export const EMPTY_METADATA: JobdeskMetadata = {
  namaPosisi: "",
  nomorDokumen: "000/JD-...",
  revisi: "00",
  berlakuTanggal: "31/12/2026",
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
  nomorDokumen: "014/JD-NND/2026",
  revisi: "00",
  berlakuTanggal: "31/12/2026",
  badanUsaha: "PT Nusantara Niaga Digital",
  levelJabatan: "Leader ke atas",
};

export const DUMMY_ECOMMERCE_NOTES: JobdeskNotes = {
  atasanLangsung: "Chief Executive Officer (CEO)",
  bawahanLangsung: "Marketplace Specialist, Live Streaming Host, Admin Customer Service (CS) E-Commerce",
  divisi: "E-Commerce & Growth",
  instruksiKhusus: "Pastikan seluruh singkatan ditulis dengan kepanjangan saat pertama kali disebutkan.",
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
    nomor_dokumen: "014/JD-NND/2026",
    badan_usaha: "PT Nusantara Niaga Digital",
    divisi: "E-Commerce & Growth",
    atasan_langsung: "Chief Executive Officer (CEO)",
    bawahan_langsung:
      "Marketplace Specialist, Live Streaming Host, Admin Customer Service (CS) E-Commerce",
  },
  ringkasan_pekerjaan:
    "Bertanggung jawab melakukan perencanaan, pengelolaan, dan pengawasan seluruh aktivitas penjualan pada kanal perdagangan elektronik (marketplace dan situs web resmi) untuk mencapai target pendapatan serta efisiensi biaya promosi perusahaan.",
  tugas_utama: [
    "Merencanakan dan mengelola strategi pertumbuhan penjualan di seluruh platform marketplace (Shopee, Tokopedia, TikTok Shop) serta situs web resmi perusahaan.",
    "Menyusun kalender promosi bulanan, kampanye gajian (payday), dan program tanggal kembar bersama divisi pemasaran.",
    "Mengelola alokasi anggaran iklan digital marketplace serta mengevaluasi Return on Ad Spend (ROAS) dan tingkat konversi penjualan secara berkala.",
    "Memimpin, membimbing, dan mengevaluasi kinerja harian tim Marketplace Specialist, Live Streaming Host, serta Admin Customer Service (CS) E-Commerce.",
    "Mengoordinasikan ketersediaan stok produk unggulan (hero Stock Keeping Unit / SKU) bersama tim Gudang dan Production Planning and Inventory Control (PPIC) guna mencegah kekosongan stok saat kampanye berlangsung.",
    "Menganalisis pergerakan kompetitor dan merumuskan usulan paket produk (bundling) untuk meningkatkan daya saing serta nilai rata-rata transaksi pelanggan.",
    ...STANDARD_TUGAS_UTAMA_CLOSING,
  ],
  administrasi: [
    "Bertanggung jawab dalam menjaga akurasi harga produk, deskripsi, foto, dan kelengkapan informasi katalog Stock Keeping Unit (SKU) pada seluruh platform penjualan.",
    "Bertanggung jawab dalam pengarsipan dokumen perencanaan kampanye promosi, persetujuan diskon, serta pencatatan riwayat perubahan harga secara tertib.",
    "Bertanggung jawab dalam memastikan seluruh data transaksi penjualan, biaya iklan, dan retur pesanan tercatat dengan benar pada sistem perusahaan.",
  ],
  laporan: [
    "Menyusun dan menyampaikan laporan analisis performa penjualan mingguan dan bulanan yang mencakup Gross Merchandise Value (GMV), Average Order Value (AOV), tingkat konversi, Return on Ad Spend (ROAS), dan tingkat pengembalian barang.",
    "Menyusun laporan evaluasi efektivitas kampanye promosi serta perbandingan aktivitas kompetitor secara berkala.",
    getStandardLpjClosing("Chief Executive Officer (CEO)"),
  ],
  wewenang: [
    "Menyetujui pengajuan kupon, potongan harga, dan mekanisme promosi marketplace sesuai batas anggaran yang ditetapkan manajemen.",
    "Mengatur pembagian anggaran iklan harian pada setiap platform marketplace berdasarkan hasil evaluasi efisiensi biaya iklan.",
    "Menetapkan target kerja harian, jadwal siaran langsung (live streaming), serta memberikan penilaian kinerja terhadap seluruh anggota tim di bawah koordinasinya.",
    "Menghentikan sementara iklan atau penayangan produk yang mengalami ketidaksesuaian harga maupun kekosongan stok guna melindungi margin keuntungan perusahaan.",
  ],
  kualifikasi: {
    pendidikan:
      "Minimal Strata 1 (S1) jurusan Manajemen, Pemasaran, Bisnis Digital, atau bidang yang relevan.",
    pengalaman:
      "Minimal 3 tahun di bidang pengelolaan E-Commerce atau Marketplace, dengan minimal 1 tahun pengalaman memimpin tim.",
    standar_fisik_mental: STANDARD_FISIK_MENTAL,
    soft_skill: [...STANDARD_SOFT_SKILLS],
    hard_skill: [
      STANDARD_HARD_SKILL_MS_OFFICE,
      "Menguasai pengelolaan operasional dan analitik Seller Center (Shopee, Tokopedia, dan TikTok Shop)",
      "Memahami pengaturan dan evaluasi iklan marketplace serta dasar periklanan digital pada Meta Ads dan TikTok Ads",
      "Mampu mengolah serta menyajikan data penjualan menggunakan Microsoft Excel (Pivot Table dan rumus analisis data)",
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

  const administrasi = Array.isArray(raw.administrasi)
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

    const lpjRegex = /laporan pertanggung\s*jawaban\s*\(lpj\)/i;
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
    : [...STANDARD_SOFT_SKILLS];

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
      soft_skill: softSkill.length > 0 ? softSkill : [...STANDARD_SOFT_SKILLS],
      hard_skill: hardSkill,
    },
  };
}

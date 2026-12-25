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
  "Menjaga kebersihan dan kerapian pada *area* kerjanya masing – masing.",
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
  "Mampu mengoperasikan *Ms. Office* (*Microsoft Word*, *Microsoft Excel*, dan *Microsoft Powerpoint*)";

export function getStandardLpjClosing(atasanLangsung?: string): string {
  const target =
    atasanLangsung && atasanLangsung.trim().length > 0
      ? atasanLangsung.trim()
      : "atasan langsung";
  return `Membuat dan menyerahkan Laporan Pertanggung Jawaban (LPJ) kepada ${target} setiap minggunya.`;
}

export const GEMINI_SYSTEM_INSTRUCTION = `Kamu adalah spesialis Organization Development (OD) profesional yang menyusun dokumen resmi Deskripsi Jabatan (*Job Description*) standar perusahaan berbahasa Indonesia.

PRINSIP UTAMA — FIDELITY 1:1 (DILARANG MENAMBAH ATAU MENGURANGI POIN):
1. DILARANG menambahkan tugas, tanggung jawab, wewenang, atau kualifikasi baru di luar isi file mentah.
2. DILARANG menghapus, melewatkan, atau menggabungkan poin jobdesk dari file mentah sehingga jumlah atau substansi poin berkurang.
3. Pertahankan setiap poin pekerjaan dari dokumen sumber secara utuh 1 banding 1 — tugasmu hanya:
   a. Merapikan kalimat menjadi bahasa Indonesia formal, efektif, lugas, dan tidak rancu (diawali kata kerja aktif operasional).
   b. Mengelompokkan setiap poin sumber ke kategori yang paling sesuai: 'tugas_utama', 'administrasi', atau 'laporan'.
   c. Menjelaskan kepanjangan setiap singkatan.
   d. Menandai semua kata/istilah bahasa Inggris dengan tanda bintang tunggal agar otomatis dicetak miring (*italic*).

ATURAN WAJIB BAHASA, SINGKATAN, & ITALIC:
1. Kalimat efektif: pola Subjek–Predikat–Objek–Keterangan yang jelas, tidak bertele-tele, dan langsung ke inti tugas.
2. SINGKATAN / AKRONIM: Setiap singkatan yang muncul WAJIB disertai kepanjangannya diikuti singkatannya dalam tanda kurung (contoh: "Key Performance Indicator (KPI)", "Standard Operating Procedure (SOP)", "Stock Keeping Unit (SKU)", "Return on Ad Spend (ROAS)", "Gross Merchandise Value (GMV)", "Average Order Value (AOV)", "Laporan Pertanggung Jawaban (LPJ)", "Customer Service (CS)", "Chief Executive Officer (CEO)", "Human Capital (HC)", "Quality Control (QC)", "Purchase Order (PO)", "Delivery Order (DO)", "Production Planning and Inventory Control (PPIC)"). Jangan biarkan singkatan berdiri sendiri tanpa penjelasan.
3. BAHASA INGGRIS WAJIB ITALIC: Bungkus SEMUA kata atau frasa bahasa Inggris / asing menggunakan tanda bintang tunggal (*...*) tanpa spasi di dalam tanda bintang. Contoh:
   - *marketplace*, *website*, *live streaming*, *out of stock*, *campaign*, *bundling*, *leader*, *payday*, *return rate*, *dashboard*, *budget*, *target* (bila istilah asing spesifik), *area*, *Soft Skill*, *Hard Skill*, *Ms. Office* (*Microsoft Word*, *Microsoft Excel*, dan *Microsoft Powerpoint*).
   - Jangan gunakan tanda bintang ganda (**bold**).

ATURAN STRUKTUR JSON:
1. 'ringkasan_pekerjaan': Satu paragraf efektif yang disusun dari isi dokumen sumber dan diawali dengan "Bertanggung jawab melakukan ...".
2. 'tugas_utama': Poin tugas inti dari dokumen sumber (1:1). JANGAN tambahkan sendiri 3 poin baku penutup (sistem aplikasi yang akan menambahkannya secara otomatis jika diaktifkan).
3. 'administrasi': Poin dari dokumen sumber yang berkaitan dengan data, dokumen, arsip, katalog, atau administrasi (awali dengan "Bertanggung jawab dalam ..." bila sesuai). Jika dokumen sumber memang tidak memiliki poin administrasi, kembalikan array kosong [] — JANGAN mengarang poin baru.
4. 'laporan': Poin dari dokumen sumber yang berkaitan dengan penyusunan/penyampaian laporan. JANGAN tambahkan sendiri poin baku LPJ (sistem aplikasi yang akan menambahkannya secara otomatis jika diaktifkan).
5. 'wewenang': Poin wewenang dari dokumen sumber (hanya diisi jika Level Jabatan = "Leader ke atas"; jika "Staff / Non-Leader", kembalikan []).
6. 'kualifikasi':
   - 'pendidikan': sesuai dokumen sumber.
   - 'pengalaman': sesuai dokumen sumber.
   - 'standar_fisik_mental': selalu "Sehat jasmani dan rohani".
   - 'soft_skill': sesuai dokumen sumber (jika kosong, gunakan standar perusahaan).
   - 'hard_skill': sesuai dokumen sumber (sistem akan memastikan *Ms. Office* tercantum).

Kembalikan HANYA JSON valid (tanpa teks pembuka/penutup atau markdown code fence):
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
  defaultRevisi: "00",
  defaultBerlakuTanggal: "31/12/2026",
  exportFont: "Arial Narrow",
};

export const DEFAULT_TEMPLATES: CompanyTemplate[] = [
  {
    id: "tpl-smi",
    namaBadanUsaha: "PT Satu Media Indonesia",
    prefixNomor: "001/JD-SMI/",
    defaultDivisi: "Operasional & Bisnis",
    defaultAtasan: "Chief Executive Officer (CEO)",
    deskripsi:
      "Template standar Job Description perusahaan dengan format Arial Narrow 12 pt.",
  },
  {
    id: "tpl-nnd",
    namaBadanUsaha: "PT Nusantara Niaga Digital",
    prefixNomor: "014/JD-NND/",
    defaultDivisi: "E-Commerce & Growth",
    defaultAtasan: "Chief Executive Officer (CEO)",
    deskripsi:
      "Unit ritel dan penjualan kanal digital (marketplace dan website resmi).",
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
  bawahanLangsung:
    "Marketplace Specialist, Live Streaming Host, Admin Customer Service (CS) E-Commerce",
  divisi: "E-Commerce & Growth",
  instruksiKhusus:
    "Pertahankan seluruh poin sumber 1:1, jelaskan semua singkatan, dan miringkan istilah bahasa Inggris.",
};

export const DUMMY_ECOMMERCE_RAW_TEXT = `Raw Job Analysis - E-Commerce Manager
- Bertanggung jawab terhadap pertumbuhan penjualan di seluruh platform marketplace (Shopee, Tokopedia, TikTok Shop) dan website resmi.
- Membuat perencanaan kalender promo bulanan, campaign payday, dan tanggal kembar bersama tim marketing.
- Mengelola alokasi budget iklan marketplace (Shopee Ads, GMV Max, Tokopedia Ads) serta mengevaluasi ROAS dan konversi.
- Memimpin dan mengevaluasi kinerja harian tim Marketplace Specialist, Host Live, dan Admin CS.
- Berkoordinasi dengan tim gudang dan PPIC untuk memastikan ketersediaan stok SKU hero agar tidak terjadi out of stock saat campaign besar.
- Memastikan seluruh harga produk, deskripsi, foto katalog, dan arsip dokumen promosi selalu rapi dan akurat di sistem.
- Membuat analisa performa penjualan mingguan dan bulanan termasuk GMV, AOV, return rate, dan evaluasi kompetitor.
- Menyetujui pengajuan voucher/diskon promo dalam batas kewenangan serta mengusulkan strategi bundling produk baru.`;

export const DUMMY_ECOMMERCE_JOBDESK: JobdeskData = {
  identitas: {
    nama_jabatan: "E-Commerce Manager",
    nomor_dokumen: "014/JD-NND/2026",
    badan_usaha: "PT Nusantara Niaga Digital",
    divisi: "E-Commerce & Growth",
    atasan_langsung: "Chief Executive Officer (CEO)",
    bawahan_langsung:
      "*Marketplace Specialist*, *Live Streaming Host*, Admin *Customer Service* (CS) *E-Commerce*",
  },
  ringkasan_pekerjaan:
    "Bertanggung jawab melakukan perencanaan, pengelolaan, dan pengawasan penjualan pada seluruh kanal *marketplace* dan situs web resmi perusahaan untuk mendukung pencapaian target pendapatan dan efisiensi biaya promosi.",
  tugas_utama: [
    "Mengelola pertumbuhan penjualan di seluruh *platform marketplace* (Shopee, Tokopedia, TikTok Shop) serta situs web resmi perusahaan.",
    "Menyusun perencanaan kalender promosi bulanan, kampanye gajian (*payday*), dan tanggal kembar bersama tim pemasaran (*marketing*).",
    "Mengelola alokasi anggaran iklan *marketplace* (*Shopee Ads*, *Gross Merchandise Value* / GMV *Max*, *Tokopedia Ads*) serta mengevaluasi *Return on Ad Spend* (ROAS) dan tingkat konversi.",
    "Memimpin dan mengevaluasi kinerja harian tim *Marketplace Specialist*, *Host Live*, serta Admin *Customer Service* (CS).",
    "Mengoordinasikan ketersediaan stok produk unggulan (*Stock Keeping Unit* / SKU *hero*) bersama tim gudang dan *Production Planning and Inventory Control* (PPIC) guna mencegah kekosongan stok (*out of stock*) saat kampanye besar.",
    ...STANDARD_TUGAS_UTAMA_CLOSING,
  ],
  administrasi: [
    "Bertanggung jawab dalam memastikan seluruh harga produk, deskripsi, foto katalog, dan arsip dokumen promosi tersimpan rapi serta akurat pada sistem.",
  ],
  laporan: [
    "Menyusun analisis performa penjualan mingguan dan bulanan yang mencakup *Gross Merchandise Value* (GMV), *Average Order Value* (AOV), tingkat pengembalian barang (*return rate*), serta evaluasi kompetitor.",
    getStandardLpjClosing("Chief Executive Officer (CEO)"),
  ],
  wewenang: [
    "Menyetujui pengajuan kupon (*voucher*) dan potongan harga promosi dalam batas kewenangan serta mengusulkan strategi paket produk (*bundling*) baru.",
  ],
  kualifikasi: {
    pendidikan:
      "Minimal Strata 1 (S1) jurusan Manajemen, Pemasaran, Bisnis Digital, atau bidang relevan.",
    pengalaman:
      "Minimal 3 tahun di bidang *E-Commerce* atau *marketplace*, dengan minimal 1 tahun pengalaman sebagai pemimpin tim (*leader*).",
    standar_fisik_mental: STANDARD_FISIK_MENTAL,
    soft_skill: [...STANDARD_SOFT_SKILLS],
    hard_skill: [
      STANDARD_HARD_SKILL_MS_OFFICE,
      "Menguasai operasional *dashboard Seller Center* (Shopee, Tokopedia, dan TikTok Shop)",
      "Memahami dasar pengelolaan *Meta Ads* dan *TikTok Ads* serta analisis data *Microsoft Excel*",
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
    const stripStars = (s: string) =>
      s.replace(/\*/g, "").toLowerCase().replace(/\s+/g, " ");
    const closingSet = new Set(STANDARD_TUGAS_UTAMA_CLOSING.map(stripStars));
    tugasUtama = tugasUtama.filter((item) => !closingSet.has(stripStars(item)));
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

  const hasMsOffice = hardSkillRaw.some((s) => {
    const plain = s.replace(/\*/g, "").toLowerCase();
    return (
      plain.includes("ms. office") ||
      plain.includes("microsoft office") ||
      (plain.includes("word") && plain.includes("excel"))
    );
  });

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

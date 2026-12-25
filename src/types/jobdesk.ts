export type LevelJabatan = "Staff / Non-Leader" | "Leader ke atas";

export type ExportFont =
  | "Arial Narrow"
  | "Arial"
  | "Calibri"
  | "Times New Roman";

export type NavSection =
  | "dashboard"
  | "history"
  | "templates"
  | "approval"
  | "settings";

export interface JobdeskMetadata {
  namaPosisi: string;
  nomorDokumen: string;
  revisi: string;
  berlakuTanggal: string;
  badanUsaha: string;
  levelJabatan: LevelJabatan;
  logoDataUrl?: string;
}

export interface JobdeskNotes {
  atasanLangsung: string;
  bawahanLangsung: string;
  divisi: string;
  instruksiKhusus: string;
}

export interface JobdeskIdentitas {
  nama_jabatan: string;
  nomor_dokumen: string;
  badan_usaha: string;
  divisi: string;
  atasan_langsung: string;
  bawahan_langsung: string;
}

export interface JobdeskKualifikasi {
  pendidikan: string;
  pengalaman: string;
  standar_fisik_mental: string;
  soft_skill: string[];
  hard_skill: string[];
}

export interface JobdeskData {
  identitas: JobdeskIdentitas;
  ringkasan_pekerjaan: string;
  tugas_utama: string[];
  administrasi: string[];
  laporan: string[];
  wewenang: string[];
  kualifikasi: JobdeskKualifikasi;
}

export interface Signatory {
  label: string;
  role: string;
  name: string;
}

export interface ApprovalConfig {
  left: Signatory;
  right: Signatory;
}

export interface HistoryItem {
  id: string;
  createdAt: string;
  updatedAt: string;
  metadata: JobdeskMetadata;
  notes: JobdeskNotes;
  data: JobdeskData;
}

export interface CompanyTemplate {
  id: string;
  namaBadanUsaha: string;
  prefixNomor: string;
  defaultDivisi: string;
  defaultAtasan: string;
  deskripsi: string;
  logoDataUrl?: string;
}

export interface AppSettings {
  enforceStandardClosingPoints: boolean;
  defaultBadanUsaha: string;
  defaultRevisi: string;
  defaultBerlakuTanggal: string;
  exportFont: ExportFont;
}

export interface DraftState {
  metadata: JobdeskMetadata;
  notes: JobdeskNotes;
  rawText: string;
  uploadedFileName: string | null;
  jobdesk: JobdeskData | null;
  activeHistoryId: string | null;
  savedAt: string;
}

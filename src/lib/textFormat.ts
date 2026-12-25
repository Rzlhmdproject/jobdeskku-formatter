import type { JobdeskData } from "@/types/jobdesk";

export interface TextSegment {
  text: string;
  italic: boolean;
}

/**
 * Parses single-asterisk markdown italics (*term*) into styled segments.
 * Example: "Mengelola *marketplace* dan *Return on Ad Spend* (ROAS)"
 */
export function parseItalicSegments(input: string): TextSegment[] {
  if (!input) return [];
  const regex = /\*([^*\n]+)\*/g;
  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: input.slice(lastIndex, match.index), italic: false });
    }
    segments.push({ text: match[1], italic: true });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex), italic: false });
  }

  return segments.length > 0 ? segments : [{ text: input, italic: false }];
}

export function stripItalicMarkers(input: string): string {
  return input.replace(/\*([^*\n]+)\*/g, "$1");
}

/**
 * Safe abbreviations commonly understood or Indonesian entity codes that don't need flagging.
 */
const IGNORED_ACRONYMS = new Set([
  "PT",
  "CV",
  "UD",
  "TBK",
  "NO",
  "ID",
  "RI",
  "WIB",
  "WITA",
  "WIT",
  "MS",
  "S1",
  "S2",
  "D3",
  "D4",
  "SMA",
  "SMK",
  "PDF",
  "DOC",
  "DOCX",
  "XLS",
  "XLSX",
]);

/**
 * Scans entire JobdeskData for standalone ALL-CAPS acronyms (2–6 letters)
 * that do not appear inside parentheses `(...)` as an explanation anywhere in the document.
 */
export function detectUnexplainedAcronyms(data: JobdeskData): string[] {
  const combined = [
    data.identitas.nama_jabatan,
    data.identitas.divisi,
    data.identitas.atasan_langsung,
    data.identitas.bawahan_langsung,
    data.ringkasan_pekerjaan,
    ...data.tugas_utama,
    ...data.administrasi,
    ...data.laporan,
    ...data.wewenang,
    data.kualifikasi.pendidikan,
    data.kualifikasi.pengalaman,
    ...data.kualifikasi.soft_skill,
    ...data.kualifikasi.hard_skill,
  ]
    .join(" ")
    .replace(/\*/g, "");

  // Collect acronyms that ARE explained inside parentheses like "(KPI)" or "(SKU / Stock)"
  const explained = new Set<string>();
  const parenRegex = /\(([^)]{2,40})\)/g;
  let pm: RegExpExecArray | null;
  while ((pm = parenRegex.exec(combined)) !== null) {
    const tokens = pm[1].match(/\b[A-Z]{2,6}\b/g);
    if (tokens) {
      tokens.forEach((t) => explained.add(t));
    }
  }

  const found = new Set<string>();
  const wordRegex = /\b[A-Z]{2,6}\b/g;
  let wm: RegExpExecArray | null;
  while ((wm = wordRegex.exec(combined)) !== null) {
    const token = wm[0];
    if (IGNORED_ACRONYMS.has(token)) continue;
    if (explained.has(token)) continue;
    found.add(token);
  }

  return Array.from(found).sort();
}

/**
 * Counts meaningful bullet/row lines inside raw input text for 1:1 fidelity comparison.
 */
export function countRawSourcePoints(rawText: string): number {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) return 0;

  const bulletLines = lines.filter((l) =>
    /^([-*•–]|\d+[.)]|[a-zA-Z][.)])\s+/.test(l)
  );
  return bulletLines.length > 0 ? bulletLines.length : lines.length;
}

/**
 * Compresses an uploaded logo image to max width 300px to protect localStorage quota.
 */
export function compressImageToDataUrl(
  file: File,
  maxWidth = 300
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file logo."));
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onerror = () => reject(new Error("File gambar logo tidak valid."));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/png", 0.85));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Measures a dataURL image so DOCX ImageRun preserves native aspect ratio.
 */
export function getImageDimensions(
  dataUrl: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 200,
        height: img.naturalHeight || 100,
      });
    };
    img.onerror = () => resolve({ width: 200, height: 100 });
    img.src = dataUrl;
  });
}

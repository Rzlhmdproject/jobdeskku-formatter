import type { JobdeskData } from "@/types/jobdesk";

export interface TextSegment {
  text: string;
  italic: boolean;
}

/**
 * Parses *italic* (and accidental **italic**) markers cleanly into styled segments.
 * Guarantees NO stray literal asterisks (*) leak into rendered UI or exported DOCX.
 */
export function parseItalicSegments(input: string): TextSegment[] {
  if (!input) return [];
  // Normalize accidental double/triple asterisks from LLM outputs to single asterisk
  const normalized = input.replace(/\*{2,}/g, "*");
  const regex = /\*([^*\n]+)\*/g;
  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      const plain = normalized.slice(lastIndex, match.index).replace(/\*/g, "");
      if (plain) segments.push({ text: plain, italic: false });
    }
    const ital = match[1].replace(/\*/g, "");
    if (ital) segments.push({ text: ital, italic: true });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < normalized.length) {
    const tail = normalized.slice(lastIndex).replace(/\*/g, "");
    if (tail) segments.push({ text: tail, italic: false });
  }

  return segments.length > 0 ? segments : [{ text: normalized.replace(/\*/g, ""), italic: false }];
}

export function stripItalicMarkers(input: string): string {
  return input.replace(/\*/g, "");
}

export function countItalicTerms(data: JobdeskData): number {
  const all = [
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
  ].join(" ");
  return parseItalicSegments(all).filter((s) => s.italic).length;
}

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

"use client";

import React, { useRef, useState } from "react";
import {
  StickyNote,
  UploadCloud,
  FileText,
  Download,
  Printer,
  CheckCircle2,
  ClipboardPaste,
  Trash2,
  Loader2,
} from "lucide-react";
import type { JobdeskData, JobdeskNotes, LevelJabatan } from "@/types/jobdesk";
import { extractTextFromFile } from "@/lib/fileParser";

interface UtilityPanelProps {
  notes: JobdeskNotes;
  onNotesChange: (next: JobdeskNotes) => void;
  rawText: string;
  onRawTextChange: (text: string) => void;
  uploadedFileName: string | null;
  onUploadedFileNameChange: (name: string | null) => void;
  jobdesk: JobdeskData | null;
  levelJabatan: LevelJabatan;
  onExportDocx: () => void;
  onPrintPdf: () => void;
  isExporting: boolean;
  onNotify: (type: "success" | "error" | "info", text: string) => void;
}

export function UtilityPanel({
  notes,
  onNotesChange,
  rawText,
  onRawTextChange,
  uploadedFileName,
  onUploadedFileNameChange,
  jobdesk,
  levelJabatan,
  onExportDocx,
  onPrintPdf,
  isExporting,
  onNotify,
}: UtilityPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);

  const handleFile = async (file: File) => {
    setIsParsing(true);
    try {
      const text = await extractTextFromFile(file);
      onRawTextChange(text);
      onUploadedFileNameChange(file.name);
      onNotify("success", `Berhasil mengekstrak teks dari "${file.name}".`);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal membaca file yang diunggah.";
      onNotify("error", msg);
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const updateNote = <K extends keyof JobdeskNotes>(
    key: K,
    value: JobdeskNotes[K]
  ) => {
    onNotesChange({ ...notes, [key]: value });
  };

  const tugasCount = jobdesk?.tugas_utama.length ?? 0;
  const adminCount = jobdesk?.administrasi.length ?? 0;
  const laporanCount = jobdesk?.laporan.length ?? 0;
  const wewenangCount =
    levelJabatan === "Leader ke atas" ? (jobdesk?.wewenang.length ?? 0) : 0;
  const skillCount =
    (jobdesk?.kualifikasi.soft_skill.length ?? 0) +
    (jobdesk?.kualifikasi.hard_skill.length ?? 0);

  return (
    <aside className="no-print flex flex-col gap-4 w-full xl:w-[310px] shrink-0">
      {/* Card 1: Catatan Tambahan */}
      <section className="glass-card rounded-[20px] p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-400/25 flex items-center justify-center">
            <StickyNote className="w-3.5 h-3.5 text-[#4F8CFF]" />
          </div>
          <div>
            <h2 className="text-[13.5px] font-semibold text-white leading-tight">
              Catatan Tambahan
            </h2>
            <p className="text-[11px] text-[#94A3B8]">
              Opsional untuk konteks AI
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Divisi
            </label>
            <input
              type="text"
              value={notes.divisi}
              onChange={(e) => updateNote("divisi", e.target.value)}
              placeholder="Contoh: E-Commerce & Growth"
              className="glass-input w-full h-9 rounded-xl px-3 text-[12.5px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Atasan Langsung
            </label>
            <input
              type="text"
              value={notes.atasanLangsung}
              onChange={(e) => updateNote("atasanLangsung", e.target.value)}
              placeholder="Chief Executive Officer (CEO)"
              className="glass-input w-full h-9 rounded-xl px-3 text-[12.5px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Bawahan Langsung
            </label>
            <input
              type="text"
              value={notes.bawahanLangsung}
              onChange={(e) => updateNote("bawahanLangsung", e.target.value)}
              placeholder="Contoh: Marketplace Specialist, Admin"
              className="glass-input w-full h-9 rounded-xl px-3 text-[12.5px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Instruksi Khusus AI
            </label>
            <textarea
              rows={2}
              value={notes.instruksiKhusus}
              onChange={(e) => updateNote("instruksiKhusus", e.target.value)}
              placeholder="Tekankan KPI tertentu atau istilah internal..."
              className="glass-input w-full rounded-xl px-3 py-2 text-[12.5px] resize-none"
            />
          </div>
        </div>
      </section>

      {/* Card 2: Upload File Mentah */}
      <section className="glass-card rounded-[20px] p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-400/25 flex items-center justify-center">
              <UploadCloud className="w-3.5 h-3.5 text-[#4F8CFF]" />
            </div>
            <div>
              <h2 className="text-[13.5px] font-semibold text-white leading-tight">
                Upload File Mentah
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                .docx, .pdf, atau .txt
              </p>
            </div>
          </div>
        </div>

        {/* Toggle Upload / Paste */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-950/45 border border-white/10 mb-3">
          <button
            type="button"
            onClick={() => setInputMode("upload")}
            className={`h-8 rounded-lg text-[11.5px] font-medium flex items-center justify-center gap-1.5 transition-all ${
              inputMode === "upload"
                ? "bg-blue-500/25 text-white border border-blue-400/30"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setInputMode("paste")}
            className={`h-8 rounded-lg text-[11.5px] font-medium flex items-center justify-center gap-1.5 transition-all ${
              inputMode === "paste"
                ? "bg-blue-500/25 text-white border border-blue-400/30"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            Paste Teks
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".docx,.pdf,.txt"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              void handleFile(file);
            }
          }}
        />

        {inputMode === "upload" ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={`rounded-2xl border border-dashed p-4 text-center transition-all ${
              isDragging
                ? "border-[#4F8CFF] bg-blue-500/15"
                : "border-white/20 bg-white/[0.025] hover:border-blue-400/45"
            }`}
          >
            {isParsing ? (
              <div className="py-3 flex flex-col items-center gap-2">
                <Loader2 className="w-6 h-6 text-[#4F8CFF] animate-spin" />
                <p className="text-[12px] text-slate-300">
                  Mengekstrak teks file...
                </p>
              </div>
            ) : (
              <>
                <UploadCloud className="w-6 h-6 text-[#4F8CFF] mx-auto mb-2 opacity-90" />
                <p className="text-[12px] text-slate-200 font-medium">
                  Tarik & lepas file di sini
                </p>
                <p className="text-[11px] text-[#94A3B8] mt-0.5 mb-3">
                  Ekstraksi lokal di browser (aman)
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full text-[12px] font-medium bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-colors"
                >
                  + Upload File
                </button>
              </>
            )}
          </div>
        ) : (
          <div>
            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => {
                onRawTextChange(e.target.value);
                if (uploadedFileName) onUploadedFileNameChange(null);
              }}
              placeholder="Tempel isi mentah Job Analysis atau draf jobdesk di sini..."
              className="glass-input w-full rounded-xl p-3 text-[12px] leading-relaxed resize-y"
            />
          </div>
        )}

        {(uploadedFileName || rawText.trim().length > 0) && (
          <div className="mt-2.5 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/20">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11.5px] font-medium text-emerald-200 truncate">
                  {uploadedFileName || "Teks mentah manual"}
                </p>
                <p className="text-[10.5px] text-emerald-300/75">
                  {rawText.trim().length.toLocaleString("id-ID")} karakter siap diproses
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onRawTextChange("");
                onUploadedFileNameChange(null);
              }}
              className="p-1 rounded-lg text-emerald-300/70 hover:text-rose-300 hover:bg-rose-500/15 transition-colors"
              aria-label="Hapus teks mentah"
              title="Hapus sumber teks"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Card 3: Siap Export */}
      <section className="glass-card-strong rounded-[20px] p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-[13.5px] font-semibold text-white leading-tight">
              Siap Export
            </h2>
            <p className="text-[11px] text-[#94A3B8]">
              Format A4 resmi latar putih
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-3.5">
          <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2">
            <div className="text-[10.5px] text-[#94A3B8]">Tugas Utama</div>
            <div className="text-[16px] font-bold text-white leading-tight mt-0.5">
              {tugasCount}
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2">
            <div className="text-[10.5px] text-[#94A3B8]">Administrasi</div>
            <div className="text-[16px] font-bold text-white leading-tight mt-0.5">
              {adminCount}
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2">
            <div className="text-[10.5px] text-[#94A3B8]">Laporan</div>
            <div className="text-[16px] font-bold text-white leading-tight mt-0.5">
              {laporanCount}
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2">
            <div className="text-[10.5px] text-[#94A3B8]">
              {levelJabatan === "Leader ke atas" ? "Wewenang" : "Total Skill"}
            </div>
            <div className="text-[16px] font-bold text-white leading-tight mt-0.5">
              {levelJabatan === "Leader ke atas" ? wewenangCount : skillCount}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onExportDocx}
            disabled={!jobdesk || isExporting}
            className="btn-primary-glow w-full h-10 rounded-full text-[12.5px] font-semibold flex items-center justify-center gap-2"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menyiapkan DOCX...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download DOCX (.docx)
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            disabled={!jobdesk}
            className="w-full h-10 rounded-full text-[12.5px] font-medium flex items-center justify-center gap-2 bg-white/[0.06] hover:bg-white/[0.11] text-slate-100 border border-white/15 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </section>
    </aside>
  );
}

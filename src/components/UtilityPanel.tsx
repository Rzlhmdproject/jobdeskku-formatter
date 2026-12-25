"use client";

import React, { useRef, useState } from "react";
import {
  Upload,
  FileText,
  Trash2,
  Loader2,
  Check,
  ImagePlus,
  ClipboardPaste,
  AlertTriangle,
  PanelRightClose,
} from "lucide-react";
import type {
  JobdeskData,
  JobdeskMetadata,
  JobdeskNotes,
  LevelJabatan,
} from "@/types/jobdesk";
import { extractTextFromFile } from "@/lib/fileParser";
import { STANDARD_TUGAS_UTAMA_CLOSING } from "@/lib/constants";
import {
  compressImageToDataUrl,
  countRawSourcePoints,
  detectUnexplainedAcronyms,
} from "@/lib/textFormat";

interface UtilityPanelProps {
  metadata: JobdeskMetadata;
  onMetadataChange: (next: JobdeskMetadata) => void;
  notes: JobdeskNotes;
  onNotesChange: (next: JobdeskNotes) => void;
  rawText: string;
  onRawTextChange: (text: string) => void;
  uploadedFileName: string | null;
  onUploadedFileNameChange: (name: string | null) => void;
  jobdesk: JobdeskData | null;
  enforceStandards: boolean;
  onGenerate: () => void;
  isGenerating: boolean;
  onClose?: () => void;
  onNotify: (type: "success" | "error" | "info", text: string) => void;
}

export function UtilityPanel({
  metadata,
  onMetadataChange,
  notes,
  onNotesChange,
  rawText,
  onRawTextChange,
  uploadedFileName,
  onUploadedFileNameChange,
  jobdesk,
  enforceStandards,
  onGenerate,
  isGenerating,
  onClose,
  onNotify,
}: UtilityPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);

  const handleFile = async (file: File) => {
    setIsParsing(true);
    try {
      const text = await extractTextFromFile(file);
      onRawTextChange(text);
      onUploadedFileNameChange(file.name);
      onNotify("success", `Teks berhasil diekstrak dari "${file.name}".`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal membaca file.";
      onNotify("error", msg);
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleLogoFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      onNotify("error", "Logo harus berupa file gambar (PNG/JPG).");
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file, 300);
      onMetadataChange({ ...metadata, logoDataUrl: compressed });
      onNotify("success", "Logo perusahaan dikompres & ditambahkan ke header.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal memproses logo.";
      onNotify("error", msg);
    } finally {
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  };

  const updateMeta = <K extends keyof JobdeskMetadata>(
    key: K,
    value: JobdeskMetadata[K]
  ) => {
    onMetadataChange({ ...metadata, [key]: value });
  };

  const updateNote = <K extends keyof JobdeskNotes>(
    key: K,
    value: JobdeskNotes[K]
  ) => {
    onNotesChange({ ...notes, [key]: value });
  };

  const hasClosing3 = jobdesk
    ? STANDARD_TUGAS_UTAMA_CLOSING.every((rule) =>
        jobdesk.tugas_utama.some((t) =>
          t
            .replace(/\*/g, "")
            .toLowerCase()
            .includes(rule.replace(/\*/g, "").toLowerCase().slice(0, 18))
        )
      )
    : false;
  const hasLpj = jobdesk
    ? jobdesk.laporan.some((l) => /lpj|laporan pertanggung\s*jawaban/i.test(l))
    : false;
  const hasMsOffice = jobdesk
    ? jobdesk.kualifikasi.hard_skill.some((h) =>
        h.replace(/\*/g, "").toLowerCase().includes("ms. office")
      )
    : false;

  const unexplainedAcronyms = jobdesk ? detectUnexplainedAcronyms(jobdesk) : [];
  const rawPoints = countRawSourcePoints(rawText);
  const totalOutputPoints = jobdesk
    ? jobdesk.tugas_utama.length +
      jobdesk.administrasi.length +
      jobdesk.laporan.length +
      (metadata.levelJabatan === "Leader ke atas" ? jobdesk.wewenang.length : 0)
    : 0;
  const standardExtraPoints = enforceStandards ? 4 : 0;

  return (
    <aside className="no-print w-full xl:w-[320px] shrink-0 bg-white border-t xl:border-t-0 xl:border-l border-[#E4E6EB] flex flex-col">
      {onClose && (
        <div className="h-10 px-4 border-b border-[#F1F5F9] hidden xl:flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Panel Pengaturan Dokumen
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            title="Sembunyikan panel kanan"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="p-4 space-y-5 overflow-y-auto flex-1">
        {/* Metadata */}
        <section className="space-y-2.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Metadata Dokumen
          </h2>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Nama Posisi
            </label>
            <input
              type="text"
              value={metadata.namaPosisi}
              onChange={(e) => updateMeta("namaPosisi", e.target.value)}
              placeholder="mis. Leader Logistic"
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Badan Usaha
            </label>
            <input
              type="text"
              value={metadata.badanUsaha}
              onChange={(e) => updateMeta("badanUsaha", e.target.value)}
              placeholder="mis. PT Satu Media Indonesia"
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Nomor Dokumen
              </label>
              <input
                type="text"
                value={metadata.nomorDokumen}
                onChange={(e) => updateMeta("nomorDokumen", e.target.value)}
                placeholder="000/JD-..."
                className="ui-input w-full h-9 rounded-md px-2.5 text-[12.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Revisi
              </label>
              <input
                type="text"
                value={metadata.revisi}
                onChange={(e) => updateMeta("revisi", e.target.value)}
                placeholder="00"
                className="ui-input w-full h-9 rounded-md px-2.5 text-[12.5px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Berlaku Tanggal
              </label>
              <input
                type="text"
                value={metadata.berlakuTanggal}
                onChange={(e) => updateMeta("berlakuTanggal", e.target.value)}
                placeholder="31/12/2026"
                className="ui-input w-full h-9 rounded-md px-2.5 text-[12.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700 mb-1">
                Level Jabatan
              </label>
              <select
                value={metadata.levelJabatan}
                onChange={(e) =>
                  updateMeta("levelJabatan", e.target.value as LevelJabatan)
                }
                className="ui-input w-full h-9 rounded-md px-2 text-[12px]"
              >
                <option value="Staff / Non-Leader">Staff / Non-Leader</option>
                <option value="Leader ke atas">Leader ke atas</option>
              </select>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleLogoFile(file);
              }}
            />
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="btn-secondary h-8 px-3 rounded-md text-[12px] font-medium inline-flex items-center gap-1.5"
            >
              <ImagePlus className="w-3.5 h-3.5 text-slate-500" />
              {metadata.logoDataUrl ? "Ganti Logo" : "Upload Logo"}
            </button>
            {metadata.logoDataUrl && (
              <button
                type="button"
                onClick={() => updateMeta("logoDataUrl", undefined)}
                className="text-[11.5px] text-rose-600 hover:underline"
              >
                Hapus
              </button>
            )}
          </div>
        </section>

        <div className="border-t border-[#F1F5F9]" />

        {/* Struktur */}
        <section className="space-y-2.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Struktur & Catatan AI
          </h2>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Divisi
            </label>
            <input
              type="text"
              value={notes.divisi}
              onChange={(e) => updateNote("divisi", e.target.value)}
              placeholder="mis. Logistik & Gudang"
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Atasan Langsung
            </label>
            <input
              type="text"
              value={notes.atasanLangsung}
              onChange={(e) => updateNote("atasanLangsung", e.target.value)}
              placeholder="Chief Executive Officer (CEO)"
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Bawahan Langsung
            </label>
            <input
              type="text"
              value={notes.bawahanLangsung}
              onChange={(e) => updateNote("bawahanLangsung", e.target.value)}
              placeholder="mis. Staff Gudang, Admin"
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Instruksi Khusus
            </label>
            <textarea
              rows={2}
              value={notes.instruksiKhusus}
              onChange={(e) => updateNote("instruksiKhusus", e.target.value)}
              placeholder="Catatan tambahan konteks jabatan..."
              className="ui-input w-full rounded-md px-3 py-2 text-[12.5px] resize-none"
            />
          </div>
        </section>

        <div className="border-t border-[#F1F5F9]" />

        {/* File Mentah */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Sumber Job Analysis
            </h2>
            <div className="inline-flex rounded-md border border-slate-200 p-0.5 bg-slate-50">
              <button
                type="button"
                onClick={() => setInputMode("upload")}
                className={`px-2 py-0.5 text-[11px] font-medium rounded ${
                  inputMode === "upload"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                File
              </button>
              <button
                type="button"
                onClick={() => setInputMode("paste")}
                className={`px-2 py-0.5 text-[11px] font-medium rounded inline-flex items-center gap-1 ${
                  inputMode === "paste"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                <ClipboardPaste className="w-3 h-3" />
                Teks
              </button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".docx,.pdf,.txt"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />

          {inputMode === "upload" ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) void handleFile(file);
              }}
              className={`rounded-lg border border-dashed p-3.5 text-center transition-colors ${
                isDragging
                  ? "border-[#1D4ED8] bg-blue-50/50"
                  : "border-slate-300 bg-slate-50/70 hover:border-slate-400"
              }`}
            >
              {isParsing ? (
                <div className="py-2 flex flex-col items-center gap-1.5">
                  <Loader2 className="w-5 h-5 text-slate-600 animate-spin" />
                  <span className="text-[12px] text-slate-600">Membaca file...</span>
                </div>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-slate-400 mx-auto mb-1" />
                  <p className="text-[12px] text-slate-700 font-medium">
                    .docx, .pdf, atau .txt (maks. 15 MB)
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-secondary mt-2 h-8 px-3 rounded-md text-[12px] font-medium"
                  >
                    Pilih File
                  </button>
                </>
              )}
            </div>
          ) : (
            <textarea
              rows={5}
              value={rawText}
              onChange={(e) => {
                onRawTextChange(e.target.value);
                if (uploadedFileName) onUploadedFileNameChange(null);
              }}
              placeholder="Tempel catatan mentah Job Analysis di sini..."
              className="ui-input w-full rounded-md p-2.5 text-[12.5px] leading-relaxed resize-y"
            />
          )}

          {(uploadedFileName || rawText.trim().length > 0) && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11.5px] font-medium text-emerald-900 truncate">
                    {uploadedFileName || "Teks mentah manual"}
                  </p>
                  <p className="text-[10.5px] text-emerald-700">
                    {rawPoints} poin terdeteksi •{" "}
                    {rawText.trim().length.toLocaleString("id-ID")} karakter
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onRawTextChange("");
                  onUploadedFileNameChange(null);
                }}
                className="p-1 text-emerald-700 hover:text-rose-600"
                aria-label="Hapus sumber"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onGenerate}
            disabled={isGenerating}
            className="btn-accent w-full h-10 rounded-md text-[13px] font-semibold flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menyusun Dokumen...
              </>
            ) : (
              <span>Generate Dokumen</span>
            )}
          </button>
        </section>

        {/* Audit Standar & Singkatan */}
        {jobdesk && (
          <>
            <div className="border-t border-[#F1F5F9]" />
            <section className="space-y-2.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pemeriksaan Standar & Fidelity
              </h2>

              <div className="rounded-md bg-slate-50 border border-slate-200 px-3 py-2 text-[12px] flex items-center justify-between">
                <span className="text-slate-600">Poin sumber vs output</span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {rawPoints || "-"} → {totalOutputPoints}
                  {standardExtraPoints > 0 && (
                    <span className="text-[10.5px] font-normal text-slate-500">
                      {" "}(+{standardExtraPoints} baku)
                    </span>
                  )}
                </span>
              </div>

              <ul className="space-y-1.5 text-[12px]">
                <li className="flex items-center gap-2 text-slate-700">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center ${
                      hasClosing3
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <Check className="w-2.5 h-2.5" />
                  </span>
                  <span>3 poin baku penutup Tugas Utama</span>
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center ${
                      hasLpj
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <Check className="w-2.5 h-2.5" />
                  </span>
                  <span>Poin baku LPJ mingguan</span>
                </li>
                <li className="flex items-center gap-2 text-slate-700">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center ${
                      hasMsOffice
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <Check className="w-2.5 h-2.5" />
                  </span>
                  <span>Hard Skill Ms. Office lengkap</span>
                </li>
              </ul>

              {unexplainedAcronyms.length > 0 ? (
                <div className="rounded-md bg-amber-50 border border-amber-200 p-2.5 text-[11.5px] text-amber-900">
                  <div className="font-semibold flex items-center gap-1.5 mb-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    Singkatan belum dijelaskan ({unexplainedAcronyms.length}):
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {unexplainedAcronyms.map((acr) => (
                      <span
                        key={acr}
                        className="px-1.5 py-0.5 rounded bg-white border border-amber-200 font-mono text-[10.5px]"
                      >
                        {acr}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-2 text-[11.5px] text-emerald-800 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>Tidak ada singkatan tanpa penjelasan.</span>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </aside>
  );
}

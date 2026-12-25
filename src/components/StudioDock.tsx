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
  Sparkles,
  Building2,
  ShieldCheck,
} from "lucide-react";
import type {
  CompanyTemplate,
  JobdeskData,
  JobdeskMetadata,
  JobdeskNotes,
  LevelJabatan,
} from "@/types/jobdesk";
import { extractTextFromFile } from "@/lib/fileParser";
import { STANDARD_TUGAS_UTAMA_CLOSING } from "@/lib/constants";
import {
  compressImageToDataUrl,
  countItalicTerms,
  countRawSourcePoints,
  detectUnexplainedAcronyms,
} from "@/lib/textFormat";

type DockTab = "source" | "identity" | "quality";

interface StudioDockProps {
  metadata: JobdeskMetadata;
  onMetadataChange: (next: JobdeskMetadata) => void;
  notes: JobdeskNotes;
  onNotesChange: (next: JobdeskNotes) => void;
  rawText: string;
  onRawTextChange: (text: string) => void;
  uploadedFileName: string | null;
  onUploadedFileNameChange: (name: string | null) => void;
  jobdesk: JobdeskData | null;
  templates: CompanyTemplate[];
  onApplyTemplate: (tpl: CompanyTemplate) => void;
  enforceStandards: boolean;
  onGenerate: () => void;
  onLoadSample: () => void;
  isGenerating: boolean;
  onNotify: (type: "success" | "error" | "info", text: string) => void;
}

export function StudioDock({
  metadata,
  onMetadataChange,
  notes,
  onNotesChange,
  rawText,
  onRawTextChange,
  uploadedFileName,
  onUploadedFileNameChange,
  jobdesk,
  templates,
  onApplyTemplate,
  enforceStandards,
  onGenerate,
  onLoadSample,
  isGenerating,
  onNotify,
}: StudioDockProps) {
  const [tab, setTab] = useState<DockTab>("source");
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = async (file: File) => {
    setIsParsing(true);
    try {
      const text = await extractTextFromFile(file);
      onRawTextChange(text);
      onUploadedFileNameChange(file.name);
      onNotify("success", `Teks diekstrak dari "${file.name}".`);
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Gagal membaca file.");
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
      onNotify("success", "Logo header berhasil dipasang.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Gagal memproses logo.");
    } finally {
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  };

  const updateMeta = <K extends keyof JobdeskMetadata>(
    key: K,
    value: JobdeskMetadata[K]
  ) => onMetadataChange({ ...metadata, [key]: value });

  const updateNote = <K extends keyof JobdeskNotes>(
    key: K,
    value: JobdeskNotes[K]
  ) => onNotesChange({ ...notes, [key]: value });

  const rawPoints = countRawSourcePoints(rawText);
  const totalOutputPoints = jobdesk
    ? jobdesk.tugas_utama.length +
      jobdesk.administrasi.length +
      jobdesk.laporan.length +
      (metadata.levelJabatan === "Leader ke atas" ? jobdesk.wewenang.length : 0)
    : 0;
  const standardExtraPoints = enforceStandards ? 4 : 0;
  const italicCount = jobdesk ? countItalicTerms(jobdesk) : 0;
  const unexplainedAcronyms = jobdesk ? detectUnexplainedAcronyms(jobdesk) : [];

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

  const qualityScore = [hasClosing3, hasLpj, hasMsOffice, unexplainedAcronyms.length === 0].filter(
    Boolean
  ).length;

  return (
    <aside className="no-print w-full lg:w-[376px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#E2E5EA] flex flex-col">
      {/* 3-Step Horizontal Segmented Tabs */}
      <div className="p-3 border-b border-[#E9ECF1]">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F3F4F6]">
          <button
            type="button"
            onClick={() => setTab("source")}
            className={`h-8 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
              tab === "source"
                ? "bg-white text-[#111827] shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <span className="w-4 h-4 rounded-full text-[10px] flex items-center justify-center bg-slate-900 text-white">
              1
            </span>
            <span>Sumber</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("identity")}
            className={`h-8 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
              tab === "identity"
                ? "bg-white text-[#111827] shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center ${
                metadata.namaPosisi.trim()
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-300 text-slate-700"
              }`}
            >
              2
            </span>
            <span>Identitas</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("quality")}
            className={`h-8 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
              tab === "quality"
                ? "bg-white text-[#111827] shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center ${
                jobdesk && unexplainedAcronyms.length === 0
                  ? "bg-emerald-600 text-white"
                  : jobdesk
                    ? "bg-amber-500 text-white"
                    : "bg-slate-300 text-slate-700"
              }`}
            >
              3
            </span>
            <span>Mutu</span>
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === "source" && (
          <>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[14px] font-bold text-[#111827]">
                  Sumber Job Analysis
                </h2>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  Seluruh poin sumber dipertahankan 1:1 tanpa ditambah atau dikurangi.
                </p>
              </div>
              <button
                type="button"
                onClick={onLoadSample}
                className="shrink-0 text-[11.5px] font-semibold text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-md transition-colors"
              >
                Isi Contoh
              </button>
            </div>

            {/* Quick Mode Switch */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setInputMode("upload")}
                className={`h-9 rounded-lg border text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  inputMode === "upload"
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setInputMode("paste")}
                className={`h-9 rounded-lg border text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  inputMode === "paste"
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Tempel Teks
              </button>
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
                className={`rounded-xl border-2 border-dashed p-6 text-center transition-all ${
                  isDragging
                    ? "border-blue-600 bg-blue-50"
                    : "border-slate-200 bg-slate-50/70 hover:border-slate-400"
                }`}
              >
                {isParsing ? (
                  <div className="py-3 flex flex-col items-center gap-2">
                    <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                    <span className="text-[12.5px] font-medium text-slate-700">
                      Mengekstrak isi dokumen...
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center mx-auto mb-3">
                      <Upload className="w-4 h-4 text-slate-700" />
                    </div>
                    <p className="text-[13px] font-semibold text-slate-900">
                      Tarik & lepas file di sini
                    </p>
                    <p className="text-[11.5px] text-slate-500 mt-0.5">
                      Mendukung .docx (tabel/daftar), .pdf, .txt (maks. 15 MB)
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-secondary mt-3.5 h-8 px-4 rounded-lg text-[12px] font-semibold"
                    >
                      Pilih File dari Komputer
                    </button>
                  </>
                )}
              </div>
            ) : (
              <textarea
                rows={8}
                value={rawText}
                onChange={(e) => {
                  onRawTextChange(e.target.value);
                  if (uploadedFileName) onUploadedFileNameChange(null);
                }}
                placeholder="Tempel seluruh poin mentah Job Analysis di sini..."
                className="ui-input w-full rounded-xl p-3 text-[12.5px] leading-relaxed resize-y"
              />
            )}

            {(uploadedFileName || rawText.trim().length > 0) && (
              <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-emerald-950 truncate">
                      {uploadedFileName || "Teks mentah manual"}
                    </p>
                    <p className="text-[11px] text-emerald-700">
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
                  className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100 hover:text-rose-600"
                  aria-label="Hapus sumber"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                Instruksi Tambahan (Opsional)
              </label>
              <textarea
                rows={2}
                value={notes.instruksiKhusus}
                onChange={(e) => updateNote("instruksiKhusus", e.target.value)}
                placeholder="Mis. istilah internal atau penekanan posisi..."
                className="ui-input w-full rounded-xl px-3 py-2 text-[12.5px] resize-none"
              />
            </div>

            {!metadata.namaPosisi.trim() && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-[12px] text-amber-900 flex items-center justify-between gap-2">
                <span>Isi Nama Posisi dulu sebelum generate.</span>
                <button
                  type="button"
                  onClick={() => setTab("identity")}
                  className="font-semibold underline shrink-0"
                >
                  Buka Identitas
                </button>
              </div>
            )}
          </>
        )}

        {tab === "identity" && (
          <>
            <div className="space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                  Nama Posisi
                </label>
                <input
                  type="text"
                  value={metadata.namaPosisi}
                  onChange={(e) => updateMeta("namaPosisi", e.target.value)}
                  placeholder="mis. Leader Logistic"
                  className="ui-input w-full h-9 rounded-lg px-3 text-[13px] font-medium"
                />
              </div>

              {/* Quick Company Template Picker */}
              {templates.length > 0 && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                    Pilih Cepat Badan Usaha
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {templates.slice(0, 4).map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => onApplyTemplate(tpl)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11.5px] font-medium border transition-colors ${
                          metadata.badanUsaha === tpl.namaBadanUsaha
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        <Building2 className="w-3 h-3" />
                        <span className="truncate max-w-[140px]">
                          {tpl.namaBadanUsaha}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                  Nama Badan Usaha
                </label>
                <input
                  type="text"
                  value={metadata.badanUsaha}
                  onChange={(e) => updateMeta("badanUsaha", e.target.value)}
                  placeholder="PT Satu Media Indonesia"
                  className="ui-input w-full h-9 rounded-lg px-3 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                    Nomor Dokumen
                  </label>
                  <input
                    type="text"
                    value={metadata.nomorDokumen}
                    onChange={(e) => updateMeta("nomorDokumen", e.target.value)}
                    placeholder="001/JD-..."
                    className="ui-input w-full h-9 rounded-lg px-2.5 text-[12.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                    Revisi
                  </label>
                  <input
                    type="text"
                    value={metadata.revisi}
                    onChange={(e) => updateMeta("revisi", e.target.value)}
                    placeholder="00"
                    className="ui-input w-full h-9 rounded-lg px-2.5 text-[12.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                  Berlaku Tanggal
                </label>
                <input
                  type="text"
                  value={metadata.berlakuTanggal}
                  onChange={(e) => updateMeta("berlakuTanggal", e.target.value)}
                  placeholder="31/12/2026"
                  className="ui-input w-full h-9 rounded-lg px-3 text-[12.5px]"
                />
              </div>

              {/* Segmented Level Jabatan */}
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                  Level Jabatan
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F3F4F6]">
                  {(
                    ["Staff / Non-Leader", "Leader ke atas"] as LevelJabatan[]
                  ).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => updateMeta("levelJabatan", lvl)}
                      className={`h-8 rounded-md text-[12px] font-semibold transition-all ${
                        metadata.levelJabatan === lvl
                          ? "bg-white text-[#111827] shadow-sm"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {lvl === "Staff / Non-Leader" ? "Staff" : "Leader+"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                    Divisi
                  </label>
                  <input
                    type="text"
                    value={notes.divisi}
                    onChange={(e) => updateNote("divisi", e.target.value)}
                    placeholder="mis. Logistik & Gudang"
                    className="ui-input w-full h-9 rounded-lg px-3 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                    Atasan Langsung
                  </label>
                  <input
                    type="text"
                    value={notes.atasanLangsung}
                    onChange={(e) => updateNote("atasanLangsung", e.target.value)}
                    placeholder="Chief Executive Officer (CEO)"
                    className="ui-input w-full h-9 rounded-lg px-3 text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                    Bawahan Langsung
                  </label>
                  <input
                    type="text"
                    value={notes.bawahanLangsung}
                    onChange={(e) => updateNote("bawahanLangsung", e.target.value)}
                    placeholder="mis. Staff Gudang, Admin"
                    className="ui-input w-full h-9 rounded-lg px-3 text-[13px]"
                  />
                </div>
              </div>

              {/* Logo Upload */}
              <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-2">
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
                  className="btn-secondary h-9 px-3 rounded-lg text-[12px] font-semibold inline-flex items-center gap-1.5"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-slate-500" />
                  {metadata.logoDataUrl ? "Ganti Logo Header" : "Upload Logo Header"}
                </button>
                {metadata.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => updateMeta("logoDataUrl", undefined)}
                    className="text-[12px] font-medium text-rose-600 hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        {tab === "quality" && (
          <div className="space-y-3.5">
            {!jobdesk ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 text-center">
                <ShieldCheck className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                <p className="text-[13px] font-semibold text-slate-800">
                  Belum ada dokumen untuk diaudit
                </p>
                <p className="text-[12px] text-slate-500 mt-1">
                  Generate dokumen atau klik Isi Contoh untuk melihat skor mutu otomatis.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-xl bg-[#111827] text-white p-4 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      Skor Kepatuhan Standar
                    </div>
                    <div className="text-[26px] font-bold leading-tight mt-0.5 tabular-nums">
                      {qualityScore}/4
                    </div>
                  </div>
                  <div className="text-right text-[11.5px] text-slate-300 space-y-0.5">
                    <div>{italicCount} frasa miring</div>
                    <div>Arial Narrow 12 pt</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <div className="text-[11px] text-slate-500">Poin Sumber</div>
                    <div className="text-[18px] font-bold text-slate-900 tabular-nums mt-0.5">
                      {rawPoints || "-"}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <div className="text-[11px] text-slate-500">
                      Output {standardExtraPoints > 0 ? `(+${standardExtraPoints} baku)` : ""}
                    </div>
                    <div className="text-[18px] font-bold text-slate-900 tabular-nums mt-0.5">
                      {totalOutputPoints}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 divide-y divide-slate-100">
                  {[
                    { ok: hasClosing3, label: "3 poin baku penutup Tugas Utama" },
                    { ok: hasLpj, label: "Poin baku Laporan Pertanggung Jawaban (LPJ)" },
                    { ok: hasMsOffice, label: "Hard Skill Ms. Office tercetak miring" },
                    {
                      ok: unexplainedAcronyms.length === 0,
                      label: "Seluruh singkatan memiliki kepanjangan",
                    },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="px-3 py-2.5 flex items-center gap-2.5 text-[12.5px]"
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          row.ok
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {row.ok ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <AlertTriangle className="w-3 h-3" />
                        )}
                      </span>
                      <span className="text-slate-700">{row.label}</span>
                    </div>
                  ))}
                </div>

                {unexplainedAcronyms.length > 0 && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-[12px] text-amber-900">
                    <div className="font-semibold mb-1.5">
                      Perlu ditambahkan kepanjangan:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {unexplainedAcronyms.map((acr) => (
                        <span
                          key={acr}
                          className="px-2 py-0.5 rounded bg-white border border-amber-200 font-mono text-[11px] font-semibold"
                        >
                          {acr}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Sticky Bottom Generate Action */}
      <div className="p-3.5 border-t border-[#E9ECF1] bg-white">
        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating}
          className="btn-accent w-full h-11 rounded-xl text-[13.5px] font-semibold flex items-center justify-center gap-2 shadow-sm"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Menyusun dengan AI...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Susun Dokumen Sekarang
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

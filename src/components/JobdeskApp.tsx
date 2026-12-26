"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Download,
  Printer,
  Save,
  Loader2,
  FilePlus2,
  FileText,
  History,
  Building2,
  PenTool,
  Settings,
  Upload,
  Plus,
  Check,
  AlertTriangle,
  Trash2,
  Sparkles,
  ImagePlus,
  ClipboardPaste,
  LayoutGrid,
} from "lucide-react";
import { DocumentPreview } from "@/components/DocumentPreview";
import { PrintDocument } from "@/components/PrintDocument";
import { HistoryView } from "@/components/views/HistoryView";
import { TemplatesView } from "@/components/views/TemplatesView";
import { ApprovalView } from "@/components/views/ApprovalView";
import { SettingsView } from "@/components/views/SettingsView";
import { ToastContainer, type ToastMessage } from "@/components/Toast";
import {
  DEFAULT_APPROVAL_CONFIG,
  DEFAULT_SETTINGS,
  DUMMY_ECOMMERCE_JOBDESK,
  DUMMY_ECOMMERCE_METADATA,
  DUMMY_ECOMMERCE_NOTES,
  DUMMY_ECOMMERCE_RAW_TEXT,
  EMPTY_METADATA,
  EMPTY_NOTES,
  STANDARD_TUGAS_UTAMA_CLOSING,
} from "@/lib/constants";
import {
  buildBackupPayload,
  clearDraft,
  loadApprovalConfig,
  loadDraft,
  loadHistory,
  loadSettings,
  loadTemplates,
  saveApprovalConfig,
  saveDraft,
  saveHistory,
  saveSettings,
  saveTemplates,
  type BackupPayload,
} from "@/lib/storage";
import { extractTextFromFile } from "@/lib/fileParser";
import {
  compressImageToDataUrl,
  countItalicTerms,
  countRawSourcePoints,
  detectUnexplainedAcronyms,
} from "@/lib/textFormat";
import { exportJobdeskToDocx } from "@/lib/docxExport";
import type {
  AppSettings,
  ApprovalConfig,
  CompanyTemplate,
  HistoryItem,
  JobdeskData,
  JobdeskMetadata,
  JobdeskNotes,
  LevelJabatan,
  NavSection,
} from "@/types/jobdesk";

const TOP_NAV: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Studio", icon: LayoutGrid },
  { id: "history", label: "Riwayat", icon: History },
  { id: "templates", label: "Template", icon: Building2 },
  { id: "approval", label: "Pengesahan", icon: PenTool },
  { id: "settings", label: "Pengaturan", icon: Settings },
];

export function JobdeskApp() {
  const [activeNav, setActiveNav] = useState<NavSection>("dashboard");
  const [hydrated, setHydrated] = useState(false);
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);

  const [metadata, setMetadata] = useState<JobdeskMetadata>(EMPTY_METADATA);
  const [notes, setNotes] = useState<JobdeskNotes>(EMPTY_NOTES);
  const [rawText, setRawText] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [jobdesk, setJobdesk] = useState<JobdeskData | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [templates, setTemplates] = useState<CompanyTemplate[]>([]);
  const [approval, setApproval] = useState<ApprovalConfig>(DEFAULT_APPROVAL_CONFIG);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);

  const notify = useCallback(
    (type: ToastMessage["type"], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  useEffect(() => {
    const loadedSettings = loadSettings();
    setSettings(loadedSettings);
    setHistory(loadHistory());
    setTemplates(loadTemplates());
    setApproval(loadApprovalConfig());

    const draft = loadDraft();
    if (draft) {
      setMetadata(draft.metadata);
      setNotes(draft.notes);
      setRawText(draft.rawText);
      setUploadedFileName(draft.uploadedFileName);
      setJobdesk(draft.jobdesk);
      setActiveHistoryId(draft.activeHistoryId);
    } else {
      setMetadata({
        ...EMPTY_METADATA,
        badanUsaha: loadedSettings.defaultBadanUsaha || "",
        revisi: loadedSettings.defaultRevisi || "00",
        berlakuTanggal: loadedSettings.defaultBerlakuTanggal || "31/12/2026",
      });
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      saveDraft({
        metadata,
        notes,
        rawText,
        uploadedFileName,
        jobdesk,
        activeHistoryId,
        savedAt: new Date().toISOString(),
      });
    }, 500);
    return () => {
      if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    };
  }, [hydrated, metadata, notes, rawText, uploadedFileName, jobdesk, activeHistoryId]);

  const handleFile = async (file: File) => {
    setIsParsing(true);
    try {
      const text = await extractTextFromFile(file);
      setRawText(text);
      setUploadedFileName(file.name);
      notify("success", `Teks diekstrak dari "${file.name}".`);
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Gagal membaca file.");
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleLogoFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      notify("error", "Logo harus berupa file gambar PNG/JPG.");
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file, 300);
      setMetadata((prev) => ({ ...prev, logoDataUrl: compressed }));
      notify("success", "Logo perusahaan terpasang di header.");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Gagal memproses logo.");
    } finally {
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  };

  const handleSaveHistory = (
    nextData: JobdeskData,
    meta: JobdeskMetadata,
    noteValues: JobdeskNotes,
    forceNewId = false
  ): string => {
    const now = new Date().toISOString();
    const targetId = forceNewId ? null : activeHistoryId;
    const existingIdx = targetId
      ? history.findIndex((h) => h.id === targetId)
      : -1;
    const id =
      targetId || `jd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    let updated: HistoryItem[];
    if (existingIdx >= 0) {
      updated = [...history];
      updated[existingIdx] = {
        ...updated[existingIdx],
        updatedAt: now,
        metadata: meta,
        notes: noteValues,
        data: nextData,
      };
    } else {
      updated = [
        {
          id,
          createdAt: now,
          updatedAt: now,
          metadata: meta,
          notes: noteValues,
          data: nextData,
        },
        ...history,
      ].slice(0, 40);
    }

    setHistory(updated);
    setActiveHistoryId(id);
    const res = saveHistory(updated);
    if (!res.ok && res.error) notify("error", res.error);
    return id;
  };

  const handleNewBlankDoc = () => {
    clearDraft();
    setActiveHistoryId(null);
    setJobdesk(null);
    setRawText("");
    setUploadedFileName(null);
    setNotes({ ...EMPTY_NOTES });
    setMetadata({
      ...EMPTY_METADATA,
      badanUsaha: settings.defaultBadanUsaha || "",
      revisi: settings.defaultRevisi || "00",
      berlakuTanggal: settings.defaultBerlakuTanggal || "31/12/2026",
    });
    setActiveNav("dashboard");
    notify("info", "Lembar baru siap digunakan.");
  };

  const handleLoadSample = () => {
    setActiveHistoryId(null);
    setMetadata({ ...DUMMY_ECOMMERCE_METADATA });
    setNotes({ ...DUMMY_ECOMMERCE_NOTES });
    setRawText(DUMMY_ECOMMERCE_RAW_TEXT);
    setUploadedFileName("Sample_Job_Analysis_ECommerce_Manager.txt");
    setJobdesk(structuredClone(DUMMY_ECOMMERCE_JOBDESK));
    setActiveNav("dashboard");
    notify("info", "Contoh E-Commerce Manager dimuat (Arial Narrow 12 pt).");
  };

  const handleGenerate = async () => {
    if (!metadata.namaPosisi.trim()) {
      notify("error", "Harap isi Nama Posisi terlebih dahulu.");
      return;
    }
    if (!rawText.trim()) {
      notify(
        "error",
        "Unggah file mentah (.docx/.pdf/.txt), tempel teks, atau klik Isi Contoh."
      );
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metadata,
          notes,
          rawText,
          enforceStandards: settings.enforceStandardClosingPoints,
        }),
      });
      const payload = (await response.json()) as {
        data?: JobdeskData;
        error?: string;
        model?: string;
      };
      if (!response.ok || !payload.data) {
        throw new Error(
          payload.error || "Gagal menyusun dokumen melalui Gemini API."
        );
      }
      setJobdesk(payload.data);
      handleSaveHistory(payload.data, metadata, notes, !activeHistoryId);
      notify(
        "success",
        `Dokumen berhasil disusun (${payload.model || "Gemini API"}).`
      );
      setTimeout(() => {
        editorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (error) {
      notify(
        "error",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menghubungi Gemini API."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const syncedJobdesk: JobdeskData | null = jobdesk
    ? {
        ...jobdesk,
        identitas: {
          ...jobdesk.identitas,
          nama_jabatan: metadata.namaPosisi || jobdesk.identitas.nama_jabatan,
          badan_usaha: metadata.badanUsaha || jobdesk.identitas.badan_usaha,
          nomor_dokumen: metadata.nomorDokumen || jobdesk.identitas.nomor_dokumen,
        },
      }
    : null;

  const handleExportDocx = async (
    targetData: JobdeskData | null = syncedJobdesk,
    targetMeta: JobdeskMetadata = metadata
  ) => {
    if (!targetData) return;
    setIsExporting(true);
    try {
      await exportJobdeskToDocx({
        data: targetData,
        metadata: targetMeta,
        approval,
        font: settings.exportFont,
      });
      notify(
        "success",
        `File .docx (${settings.exportFont} 12 pt) berhasil diunduh.`
      );
    } catch (error) {
      notify(
        "error",
        error instanceof Error ? error.message : "Gagal mengekspor .docx."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleApplyTemplate = (tpl: CompanyTemplate) => {
    const year = new Date().getFullYear();
    setMetadata((prev) => ({
      ...prev,
      badanUsaha: tpl.namaBadanUsaha,
      nomorDokumen: `${tpl.prefixNomor}${year}`,
      revisi: settings.defaultRevisi || "00",
      berlakuTanggal: settings.defaultBerlakuTanggal || "31/12/2026",
      logoDataUrl: tpl.logoDataUrl ?? prev.logoDataUrl,
    }));
    setNotes((prev) => ({
      ...prev,
      divisi: tpl.defaultDivisi,
      atasanLangsung: tpl.defaultAtasan,
    }));
    setActiveNav("dashboard");
    notify("success", `Template "${tpl.namaBadanUsaha}" diterapkan.`);
  };

  const handleExportBackup = () => {
    const payload = buildBackupPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jobdeskku-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("success", "Backup JSON berhasil diunduh.");
  };

  const handleImportBackup = (payload: BackupPayload) => {
    if (Array.isArray(payload.history)) {
      setHistory(payload.history);
      saveHistory(payload.history);
    }
    if (Array.isArray(payload.templates)) {
      setTemplates(payload.templates);
      saveTemplates(payload.templates);
    }
    if (payload.approval) {
      setApproval(payload.approval);
      saveApprovalConfig(payload.approval);
    }
    if (payload.settings) {
      const merged = { ...DEFAULT_SETTINGS, ...payload.settings };
      setSettings(merged);
      saveSettings(merged);
    }
    notify("success", "Data backup berhasil dipulihkan.");
  };

  // Live Metrics for Hero Donut & KPI Readouts
  const rawPoints = countRawSourcePoints(rawText);
  const totalOutputPoints = syncedJobdesk
    ? syncedJobdesk.tugas_utama.length +
      syncedJobdesk.administrasi.length +
      syncedJobdesk.laporan.length +
      (metadata.levelJabatan === "Leader ke atas"
        ? syncedJobdesk.wewenang.length
        : 0)
    : 0;
  const italicCount = syncedJobdesk ? countItalicTerms(syncedJobdesk) : 0;
  const unexplainedAcronyms = syncedJobdesk
    ? detectUnexplainedAcronyms(syncedJobdesk)
    : [];

  const hasClosing3 = syncedJobdesk
    ? STANDARD_TUGAS_UTAMA_CLOSING.every((rule) =>
        syncedJobdesk.tugas_utama.some((t) =>
          t
            .replace(/\*/g, "")
            .toLowerCase()
            .includes(rule.replace(/\*/g, "").toLowerCase().slice(0, 18))
        )
      )
    : false;
  const hasLpj = syncedJobdesk
    ? syncedJobdesk.laporan.some((l) =>
        /lpj|laporan pertanggung\s*jawaban/i.test(l)
      )
    : false;
  const hasMsOffice = syncedJobdesk
    ? syncedJobdesk.kualifikasi.hard_skill.some((h) =>
        h.replace(/\*/g, "").toLowerCase().includes("ms. office")
      )
    : false;

  const passedChecks = [
    hasClosing3,
    hasLpj,
    hasMsOffice,
    unexplainedAcronyms.length === 0 && Boolean(syncedJobdesk),
  ].filter(Boolean).length;
  const scorePercent = syncedJobdesk ? Math.round((passedChecks / 4) * 100) : 0;

  // SVG Donut ring math
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (scorePercent / 100) * circumference;

  return (
    <>
      <div className="no-print min-h-screen px-3 py-4 sm:px-6 sm:py-6 flex items-start justify-center gap-4">
        {/* Detached Floating Left Vertical Icon Dock */}
        <aside className="hidden xl:flex flex-col items-center gap-2.5 p-2 rounded-full spatial-dock sticky top-16 mt-20">
          {TOP_NAV.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                title={item.label}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isActive
                    ? "bg-white/25 text-[#F7F5E8] shadow-inner"
                    : "text-[#D8D3C6]/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
              </button>
            );
          })}
          <div className="w-5 h-px bg-white/15 my-0.5" />
          <button
            type="button"
            onClick={() => setActiveNav("settings")}
            title="Pengaturan"
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              activeNav === "settings"
                ? "bg-white/25 text-[#F7F5E8]"
                : "text-[#D8D3C6]/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>
        </aside>

        {/* Main Floating Smoked-Glass Spatial Window */}
        <div className="spatial-window w-full max-w-[1220px] rounded-[28px] sm:rounded-[34px] p-4 sm:p-7 space-y-6">
          {/* Top Bar: Brand + Centered Pill Nav + Profile/Quick Actions */}
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F7F5E8] text-[#1C1B18] flex items-center justify-center font-extrabold text-[15px] shadow-sm">
                J
              </div>
              <span className="text-[16px] font-bold tracking-tight text-[#F7F5EE]">
                jobdeskku
              </span>
            </div>

            <nav className="flex items-center gap-1 p-1 rounded-full bg-black/25 border border-white/10 overflow-x-auto max-w-full">
              {TOP_NAV.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className={`h-8 px-3.5 sm:px-4 rounded-full text-[12.5px] font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? "ivory-pill"
                        : "text-[#D8D3C6]/80 hover:text-white"
                    }`}
                  >
                    {item.label}
                    {item.id === "history" && history.length > 0 && (
                      <span className="ml-1.5 text-[10.5px] opacity-75">
                        {history.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="hidden md:flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="btn-secondary h-9 px-3.5 rounded-full text-[12px] font-medium"
              >
                Isi Contoh
              </button>
              <button
                type="button"
                onClick={handleNewBlankDoc}
                className="w-9 h-9 rounded-full btn-secondary flex items-center justify-center"
                title="Dokumen baru"
              >
                <FilePlus2 className="w-4 h-4" />
              </button>
            </div>
          </header>

          {activeNav === "dashboard" ? (
            <>
              {/* Hero Title + Donut Progress Ring + Large Numeric KPIs */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pt-1">
                <div className="flex items-center gap-6">
                  <div>
                    <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight leading-[1.08] text-[#F7F5EE]">
                      Jobdeskku
                      <br />
                      Formatter
                    </h1>
                  </div>

                  {/* Donut Ring */}
                  <div className="relative w-[78px] h-[78px] shrink-0 flex items-center justify-center">
                    <svg className="w-[78px] h-[78px] -rotate-90" viewBox="0 0 80 80">
                      <circle
                        cx="40"
                        cy="40"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,252,244,0.14)"
                        strokeWidth="8"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r={radius}
                        fill="none"
                        stroke="#F7F5E8"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-500"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[14px] font-bold text-[#F7F5EE] tabular-nums leading-none">
                        {scorePercent}%
                      </span>
                      <span className="text-[9px] text-[#D8D3C6]/70 mt-0.5">
                        Mutu
                      </span>
                    </div>
                  </div>
                </div>

                {/* Big KPI Readouts */}
                <div className="grid grid-cols-3 gap-4 sm:gap-8">
                  <div className="sm:pl-6 sm:border-l sm:border-white/10">
                    <div className="text-[11px] uppercase tracking-wider text-[#D8D3C6]/65">
                      Poin Sumber
                    </div>
                    <div className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#F7F5EE] tabular-nums leading-tight mt-0.5">
                      {rawPoints}
                    </div>
                  </div>
                  <div className="pl-4 sm:pl-6 border-l border-white/10">
                    <div className="text-[11px] uppercase tracking-wider text-[#D8D3C6]/65">
                      Total Output
                    </div>
                    <div className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#F7F5EE] tabular-nums leading-tight mt-0.5">
                      {totalOutputPoints}
                    </div>
                  </div>
                  <div className="pl-4 sm:pl-6 border-l border-white/10">
                    <div className="text-[11px] uppercase tracking-wider text-[#D8D3C6]/65">
                      Istilah <em className="italic">Italic</em>
                    </div>
                    <div className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#F7F5EE] tabular-nums leading-tight mt-0.5">
                      {italicCount}
                    </div>
                  </div>
                </div>
              </div>

              {/* Company Quick Filter Pill Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {templates.map((tpl) => {
                    const selected = metadata.badanUsaha === tpl.namaBadanUsaha;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleApplyTemplate(tpl)}
                        className={`h-8 px-3.5 rounded-full text-[12px] font-medium transition-all ${
                          selected
                            ? "ivory-pill font-semibold"
                            : "border border-white/20 text-[#E5E0D5] hover:bg-white/10"
                        }`}
                      >
                        {tpl.namaBadanUsaha}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setActiveNav("templates")}
                    className="w-8 h-8 rounded-full ivory-pill flex items-center justify-center"
                    title="Kelola Template Perusahaan"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {syncedJobdesk && (
                    <button
                      type="button"
                      onClick={() => {
                        handleSaveHistory(syncedJobdesk, metadata, notes);
                        notify("success", "Disimpan ke Riwayat.");
                      }}
                      className="btn-secondary h-8 px-3 rounded-full text-[12px] inline-flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => syncedJobdesk && window.print()}
                    disabled={!syncedJobdesk}
                    className="w-8 h-8 rounded-full btn-secondary flex items-center justify-center"
                    title="Print / Save PDF"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Main Asymmetric Bento Stage */}
              <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.95fr] gap-4">
                {/* LEFT BENTO PANEL: Upload + Metadata + Level Pills + Checklist */}
                <section className="smoked-card rounded-[26px] p-5 space-y-4">
                  {/* Upload / Paste Toggle & Dropzone */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[#F7F5EE]">
                      Sumber Job Analysis
                    </span>
                    <div className="inline-flex rounded-full bg-black/30 p-0.5 border border-white/10">
                      <button
                        type="button"
                        onClick={() => setInputMode("upload")}
                        className={`h-7 px-3 rounded-full text-[11.5px] font-medium transition-all ${
                          inputMode === "upload"
                            ? "ivory-pill font-semibold"
                            : "text-[#D8D3C6]/80"
                        }`}
                      >
                        Upload File
                      </button>
                      <button
                        type="button"
                        onClick={() => setInputMode("paste")}
                        className={`h-7 px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 transition-all ${
                          inputMode === "paste"
                            ? "ivory-pill font-semibold"
                            : "text-[#D8D3C6]/80"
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
                      className={`rounded-[20px] border border-dashed p-5 text-center transition-all ${
                        isDragging
                          ? "border-[#F7F5E8] bg-white/15"
                          : "border-white/25 bg-black/20 hover:border-white/45"
                      }`}
                    >
                      {isParsing ? (
                        <div className="py-2 flex flex-col items-center gap-2">
                          <Loader2 className="w-6 h-6 text-[#F7F5E8] animate-spin" />
                          <span className="text-[12.5px] text-[#E5E0D5]">
                            Mengekstrak teks...
                          </span>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-6 h-6 text-[#F7F5E8] mx-auto mb-1.5 opacity-90" />
                          <p className="text-[13.5px] font-semibold text-[#F7F5EE]">
                            Unggah draf .docx / .pdf / .txt
                          </p>
                          <p className="text-[11.5px] text-[#D8D3C6]/70 mt-0.5 mb-3">
                            Seret & lepas file atau pilih dari komputer (maks. 15 MB)
                          </p>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="btn-secondary h-8 px-4 rounded-full text-[12px] font-medium"
                          >
                            + Pilih File
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <textarea
                      rows={4}
                      value={rawText}
                      onChange={(e) => {
                        setRawText(e.target.value);
                        if (uploadedFileName) setUploadedFileName(null);
                      }}
                      placeholder="Tempel seluruh poin mentah Job Analysis di sini..."
                      className="glass-field w-full rounded-[18px] p-3.5 text-[12.5px] leading-relaxed resize-y"
                    />
                  )}

                  {(uploadedFileName || rawText.trim().length > 0) && (
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-full bg-emerald-400/15 border border-emerald-300/25">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        <span className="text-[12px] text-emerald-100 truncate">
                          {uploadedFileName || "Teks mentah manual"} — {rawPoints} poin
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setRawText("");
                          setUploadedFileName(null);
                        }}
                        className="p-1 text-emerald-200 hover:text-rose-300"
                        aria-label="Hapus sumber"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Metadata Inputs with crisp micro-labels */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="field-label">Nama Posisi</label>
                      <input
                        type="text"
                        value={metadata.namaPosisi}
                        onChange={(e) =>
                          setMetadata((prev) => ({ ...prev, namaPosisi: e.target.value }))
                        }
                        placeholder="mis. Leader Logistic"
                        className="glass-field w-full h-10 rounded-full px-4 text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="field-label">Nama Badan Usaha</label>
                      <input
                        type="text"
                        value={metadata.badanUsaha}
                        onChange={(e) =>
                          setMetadata((prev) => ({ ...prev, badanUsaha: e.target.value }))
                        }
                        placeholder="mis. PT Satu Media Indonesia"
                        className="glass-field w-full h-10 rounded-full px-4 text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="field-label">Nomor Dokumen</label>
                      <input
                        type="text"
                        value={metadata.nomorDokumen}
                        onChange={(e) =>
                          setMetadata((prev) => ({ ...prev, nomorDokumen: e.target.value }))
                        }
                        placeholder="001/JD-..."
                        className="glass-field w-full h-10 rounded-full px-4 text-[12.5px]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="field-label">Revisi</label>
                        <input
                          type="text"
                          value={metadata.revisi}
                          onChange={(e) =>
                            setMetadata((prev) => ({ ...prev, revisi: e.target.value }))
                          }
                          placeholder="00"
                          className="glass-field w-full h-10 rounded-full px-3.5 text-[12.5px]"
                        />
                      </div>
                      <div>
                        <label className="field-label">Berlaku Tanggal</label>
                        <input
                          type="text"
                          value={metadata.berlakuTanggal}
                          onChange={(e) =>
                            setMetadata((prev) => ({
                              ...prev,
                              berlakuTanggal: e.target.value,
                            }))
                          }
                          placeholder="31/12/2026"
                          className="glass-field w-full h-10 rounded-full px-3.5 text-[12px]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="field-label">Divisi</label>
                      <input
                        type="text"
                        value={notes.divisi}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, divisi: e.target.value }))
                        }
                        placeholder="mis. Operasional & Gudang"
                        className="glass-field w-full h-10 rounded-full px-4 text-[12.5px]"
                      />
                    </div>
                    <div>
                      <label className="field-label">Atasan Langsung</label>
                      <input
                        type="text"
                        value={notes.atasanLangsung}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, atasanLangsung: e.target.value }))
                        }
                        placeholder="Chief Executive Officer (CEO)"
                        className="glass-field w-full h-10 rounded-full px-4 text-[12.5px]"
                      />
                    </div>
                  </div>

                  {/* Level Jabatan Pills + Logo */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11.5px] text-[#D8D3C6]/75 mr-1">
                        Level:
                      </span>
                      {(
                        ["Staff / Non-Leader", "Leader ke atas"] as LevelJabatan[]
                      ).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() =>
                            setMetadata((prev) => ({ ...prev, levelJabatan: lvl }))
                          }
                          className={`h-8 px-4 rounded-full text-[12px] font-semibold transition-all ${
                            metadata.levelJabatan === lvl
                              ? "ivory-pill"
                              : "border border-white/20 text-[#E5E0D5] hover:bg-white/10"
                          }`}
                        >
                          {lvl === "Staff / Non-Leader" ? "Staff" : "Leader+"}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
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
                        className="btn-secondary h-8 px-3 rounded-full text-[11.5px] inline-flex items-center gap-1.5"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        {metadata.logoDataUrl ? "Ganti Logo" : "Upload Logo"}
                      </button>
                    </div>
                  </div>

                  {/* Generate CTA */}
                  <button
                    type="button"
                    onClick={() => void handleGenerate()}
                    disabled={isGenerating}
                    className="ivory-pill w-full h-11 rounded-full text-[13.5px] font-bold flex items-center justify-center gap-2 hover:brightness-95 transition-all disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Menyusun Dokumen...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generate Dokumen</span>
                      </>
                    )}
                  </button>
                </section>

                {/* RIGHT STACKED CARDS */}
                <div className="flex flex-col gap-4">
                  {/* Top Smoked Card: Quick Checklist & Acronym Audit */}
                  <section className="smoked-subcard rounded-[26px] p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[12.5px] font-semibold text-[#F7F5EE]">
                          Audit Mutu & Standar
                        </span>
                        <span className="text-[11px] text-[#D8D3C6]/75 bg-white/10 px-2.5 py-0.5 rounded-full">
                          {settings.exportFont} · 12 pt
                        </span>
                      </div>

                      <div className="space-y-2 text-[12.5px]">
                        {[
                          { ok: hasClosing3, label: "3 poin baku penutup Tugas Utama" },
                          { ok: hasLpj, label: "Poin baku LPJ mingguan" },
                          { ok: hasMsOffice, label: "Hard Skill Ms. Office miring" },
                          {
                            ok: Boolean(syncedJobdesk) && unexplainedAcronyms.length === 0,
                            label: "Seluruh singkatan memiliki kepanjangan",
                          },
                        ].map((row) => (
                          <div key={row.label} className="flex items-center gap-2.5">
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                                row.ok
                                  ? "bg-emerald-400/20 text-emerald-300"
                                  : "bg-white/10 text-[#D8D3C6]/60"
                              }`}
                            >
                              {row.ok ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <AlertTriangle className="w-3 h-3" />
                              )}
                            </span>
                            <span className="text-[#EAE5DA]">{row.label}</span>
                          </div>
                        ))}
                      </div>

                      {unexplainedAcronyms.length > 0 && (
                        <div className="mt-3 p-2.5 rounded-2xl bg-amber-400/15 border border-amber-300/25 text-[11.5px] text-amber-100">
                          Singkatan belum dijelaskan:{" "}
                          <span className="font-mono font-semibold">
                            {unexplainedAcronyms.join(", ")}
                          </span>
                        </div>
                      )}
                    </div>

                    {syncedJobdesk && (
                      <button
                        type="button"
                        onClick={() =>
                          editorRef.current?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          })
                        }
                        className="btn-secondary w-full h-9 rounded-full text-[12px] font-medium"
                      >
                        Buka & Edit Lembar A4 ↓
                      </button>
                    )}
                  </section>

                  {/* SIGNATURE WARM IVORY SOLID CARD: Siap Export */}
                  <section className="ivory-card rounded-[26px] p-5 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-[18px] font-bold tracking-tight text-[#1C1B18]">
                          Siap Export
                        </h2>
                        <p className="text-[12px] text-stone-600 mt-0.5">
                          {syncedJobdesk
                            ? `${scorePercent}% standar format terpenuhi (${settings.exportFont} 12 pt)`
                            : "Susun dokumen atau muat contoh untuk mengaktifkan ekspor."}
                        </p>
                      </div>
                      <div className="w-9 h-9 rounded-full border border-stone-300 flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4 text-[#1C1B18]" />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleExportDocx()}
                        disabled={!syncedJobdesk || isExporting}
                        className="btn-primary flex-1 h-10 px-4 rounded-full text-[12.5px] font-semibold inline-flex items-center justify-center gap-2"
                      >
                        {isExporting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                        <span>Download .DOCX</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => syncedJobdesk && window.print()}
                        disabled={!syncedJobdesk}
                        className="h-10 px-4 rounded-full text-[12.5px] font-semibold border border-stone-300 text-[#1C1B18] hover:bg-stone-200/70 transition-colors disabled:opacity-40"
                      >
                        Print PDF
                      </button>
                    </div>
                  </section>
                </div>
              </div>

              {/* FULL INLINE A4 DOCUMENT EDITOR BELOW */}
              <div ref={editorRef} className="pt-2">
                <div className="rounded-[26px] bg-black/20 border border-white/10 p-3 sm:p-5">
                  <DocumentPreview
                    data={jobdesk}
                    metadata={metadata}
                    approval={approval}
                    font={settings.exportFont}
                    onChange={setJobdesk}
                    onMetadataChange={setMetadata}
                    onApprovalChange={(next) => {
                      setApproval(next);
                      const res = saveApprovalConfig(next);
                      if (!res.ok && res.error) notify("error", res.error);
                    }}
                    onLoadSample={handleLoadSample}
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="pt-1">
              {activeNav === "history" && (
                <HistoryView
                  items={history}
                  onOpen={(item) => {
                    setActiveHistoryId(item.id);
                    setMetadata(item.metadata);
                    setNotes(item.notes);
                    setJobdesk(item.data);
                    setActiveNav("dashboard");
                    notify("info", `Dokumen "${item.metadata.namaPosisi}" dibuka.`);
                  }}
                  onDuplicate={(item) => {
                    setActiveHistoryId(null);
                    setMetadata({
                      ...item.metadata,
                      namaPosisi: `${item.metadata.namaPosisi} (Salinan)`,
                    });
                    setNotes(item.notes);
                    setJobdesk(structuredClone(item.data));
                    setActiveNav("dashboard");
                    notify("info", "Salinan dibuka sebagai draft baru.");
                  }}
                  onDownload={(item) => void handleExportDocx(item.data, item.metadata)}
                  onDelete={(id) => {
                    const next = history.filter((h) => h.id !== id);
                    setHistory(next);
                    if (activeHistoryId === id) setActiveHistoryId(null);
                    saveHistory(next);
                    notify("info", "Dokumen dihapus dari riwayat.");
                  }}
                  onClearAll={() => {
                    setHistory([]);
                    setActiveHistoryId(null);
                    saveHistory([]);
                    notify("info", "Semua riwayat telah dihapus.");
                  }}
                />
              )}

              {activeNav === "templates" && (
                <TemplatesView
                  templates={templates}
                  onSaveTemplates={(items) => {
                    setTemplates(items);
                    const res = saveTemplates(items);
                    if (!res.ok && res.error) notify("error", res.error);
                  }}
                  onApplyTemplate={handleApplyTemplate}
                  onNotify={notify}
                />
              )}

              {activeNav === "approval" && (
                <ApprovalView
                  approval={approval}
                  font={settings.exportFont}
                  onChange={(next) => {
                    setApproval(next);
                    const res = saveApprovalConfig(next);
                    if (!res.ok && res.error) notify("error", res.error);
                  }}
                  onReset={() => {
                    setApproval(DEFAULT_APPROVAL_CONFIG);
                    saveApprovalConfig(DEFAULT_APPROVAL_CONFIG);
                    notify("info", "Penanda tangan dikembalikan ke default.");
                  }}
                />
              )}

              {activeNav === "settings" && (
                <SettingsView
                  settings={settings}
                  onChange={(next) => {
                    setSettings(next);
                    const res = saveSettings(next);
                    if (!res.ok && res.error) notify("error", res.error);
                  }}
                  onExportBackup={handleExportBackup}
                  onImportBackup={handleImportBackup}
                  onNotify={notify}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Formal A4 White Print View */}
      <PrintDocument
        data={syncedJobdesk}
        metadata={metadata}
        approval={approval}
        font={settings.exportFont}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((item) => item.id !== id))
        }
      />
    </>
  );
}

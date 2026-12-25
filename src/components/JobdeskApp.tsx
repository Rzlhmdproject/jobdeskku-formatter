"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Menu, Sparkles, Save, Briefcase, ChevronRight } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { MetadataBar } from "@/components/MetadataBar";
import { DocumentPreview } from "@/components/DocumentPreview";
import { UtilityPanel } from "@/components/UtilityPanel";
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
} from "@/lib/constants";
import {
  loadApprovalConfig,
  loadHistory,
  loadSettings,
  loadTemplates,
  saveApprovalConfig,
  saveHistory,
  saveSettings,
  saveTemplates,
} from "@/lib/storage";
import { exportJobdeskToDocx } from "@/lib/docxExport";
import type {
  AppSettings,
  ApprovalConfig,
  CompanyTemplate,
  HistoryItem,
  JobdeskData,
  JobdeskMetadata,
  JobdeskNotes,
  NavSection,
} from "@/types/jobdesk";

function formatTodayIndonesian(): string {
  return new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function JobdeskApp() {
  const [activeNav, setActiveNav] = useState<NavSection>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [metadata, setMetadata] = useState<JobdeskMetadata>(EMPTY_METADATA);
  const [notes, setNotes] = useState<JobdeskNotes>(EMPTY_NOTES);
  const [rawText, setRawText] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [jobdesk, setJobdesk] = useState<JobdeskData | null>(null);

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [templates, setTemplates] = useState<CompanyTemplate[]>([]);
  const [approval, setApproval] = useState<ApprovalConfig>(DEFAULT_APPROVAL_CONFIG);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [todayLabel, setTodayLabel] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (type: ToastMessage["type"], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  useEffect(() => {
    setTodayLabel(formatTodayIndonesian());
    setHistory(loadHistory());
    setTemplates(loadTemplates());
    setApproval(loadApprovalConfig());
    const savedSettings = loadSettings();
    setSettings(savedSettings);
  }, []);

  const handleSaveHistory = (
    nextData: JobdeskData,
    meta: JobdeskMetadata,
    noteValues: JobdeskNotes
  ) => {
    const now = new Date().toISOString();
    const docKey = `${meta.namaPosisi.trim().toLowerCase()}-${meta.nomorDokumen.trim().toLowerCase()}`;
    const existingIdx = history.findIndex(
      (h) =>
        `${h.metadata.namaPosisi.trim().toLowerCase()}-${h.metadata.nomorDokumen.trim().toLowerCase()}` ===
        docKey
    );

    let updated: HistoryItem[];
    if (existingIdx >= 0 && docKey !== "-") {
      updated = [...history];
      updated[existingIdx] = {
        ...updated[existingIdx],
        updatedAt: now,
        metadata: meta,
        notes: noteValues,
        data: nextData,
      };
    } else {
      const newItem: HistoryItem = {
        id: `jd-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
        metadata: meta,
        notes: noteValues,
        data: nextData,
      };
      updated = [newItem, ...history].slice(0, 30);
    }
    setHistory(updated);
    saveHistory(updated);
  };

  const handleLoadSample = () => {
    setMetadata({ ...DUMMY_ECOMMERCE_METADATA });
    setNotes({ ...DUMMY_ECOMMERCE_NOTES });
    setRawText(DUMMY_ECOMMERCE_RAW_TEXT);
    setUploadedFileName("Sample_Job_Analysis_ECommerce_Manager.txt");
    setJobdesk(structuredClone(DUMMY_ECOMMERCE_JOBDESK));
    setActiveNav("dashboard");
    notify(
      "info",
      "Contoh data E-Commerce Manager berhasil dimuat. Anda dapat langsung mengedit, export DOCX, atau uji Generate AI."
    );
  };

  const handleGenerate = async () => {
    if (!metadata.namaPosisi.trim()) {
      notify("error", "Harap isi Nama Posisi terlebih dahulu.");
      return;
    }
    if (!rawText.trim()) {
      notify(
        "error",
        "Unggah file mentah (.docx/.pdf/.txt), tempel teks manual, atau klik \"Isi Contoh\"."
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
      handleSaveHistory(payload.data, metadata, notes);
      notify(
        "success",
        `Jobdesk berhasil disusun (${payload.model || "Gemini API"}) dan disimpan ke Riwayat.`
      );
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menghubungi server Gemini API.";
      notify("error", msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportDocx = async () => {
    if (!jobdesk) return;
    setIsExporting(true);
    try {
      const syncedData: JobdeskData = {
        ...jobdesk,
        identitas: {
          ...jobdesk.identitas,
          badan_usaha: metadata.badanUsaha || jobdesk.identitas.badan_usaha,
          nomor_dokumen: metadata.nomorDokumen || jobdesk.identitas.nomor_dokumen,
        },
      };
      await exportJobdeskToDocx({
        data: syncedData,
        levelJabatan: metadata.levelJabatan,
        approval,
        font: settings.exportFont,
      });
      notify("success", "Dokumen .docx resmi berformat A4 berhasil diunduh.");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Gagal mengekspor dokumen .docx.";
      notify("error", msg);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintPdf = () => {
    if (!jobdesk) return;
    window.print();
  };

  const handleManualSaveHistory = () => {
    if (!jobdesk) return;
    handleSaveHistory(jobdesk, metadata, notes);
    notify("success", "Perubahan dokumen berhasil disimpan ke Riwayat lokal.");
  };

  const handleApplyTemplate = (tpl: CompanyTemplate) => {
    setMetadata((prev) => ({
      ...prev,
      badanUsaha: tpl.namaBadanUsaha,
      nomorDokumen: `${tpl.prefixNomor}001`,
    }));
    setNotes((prev) => ({
      ...prev,
      divisi: tpl.defaultDivisi,
      atasanLangsung: tpl.defaultAtasan,
    }));
    setActiveNav("dashboard");
    notify("success", `Template "${tpl.namaBadanUsaha}" diterapkan ke editor.`);
  };

  const handleApprovalChange = (next: ApprovalConfig) => {
    setApproval(next);
    saveApprovalConfig(next);
  };

  const handleSettingsChange = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleTemplatesChange = (items: CompanyTemplate[]) => {
    setTemplates(items);
    saveTemplates(items);
  };

  const syncedJobdeskForPrint: JobdeskData | null = jobdesk
    ? {
        ...jobdesk,
        identitas: {
          ...jobdesk.identitas,
          badan_usaha: metadata.badanUsaha || jobdesk.identitas.badan_usaha,
          nomor_dokumen: metadata.nomorDokumen || jobdesk.identitas.nomor_dokumen,
        },
      }
    : null;

  return (
    <>
      <div className="no-print min-h-screen flex flex-col lg:flex-row">
        {/* Left Sidebar */}
        <Sidebar
          active={activeNav}
          onSelect={setActiveNav}
          historyCount={history.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between px-4 pt-3 pb-1">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="glass-card h-10 px-3 rounded-xl flex items-center gap-2 text-sm text-white"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
          <div className="text-[14px] font-bold text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#4F8CFF]" />
            <span>Jobdeskku</span>
          </div>
        </div>

        {/* Center Main Workspace */}
        <main className="flex-1 min-w-0 p-3 lg:py-4 lg:px-4">
          {activeNav === "dashboard" && (
            <div className="space-y-4">
              {/* Breadcrumb */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-1.5 text-[12px] text-[#94A3B8]">
                  <span className="hover:text-white transition-colors">Home</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-blue-300 font-medium">Buat Jobdesk</span>
                  {todayLabel && (
                    <>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                      <span>{todayLabel}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleLoadSample}
                    className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12px] font-medium bg-white/[0.06] hover:bg-blue-500/20 text-blue-200 border border-blue-400/25 transition-colors"
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    Isi Contoh
                  </button>
                  {jobdesk && (
                    <button
                      type="button"
                      onClick={handleManualSaveHistory}
                      className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12px] font-medium bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 border border-white/15 transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Simpan Riwayat
                    </button>
                  )}
                </div>
              </div>

              {/* Hero Title */}
              <div className="px-1">
                <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-tight text-white leading-tight">
                  Susun Jobdesk{" "}
                  <span className="bg-gradient-to-r from-[#4F8CFF] to-[#93C5FD] bg-clip-text text-transparent">
                    Lebih Cepat!
                  </span>
                </h1>
                <p className="text-[13.5px] sm:text-[14.5px] text-[#94A3B8] mt-1.5 max-w-2xl">
                  Ubah catatan mentah Job Analysis menjadi Deskripsi Jabatan resmi standar perusahaan lengkap dengan inline editing, export DOCX vertical merge, dan Print PDF A4.
                </p>
              </div>

              {/* Pill Metadata Bar */}
              <MetadataBar
                metadata={metadata}
                onChange={setMetadata}
                onGenerate={() => void handleGenerate()}
                isGenerating={isGenerating}
              />

              {/* Stacked Inline-Edit Cards */}
              <DocumentPreview
                data={jobdesk}
                levelJabatan={metadata.levelJabatan}
                onChange={setJobdesk}
                onLoadSample={handleLoadSample}
              />
            </div>
          )}

          {activeNav === "history" && (
            <HistoryView
              items={history}
              onOpen={(item) => {
                setMetadata(item.metadata);
                setNotes(item.notes);
                setJobdesk(item.data);
                setActiveNav("dashboard");
                notify("info", `Dokumen "${item.metadata.namaPosisi}" dibuka.`);
              }}
              onDelete={(id) => {
                const next = history.filter((h) => h.id !== id);
                setHistory(next);
                saveHistory(next);
                notify("info", "Dokumen dihapus dari riwayat.");
              }}
              onClearAll={() => {
                setHistory([]);
                saveHistory([]);
                notify("info", "Semua riwayat dokumen telah dihapus.");
              }}
            />
          )}

          {activeNav === "templates" && (
            <TemplatesView
              templates={templates}
              onSaveTemplates={handleTemplatesChange}
              onApplyTemplate={handleApplyTemplate}
            />
          )}

          {activeNav === "approval" && (
            <ApprovalView
              approval={approval}
              onChange={handleApprovalChange}
              onReset={() => {
                handleApprovalChange(DEFAULT_APPROVAL_CONFIG);
                notify("info", "Penanda tangan dikembalikan ke default.");
              }}
            />
          )}

          {activeNav === "settings" && (
            <SettingsView settings={settings} onChange={handleSettingsChange} />
          )}
        </main>

        {/* Right Utility Panel (visible on Dashboard) */}
        {activeNav === "dashboard" && (
          <div className="p-3 lg:py-4 lg:pr-4 lg:pl-0">
            <UtilityPanel
              notes={notes}
              onNotesChange={setNotes}
              rawText={rawText}
              onRawTextChange={setRawText}
              uploadedFileName={uploadedFileName}
              onUploadedFileNameChange={setUploadedFileName}
              jobdesk={jobdesk}
              levelJabatan={metadata.levelJabatan}
              onExportDocx={() => void handleExportDocx()}
              onPrintPdf={handlePrintPdf}
              isExporting={isExporting}
              onNotify={notify}
            />
          </div>
        )}
      </div>

      {/* Formal A4 White Print View (only visible when printing) */}
      <PrintDocument
        data={syncedJobdeskForPrint}
        levelJabatan={metadata.levelJabatan}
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

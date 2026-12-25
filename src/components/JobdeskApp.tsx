"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Menu, Download, Printer, Save, Loader2 } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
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
    setHistory(loadHistory());
    setTemplates(loadTemplates());
    setApproval(loadApprovalConfig());
    setSettings(loadSettings());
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
      "Contoh E-Commerce Manager dimuat. Anda bisa langsung mengedit atau mengunduh DOCX."
    );
  };

  const handleGenerate = async () => {
    if (!metadata.namaPosisi.trim()) {
      notify("error", "Harap isi Nama Posisi pada panel kanan terlebih dahulu.");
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
      handleSaveHistory(payload.data, metadata, notes);
      notify(
        "success",
        `Dokumen berhasil disusun (${payload.model || "Gemini API"}) dan disimpan ke Riwayat.`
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

  const syncedJobdesk: JobdeskData | null = jobdesk
    ? {
        ...jobdesk,
        identitas: {
          ...jobdesk.identitas,
          badan_usaha: metadata.badanUsaha || jobdesk.identitas.badan_usaha,
          nomor_dokumen: metadata.nomorDokumen || jobdesk.identitas.nomor_dokumen,
        },
      }
    : null;

  const handleExportDocx = async () => {
    if (!syncedJobdesk) return;
    setIsExporting(true);
    try {
      await exportJobdeskToDocx({
        data: syncedJobdesk,
        metadata,
        approval,
        font: settings.exportFont,
      });
      notify("success", "File .docx sesuai template perusahaan berhasil diunduh.");
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "Gagal mengekspor .docx.";
      notify("error", msg);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrintPdf = () => {
    if (!syncedJobdesk) return;
    window.print();
  };

  const handleManualSaveHistory = () => {
    if (!jobdesk) return;
    handleSaveHistory(jobdesk, metadata, notes);
    notify("success", "Perubahan disimpan ke Riwayat lokal.");
  };

  const handleApplyTemplate = (tpl: CompanyTemplate) => {
    setMetadata((prev) => ({
      ...prev,
      badanUsaha: tpl.namaBadanUsaha,
      nomorDokumen: `${tpl.prefixNomor}2026`,
    }));
    setNotes((prev) => ({
      ...prev,
      divisi: tpl.defaultDivisi,
      atasanLangsung: tpl.defaultAtasan,
    }));
    setActiveNav("dashboard");
    notify("success", `Template "${tpl.namaBadanUsaha}" diterapkan.`);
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

  return (
    <>
      <div className="no-print min-h-screen flex flex-col lg:flex-row bg-[#F4F5F7]">
        {/* Left Navigation Rail */}
        <Sidebar
          active={activeNav}
          onSelect={setActiveNav}
          historyCount={history.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Center Area + Top Action Bar */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Enterprise Toolbar */}
          <header className="h-14 bg-white border-b border-[#E4E6EB] px-4 flex items-center justify-between gap-3 sticky top-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
                aria-label="Buka menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold text-slate-900 truncate">
                  {activeNav === "dashboard"
                    ? metadata.namaPosisi || "Dokumen Deskripsi Jabatan Baru"
                    : activeNav === "history"
                      ? "Riwayat Dokumen"
                      : activeNav === "templates"
                        ? "Template Perusahaan"
                        : activeNav === "approval"
                          ? "Pengesahan"
                          : "Pengaturan"}
                </div>
                {activeNav === "dashboard" && (
                  <div className="text-[11px] text-slate-500 truncate">
                    {metadata.badanUsaha || "Belum ada badan usaha"} •{" "}
                    {metadata.nomorDokumen || "000/JD-..."}
                  </div>
                )}
              </div>
            </div>

            {activeNav === "dashboard" && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="btn-secondary h-8 px-3 rounded-md text-[12px] font-medium hidden sm:inline-flex items-center"
                >
                  Isi Contoh
                </button>
                {jobdesk && (
                  <button
                    type="button"
                    onClick={handleManualSaveHistory}
                    className="btn-secondary h-8 px-2.5 rounded-md text-[12px] font-medium inline-flex items-center gap-1.5"
                    title="Simpan ke Riwayat"
                  >
                    <Save className="w-3.5 h-3.5 text-slate-500" />
                    <span className="hidden md:inline">Simpan</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  disabled={!jobdesk}
                  className="btn-secondary h-8 px-3 rounded-md text-[12px] font-medium inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Print PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleExportDocx()}
                  disabled={!jobdesk || isExporting}
                  className="btn-primary h-8 px-3.5 rounded-md text-[12px] font-medium inline-flex items-center gap-1.5"
                >
                  {isExporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>Download .DOCX</span>
                </button>
              </div>
            )}
          </header>

          {/* Main Scrollable Workspace */}
          <div className="flex-1 flex flex-col xl:flex-row min-w-0">
            <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto">
              {activeNav === "dashboard" && (
                <DocumentPreview
                  data={jobdesk}
                  metadata={metadata}
                  approval={approval}
                  font={settings.exportFont}
                  onChange={setJobdesk}
                  onLoadSample={handleLoadSample}
                />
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
                    notify("info", "Semua riwayat telah dihapus.");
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

            {activeNav === "dashboard" && (
              <UtilityPanel
                metadata={metadata}
                onMetadataChange={setMetadata}
                notes={notes}
                onNotesChange={setNotes}
                rawText={rawText}
                onRawTextChange={setRawText}
                uploadedFileName={uploadedFileName}
                onUploadedFileNameChange={setUploadedFileName}
                jobdesk={jobdesk}
                onGenerate={() => void handleGenerate()}
                isGenerating={isGenerating}
                onNotify={notify}
              />
            )}
          </div>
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

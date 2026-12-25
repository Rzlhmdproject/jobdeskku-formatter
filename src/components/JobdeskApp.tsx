"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  Menu,
  Download,
  Printer,
  Save,
  Loader2,
  PanelRightOpen,
  FilePlus2,
} from "lucide-react";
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
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [hydrated, setHydrated] = useState(false);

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

  // Auto-save draft safely (debounced)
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

    let id = targetId || `jd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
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
      const newItem: HistoryItem = {
        id,
        createdAt: now,
        updatedAt: now,
        metadata: meta,
        notes: noteValues,
        data: nextData,
      };
      updated = [newItem, ...history].slice(0, 40);
    }

    setHistory(updated);
    setActiveHistoryId(id);
    const res = saveHistory(updated);
    if (!res.ok && res.error) {
      notify("error", res.error);
    }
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
    notify("info", "Lembar dokumen baru siap digunakan.");
  };

  const handleLoadSample = () => {
    setActiveHistoryId(null);
    setMetadata({ ...DUMMY_ECOMMERCE_METADATA });
    setNotes({ ...DUMMY_ECOMMERCE_NOTES });
    setRawText(DUMMY_ECOMMERCE_RAW_TEXT);
    setUploadedFileName("Sample_Job_Analysis_ECommerce_Manager.txt");
    setJobdesk(structuredClone(DUMMY_ECOMMERCE_JOBDESK));
    setActiveNav("dashboard");
    notify(
      "info",
      "Contoh E-Commerce Manager dimuat (Arial Narrow 12 pt dengan istilah Inggris miring)."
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
      handleSaveHistory(payload.data, metadata, notes, !activeHistoryId);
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
    if (!syncedJobdesk) return;
    handleSaveHistory(syncedJobdesk, metadata, notes);
    notify("success", "Perubahan disimpan ke Riwayat lokal.");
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

  return (
    <>
      <div className="no-print min-h-screen flex flex-col lg:flex-row bg-[#F4F5F7]">
        <Sidebar
          active={activeNav}
          onSelect={setActiveNav}
          historyCount={history.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Toolbar */}
          <header className="h-14 bg-white border-b border-[#E4E6EB] px-4 flex items-center justify-between gap-2 sticky top-0 z-20">
            <div className="flex items-center gap-2.5 min-w-0">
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
                    {metadata.nomorDokumen || "000/JD-..."} • Auto-save aktif
                  </div>
                )}
              </div>
            </div>

            {activeNav === "dashboard" && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleNewBlankDoc}
                  className="btn-secondary h-8 px-2.5 rounded-md text-[12px] font-medium hidden md:inline-flex items-center gap-1"
                  title="Buat dokumen baru"
                >
                  <FilePlus2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Baru</span>
                </button>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="btn-secondary h-8 px-2.5 rounded-md text-[12px] font-medium hidden sm:inline-flex items-center"
                >
                  Isi Contoh
                </button>
                {jobdesk && (
                  <button
                    type="button"
                    onClick={handleManualSaveHistory}
                    className="btn-secondary h-8 px-2.5 rounded-md text-[12px] font-medium inline-flex items-center gap-1"
                    title="Simpan ke Riwayat"
                  >
                    <Save className="w-3.5 h-3.5 text-slate-500" />
                    <span className="hidden lg:inline">Simpan</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePrintPdf}
                  disabled={!jobdesk}
                  className="btn-secondary h-8 px-2.5 rounded-md text-[12px] font-medium inline-flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleExportDocx()}
                  disabled={!jobdesk || isExporting}
                  className="btn-primary h-8 px-3 rounded-md text-[12px] font-medium inline-flex items-center gap-1.5"
                >
                  {isExporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>.DOCX</span>
                </button>
                {!rightPanelOpen && (
                  <button
                    type="button"
                    onClick={() => setRightPanelOpen(true)}
                    className="btn-secondary h-8 px-2 rounded-md hidden xl:inline-flex items-center"
                    title="Tampilkan panel kanan"
                  >
                    <PanelRightOpen className="w-4 h-4 text-slate-600" />
                  </button>
                )}
              </div>
            )}
          </header>

          {/* Main Area */}
          <div className="flex-1 flex flex-col xl:flex-row min-w-0">
            <main className="flex-1 min-w-0 p-4 sm:p-5 overflow-y-auto">
              {activeNav === "dashboard" && (
                <DocumentPreview
                  data={jobdesk}
                  metadata={metadata}
                  approval={approval}
                  font={settings.exportFont}
                  onChange={setJobdesk}
                  onMetadataChange={setMetadata}
                  onLoadSample={handleLoadSample}
                />
              )}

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
                    const copyMeta = {
                      ...item.metadata,
                      namaPosisi: `${item.metadata.namaPosisi} (Salinan)`,
                    };
                    setMetadata(copyMeta);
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
            </main>

            {activeNav === "dashboard" && rightPanelOpen && (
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
                enforceStandards={settings.enforceStandardClosingPoints}
                onGenerate={() => void handleGenerate()}
                isGenerating={isGenerating}
                onClose={() => setRightPanelOpen(false)}
                onNotify={notify}
              />
            )}
          </div>
        </div>
      </div>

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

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
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { StudioDock } from "@/components/StudioDock";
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

const TOP_NAV: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Studio", icon: FileText },
  { id: "history", label: "Riwayat", icon: History },
  { id: "templates", label: "Template", icon: Building2 },
  { id: "approval", label: "Pengesahan", icon: PenTool },
  { id: "settings", label: "Pengaturan", icon: Settings },
];

export function JobdeskApp() {
  const [activeNav, setActiveNav] = useState<NavSection>("dashboard");
  const [hydrated, setHydrated] = useState(false);
  const [zoom, setZoom] = useState<number>(100);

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
      "Contoh E-Commerce Manager dimuat (Arial Narrow 12 pt, istilah Inggris miring)."
    );
  };

  const handleGenerate = async () => {
    if (!metadata.namaPosisi.trim()) {
      notify("error", "Harap isi Nama Posisi di tab Identitas terlebih dahulu.");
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
    } catch (error) {
      notify(
        "error",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menghubungi server Gemini API."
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

  return (
    <>
      <div className="no-print min-h-screen flex flex-col">
        {/* Top Floating Command Bar — Horizontal Navigation */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E5EA] px-4 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#111827] text-white flex items-center justify-center font-bold text-[14px] tracking-tight">
              J
            </div>
            <div className="hidden sm:block leading-none">
              <div className="text-[14.5px] font-bold tracking-tight text-[#111827]">
                Jobdeskku
              </div>
              <div className="text-[10.5px] text-slate-500 mt-0.5">
                OD Studio
              </div>
            </div>
          </div>

          {/* Center Pill Navigation */}
          <nav className="flex items-center gap-1 p-1 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] overflow-x-auto max-w-[60vw]">
            {TOP_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`h-8 px-3 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-[#111827] text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden md:inline">{item.label}</span>
                  {item.id === "history" && history.length > 0 && (
                    <span
                      className={`text-[10px] px-1.5 rounded-full tabular-nums ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-white text-slate-600"
                      }`}
                    >
                      {history.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Global Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            {jobdesk && activeNav === "dashboard" && (
              <button
                type="button"
                onClick={() => {
                  handleSaveHistory(syncedJobdesk || jobdesk, metadata, notes);
                  notify("success", "Perubahan disimpan ke Riwayat.");
                }}
                className="btn-secondary h-9 px-2.5 rounded-lg text-[12px] font-semibold hidden sm:inline-flex items-center gap-1.5"
                title="Simpan ke Riwayat"
              >
                <Save className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden xl:inline">Simpan</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => syncedJobdesk && window.print()}
              disabled={!syncedJobdesk}
              className="btn-secondary h-9 px-3 rounded-lg text-[12px] font-semibold hidden sm:inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden lg:inline">Print PDF</span>
            </button>
            <button
              type="button"
              onClick={() => void handleExportDocx()}
              disabled={!syncedJobdesk || isExporting}
              className="btn-primary h-9 px-3.5 rounded-lg text-[12.5px] font-semibold inline-flex items-center gap-1.5"
            >
              {isExporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>Export .DOCX</span>
            </button>
          </div>
        </header>

        {/* Main Stage */}
        {activeNav === "dashboard" ? (
          <div className="flex-1 flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]">
            {/* Left Stepped Studio Dock */}
            <StudioDock
              metadata={metadata}
              onMetadataChange={setMetadata}
              notes={notes}
              onNotesChange={setNotes}
              rawText={rawText}
              onRawTextChange={setRawText}
              uploadedFileName={uploadedFileName}
              onUploadedFileNameChange={setUploadedFileName}
              jobdesk={jobdesk}
              templates={templates}
              onApplyTemplate={handleApplyTemplate}
              enforceStandards={settings.enforceStandardClosingPoints}
              onGenerate={() => void handleGenerate()}
              onLoadSample={handleLoadSample}
              isGenerating={isGenerating}
              onNotify={notify}
            />

            {/* Right Dot-Grid Drafting Desk */}
            <main className="flex-1 min-w-0 studio-desk p-4 sm:p-6 overflow-y-auto">
              {/* Floating Canvas Bar */}
              <div className="max-w-[840px] mx-auto mb-3 flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E2E5EA] rounded-xl px-3 py-2 shadow-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-[12px] font-semibold text-slate-800 truncate">
                    {metadata.namaPosisi || "Draft Baru"}
                  </span>
                  <span className="hidden sm:inline text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {settings.exportFont} · 12 pt
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleNewBlankDoc}
                    className="btn-secondary h-7 px-2.5 rounded-md text-[11.5px] font-medium inline-flex items-center gap-1"
                  >
                    <FilePlus2 className="w-3 h-3" />
                    Baru
                  </button>
                  <div className="hidden sm:flex items-center gap-0.5 pl-1.5 border-l border-slate-200">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(85, z - 10))}
                      className="p-1 rounded text-slate-500 hover:bg-slate-100"
                      title="Perkecil"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-semibold tabular-nums text-slate-600 w-9 text-center">
                      {zoom}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(115, z + 10))}
                      className="p-1 rounded text-slate-500 hover:bg-slate-100"
                      title="Perbesar"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div
                style={{
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: "top center",
                }}
              >
                <DocumentPreview
                  data={jobdesk}
                  metadata={metadata}
                  approval={approval}
                  font={settings.exportFont}
                  onChange={setJobdesk}
                  onMetadataChange={setMetadata}
                  onLoadSample={handleLoadSample}
                />
              </div>
            </main>
          </div>
        ) : (
          <main className="flex-1 studio-desk p-5 sm:p-8 overflow-y-auto">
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
          </main>
        )}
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

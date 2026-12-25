"use client";

import React from "react";
import { Download, Upload } from "lucide-react";
import type { AppSettings, ExportFont } from "@/types/jobdesk";
import { DEFAULT_GEMINI_MODEL } from "@/lib/constants";
import type { BackupPayload } from "@/lib/storage";

interface SettingsViewProps {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (payload: BackupPayload) => void;
  onNotify: (type: "success" | "error" | "info", text: string) => void;
}

export function SettingsView({
  settings,
  onChange,
  onExportBackup,
  onImportBackup,
  onNotify,
}: SettingsViewProps) {
  const importRef = useRefSafe();

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.history)) {
        throw new Error("Format file backup JSON tidak sesuai.");
      }
      onImportBackup(parsed);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Gagal membaca file backup."
      );
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-slate-900">
          Pengaturan
        </h1>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Konfigurasi font ekspor dokumen, standar perusahaan, backup data lokal, dan koneksi Gemini API.
        </p>
      </div>

      <section className="ui-card rounded-xl p-5 space-y-3">
        <h2 className="text-[14px] font-semibold text-slate-900">
          Validasi Standar Perusahaan
        </h2>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.enforceStandardClosingPoints}
            onChange={(e) =>
              onChange({
                ...settings,
                enforceStandardClosingPoints: e.target.checked,
              })
            }
            className="mt-1 accent-[#2563EB] w-4 h-4"
          />
          <div>
            <div className="text-[13px] font-medium text-slate-900">
              Wajibkan poin baku penutup, LPJ mingguan, dan Ms. Office
            </div>
            <p className="text-[12px] text-slate-500 mt-0.5 leading-relaxed">
              Otomatis menjaga 3 poin baku Tugas Utama, poin Laporan Pertanggung Jawaban (LPJ) mingguan, standar &ldquo;Sehat jasmani dan rohani&rdquo;, serta <em>Hard Skill Ms. Office</em>.
            </p>
          </div>
        </label>
      </section>

      <section className="ui-card rounded-xl p-5 space-y-3">
        <h2 className="text-[14px] font-semibold text-slate-900">
          Tipografi & Default Dokumen Baru
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Font Dokumen (.docx & Print PDF)
            </label>
            <select
              value={settings.exportFont}
              onChange={(e) =>
                onChange({
                  ...settings,
                  exportFont: e.target.value as ExportFont,
                })
              }
              className="ui-input w-full h-9 rounded-lg px-3 text-[13px]"
            >
              <option value="Arial Narrow">Arial Narrow 12 pt (Template Asli)</option>
              <option value="Arial">Arial 12 pt</option>
              <option value="Calibri">Calibri 12 pt</option>
              <option value="Times New Roman">Times New Roman 12 pt</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Badan Usaha Default
            </label>
            <input
              type="text"
              value={settings.defaultBadanUsaha}
              onChange={(e) =>
                onChange({ ...settings, defaultBadanUsaha: e.target.value })
              }
              className="ui-input w-full h-9 rounded-lg px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Revisi Default
            </label>
            <input
              type="text"
              value={settings.defaultRevisi}
              onChange={(e) =>
                onChange({ ...settings, defaultRevisi: e.target.value })
              }
              className="ui-input w-full h-9 rounded-lg px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Berlaku Tanggal Default
            </label>
            <input
              type="text"
              value={settings.defaultBerlakuTanggal}
              onChange={(e) =>
                onChange({ ...settings, defaultBerlakuTanggal: e.target.value })
              }
              className="ui-input w-full h-9 rounded-lg px-3 text-[13px]"
            />
          </div>
        </div>
      </section>

      <section className="ui-card rounded-xl p-5 space-y-3">
        <h2 className="text-[14px] font-semibold text-slate-900">
          Backup & Restore Data Lokal
        </h2>
        <p className="text-[12.5px] text-slate-600 leading-relaxed">
          Seluruh riwayat, template perusahaan (termasuk logo), pengesahan, dan pengaturan tersimpan di browser ini. Unduh cadangan JSON secara berkala agar aman saat ganti perangkat.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onExportBackup}
            className="btn-secondary h-9 px-3.5 rounded-lg text-[12.5px] font-medium inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Export Backup (.json)
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleImportFile(file);
            }}
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="btn-secondary h-9 px-3.5 rounded-lg text-[12.5px] font-medium inline-flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            Import Backup (.json)
          </button>
        </div>
      </section>

      <section className="ui-card rounded-xl p-5 space-y-2">
        <h2 className="text-[14px] font-semibold text-slate-900">
          Konfigurasi Gemini API (Server-Side)
        </h2>
        <ul className="text-[12.5px] text-slate-600 space-y-1 pl-4 list-disc">
          <li>
            <code className="text-slate-900 font-medium">GEMINI_API_KEY</code> — API key dari Google AI Studio.
          </li>
          <li>
            <code className="text-slate-900 font-medium">GEMINI_MODEL</code> — Opsional (default:{" "}
            <code className="text-slate-900">{DEFAULT_GEMINI_MODEL}</code>).
          </li>
        </ul>
      </section>
    </div>
  );
}

function useRefSafe() {
  return React.useRef<HTMLInputElement | null>(null);
}

"use client";

import React from "react";
import type { AppSettings } from "@/types/jobdesk";
import { DEFAULT_GEMINI_MODEL } from "@/lib/constants";

interface SettingsViewProps {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
}

export function SettingsView({ settings, onChange }: SettingsViewProps) {
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-slate-900">
          Pengaturan
        </h1>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Konfigurasi standar penulisan OD, jenis huruf ekspor dokumen, dan koneksi Gemini API.
        </p>
      </div>

      <section className="ui-card rounded-lg p-5 space-y-3">
        <h2 className="text-[13.5px] font-semibold text-slate-900">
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
            className="mt-1 accent-[#1D4ED8] w-4 h-4"
          />
          <div>
            <div className="text-[13px] font-medium text-slate-900">
              Wajibkan poin baku penutup, LPJ mingguan, dan Ms. Office
            </div>
            <p className="text-[12px] text-slate-500 mt-0.5 leading-relaxed">
              Otomatis menjaga 3 poin baku Tugas Utama, poin Laporan Pertanggung Jawaban (LPJ) mingguan, standar &ldquo;Sehat jasmani dan rohani&rdquo;, serta Hard Skill Ms. Office.
            </p>
          </div>
        </label>
      </section>

      <section className="ui-card rounded-lg p-5 space-y-3">
        <h2 className="text-[13.5px] font-semibold text-slate-900">
          Tipografi Ekspor Dokumen A4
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
                  exportFont: e.target.value as AppSettings["exportFont"],
                })
              }
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            >
              <option value="Arial">Arial (Sesuai Template)</option>
              <option value="Calibri">Calibri</option>
              <option value="Times New Roman">Times New Roman</option>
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
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
        </div>
      </section>

      <section className="ui-card rounded-lg p-5 space-y-2">
        <h2 className="text-[13.5px] font-semibold text-slate-900">
          Konfigurasi Gemini API (Server-Side)
        </h2>
        <p className="text-[12.5px] text-slate-600 leading-relaxed">
          Atur variabel berikut di <code className="px-1 py-0.5 rounded bg-slate-100 text-slate-800 text-[12px]">.env.local</code> atau <strong>Vercel → Settings → Environment Variables</strong>:
        </p>
        <ul className="text-[12.5px] text-slate-600 space-y-1 pl-4 list-disc">
          <li>
            <code className="text-slate-900 font-medium">GEMINI_API_KEY</code> — API key dari Google AI Studio.
          </li>
          <li>
            <code className="text-slate-900 font-medium">GEMINI_MODEL</code> — Opsional (default saat ini: <code className="text-slate-900">{DEFAULT_GEMINI_MODEL}</code>).
          </li>
        </ul>
      </section>
    </div>
  );
}

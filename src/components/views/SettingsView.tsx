"use client";

import React from "react";
import { Settings, ShieldCheck, KeyRound, Type } from "lucide-react";
import type { AppSettings } from "@/types/jobdesk";

interface SettingsViewProps {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
}

export function SettingsView({ settings, onChange }: SettingsViewProps) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-white">
          Settings
        </h1>
        <p className="text-[13.5px] text-[#94A3B8] mt-1">
          Preferensi standar formatting OD, font ekspor dokumen, dan informasi koneksi Gemini API.
        </p>
      </div>

      <section className="glass-card rounded-[20px] p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-[#4F8CFF]">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-[14px] font-semibold text-white">
              Standar Baku Organization Development
            </h2>
            <p className="text-[11.5px] text-[#94A3B8]">
              Otomatis memverifikasi poin wajib hasil generate Gemini API
            </p>
          </div>
        </div>

        <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl bg-white/[0.03] border border-white/10">
          <input
            type="checkbox"
            checked={settings.enforceStandardClosingPoints}
            onChange={(e) =>
              onChange({
                ...settings,
                enforceStandardClosingPoints: e.target.checked,
              })
            }
            className="mt-0.5 accent-[#3B82F6] w-4 h-4"
          />
          <div>
            <div className="text-[13px] font-medium text-white">
              Wajibkan poin penutup baku, LPJ mingguan, & Ms. Office
            </div>
            <div className="text-[11.5px] text-[#94A3B8] mt-0.5 leading-relaxed">
              Memastikan 3 poin penutup pada Tugas Utama, poin LPJ pada Laporan, standar &ldquo;Sehat jasmani dan rohani&rdquo;, dan hard skill Ms. Office selalu tercantum rapi.
            </div>
          </div>
        </label>
      </section>

      <section className="glass-card rounded-[20px] p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-[#4F8CFF]">
            <Type className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-[14px] font-semibold text-white">
              Format Ekspor Dokumen Resmi
            </h2>
            <p className="text-[11.5px] text-[#94A3B8]">
              Berlaku untuk unduhan .docx dan Print / Save PDF (A4 latar putih)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Font Dokumen Resmi
            </label>
            <select
              value={settings.exportFont}
              onChange={(e) =>
                onChange({
                  ...settings,
                  exportFont: e.target.value as AppSettings["exportFont"],
                })
              }
              className="glass-input w-full h-10 rounded-xl px-3.5 text-[13px]"
            >
              <option value="Arial" className="bg-[#0E152B] text-white">
                Arial (Direkomendasikan)
              </option>
              <option value="Calibri" className="bg-[#0E152B] text-white">
                Calibri
              </option>
              <option value="Times New Roman" className="bg-[#0E152B] text-white">
                Times New Roman
              </option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Default Badan Usaha
            </label>
            <input
              type="text"
              value={settings.defaultBadanUsaha}
              onChange={(e) =>
                onChange({ ...settings, defaultBadanUsaha: e.target.value })
              }
              className="glass-input w-full h-10 rounded-xl px-3.5 text-[13px]"
            />
          </div>
        </div>
      </section>

      <section className="glass-card rounded-[20px] p-5 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-[#4F8CFF]">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-[14px] font-semibold text-white">
              Konfigurasi Gemini API (Server-Side)
            </h2>
            <p className="text-[11.5px] text-[#94A3B8]">
              API key disimpan aman di server, tidak pernah terekspos ke browser
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-slate-950/50 border border-white/10 p-3.5 text-[12px] text-slate-300 leading-relaxed space-y-1.5">
          <p>
            1. Tambahkan <code className="text-blue-300">GEMINI_API_KEY</code> pada file{" "}
            <code className="text-blue-300">.env.local</code> (lokal) atau pada{" "}
            <strong>Project Settings → Environment Variables</strong> di Vercel.
          </p>
          <p>
            2. Secara opsional, atur <code className="text-blue-300">GEMINI_MODEL</code> (default:{" "}
            <code className="text-blue-300">gemini-2.5-flash</code>).
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11.5px] text-[#94A3B8] pt-1">
          <Settings className="w-3.5 h-3.5" />
          <span>Data riwayat, template, dan pengesahan tersimpan lokal di perangkat ini.</span>
        </div>
      </section>
    </div>
  );
}

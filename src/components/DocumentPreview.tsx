"use client";

import React from "react";
import {
  Briefcase,
  ClipboardList,
  FolderCheck,
  FileBarChart2,
  ShieldCheck,
  Award,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import type { JobdeskData, LevelJabatan } from "@/types/jobdesk";
import {
  STANDARD_HARD_SKILL_MS_OFFICE,
  STANDARD_TUGAS_UTAMA_CLOSING,
  getStandardLpjClosing,
} from "@/lib/constants";

interface DocumentPreviewProps {
  data: JobdeskData | null;
  levelJabatan: LevelJabatan;
  onChange: (next: JobdeskData) => void;
  onLoadSample: () => void;
}

interface EditableListCardProps {
  title: string;
  badge: string;
  icon: React.ReactNode;
  items: string[];
  placeholder: string;
  onItemsChange: (items: string[]) => void;
  onRestoreStandards?: () => void;
  restoreLabel?: string;
}

function EditableListCard({
  title,
  badge,
  icon,
  items,
  placeholder,
  onItemsChange,
  onRestoreStandards,
  restoreLabel,
}: EditableListCardProps) {
  const updateItem = (idx: number, value: string) => {
    const next = [...items];
    next[idx] = value;
    onItemsChange(next);
  };

  const removeItem = (idx: number) => {
    onItemsChange(items.filter((_, i) => i !== idx));
  };

  const addItem = () => {
    onItemsChange([...items, ""]);
  };

  return (
    <section className="glass-card rounded-[20px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-[#4F8CFF]">
            {icon}
          </div>
          <div>
            <h3 className="text-[14.5px] font-semibold text-white leading-tight">
              {title}
            </h3>
            <p className="text-[11px] text-[#94A3B8]">
              Klik langsung pada teks untuk mengedit
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onRestoreStandards && (
            <button
              type="button"
              onClick={onRestoreStandards}
              className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-blue-200 border border-white/10 transition-colors"
              title={restoreLabel}
            >
              <RotateCcw className="w-3 h-3" />
              <span>{restoreLabel || "Poin Baku"}</span>
            </button>
          )}
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-200 border border-blue-400/25">
            {badge}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-[12.5px] text-slate-400 italic py-2">
            Belum ada poin. Klik tombol tambah di bawah untuk menambahkan.
          </p>
        ) : (
          items.map((item, idx) => (
            <div
              key={`${title}-${idx}`}
              className="group flex items-start gap-2.5 rounded-xl bg-slate-950/30 hover:bg-slate-950/45 border border-white/[0.07] focus-within:border-[#4F8CFF]/60 p-2 transition-colors"
            >
              <span className="w-6 h-6 mt-1 rounded-lg bg-white/[0.06] text-[11px] font-semibold text-slate-300 flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <textarea
                rows={item.length > 105 ? 2 : 1}
                value={item}
                onChange={(e) => updateItem(idx, e.target.value)}
                placeholder={placeholder}
                className="flex-1 bg-transparent text-[13px] leading-relaxed text-[#F8FAFC] placeholder:text-slate-500 focus:outline-none resize-y min-h-[28px] py-0.5"
              />
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="opacity-60 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all shrink-0"
                aria-label={`Hapus poin ${idx + 1}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      <button
        type="button"
        onClick={addItem}
        className="mt-3 inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full text-[12px] font-medium bg-white/[0.06] hover:bg-blue-500/20 text-slate-200 hover:text-white border border-white/10 hover:border-blue-400/35 transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        Tambah Poin
      </button>
    </section>
  );
}

export function DocumentPreview({
  data,
  levelJabatan,
  onChange,
  onLoadSample,
}: DocumentPreviewProps) {
  if (!data) {
    return (
      <div className="glass-card rounded-[24px] p-10 text-center flex flex-col items-center justify-center min-h-[360px]">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/25 to-blue-400/10 border border-blue-400/30 flex items-center justify-center mb-4 shadow-glow-sm">
          <Sparkles className="w-6 h-6 text-[#4F8CFF]" />
        </div>
        <h3 className="text-[18px] font-semibold text-white">
          Belum Ada Dokumen yang Disusun
        </h3>
        <p className="text-[13.5px] text-[#94A3B8] max-w-md mt-2 leading-relaxed">
          Lengkapi metadata di atas, unggah file mentah (.docx/.pdf/.txt) atau tempel teks di panel kanan, lalu tekan{" "}
          <span className="text-white font-medium">Generate Dokumen</span>.
        </p>
        <button
          type="button"
          onClick={onLoadSample}
          className="mt-5 inline-flex items-center gap-2 px-5 h-10 rounded-full text-[13px] font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-colors"
        >
          <Briefcase className="w-4 h-4 text-[#4F8CFF]" />
          Isi Contoh (E-Commerce Manager)
        </button>
      </div>
    );
  }

  const updateIdentitas = (
    key: keyof JobdeskData["identitas"],
    value: string
  ) => {
    onChange({
      ...data,
      identitas: { ...data.identitas, [key]: value },
    });
  };

  const updateKualifikasi = <K extends keyof JobdeskData["kualifikasi"]>(
    key: K,
    value: JobdeskData["kualifikasi"][K]
  ) => {
    onChange({
      ...data,
      kualifikasi: { ...data.kualifikasi, [key]: value },
    });
  };

  const restoreTugasStandards = () => {
    const closingSet = new Set(
      STANDARD_TUGAS_UTAMA_CLOSING.map((s) => s.toLowerCase().replace(/\s+/g, " "))
    );
    const cleaned = data.tugas_utama.filter(
      (item) => !closingSet.has(item.toLowerCase().replace(/\s+/g, " "))
    );
    onChange({
      ...data,
      tugas_utama: [...cleaned, ...STANDARD_TUGAS_UTAMA_CLOSING],
    });
  };

  const restoreLaporanStandard = () => {
    const lpjRegex = /laporan pertanggungjawaban\s*\(lpj\)/i;
    const cleaned = data.laporan.filter((item) => !lpjRegex.test(item));
    onChange({
      ...data,
      laporan: [...cleaned, getStandardLpjClosing(data.identitas.atasan_langsung)],
    });
  };

  const ensureMsOfficeSkill = () => {
    const exists = data.kualifikasi.hard_skill.some(
      (s) => s.toLowerCase().includes("ms. office") || s.toLowerCase().includes("microsoft office")
    );
    if (!exists) {
      updateKualifikasi("hard_skill", [
        STANDARD_HARD_SKILL_MS_OFFICE,
        ...data.kualifikasi.hard_skill,
      ]);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Identitas Jabatan & Ringkasan Pekerjaan */}
      <section className="glass-card rounded-[20px] p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-[#4F8CFF]">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[14.5px] font-semibold text-white leading-tight">
              Identitas Jabatan & Ringkasan Pekerjaan
            </h3>
            <p className="text-[11px] text-[#94A3B8]">
              Header tabel dan paragraf ringkasan jabatan
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Nama Jabatan
            </label>
            <input
              type="text"
              value={data.identitas.nama_jabatan}
              onChange={(e) => updateIdentitas("nama_jabatan", e.target.value)}
              className="glass-input w-full h-9 rounded-xl px-3 text-[13px] font-medium"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Divisi
            </label>
            <input
              type="text"
              value={data.identitas.divisi}
              onChange={(e) => updateIdentitas("divisi", e.target.value)}
              className="glass-input w-full h-9 rounded-xl px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Atasan Langsung
            </label>
            <input
              type="text"
              value={data.identitas.atasan_langsung}
              onChange={(e) => updateIdentitas("atasan_langsung", e.target.value)}
              className="glass-input w-full h-9 rounded-xl px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Bawahan Langsung
            </label>
            <input
              type="text"
              value={data.identitas.bawahan_langsung}
              onChange={(e) => updateIdentitas("bawahan_langsung", e.target.value)}
              className="glass-input w-full h-9 rounded-xl px-3 text-[13px]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
            Ringkasan Pekerjaan (1 Paragraf Efektif)
          </label>
          <textarea
            rows={3}
            value={data.ringkasan_pekerjaan}
            onChange={(e) =>
              onChange({ ...data, ringkasan_pekerjaan: e.target.value })
            }
            className="glass-input w-full rounded-xl p-3 text-[13px] leading-relaxed resize-y"
          />
        </div>
      </section>

      {/* 2. Tugas Utama */}
      <EditableListCard
        title="Tugas Utama"
        badge={`${data.tugas_utama.length} poin`}
        icon={<ClipboardList className="w-4 h-4" />}
        items={data.tugas_utama}
        placeholder="Awali dengan kata kerja aktif operasional..."
        onItemsChange={(items) => onChange({ ...data, tugas_utama: items })}
        onRestoreStandards={restoreTugasStandards}
        restoreLabel="Pastikan 3 Poin Baku"
      />

      {/* 3. Administrasi */}
      <EditableListCard
        title="Administrasi"
        badge={`${data.administrasi.length} poin`}
        icon={<FolderCheck className="w-4 h-4" />}
        items={data.administrasi}
        placeholder="Bertanggung jawab dalam..."
        onItemsChange={(items) => onChange({ ...data, administrasi: items })}
      />

      {/* 4. Laporan */}
      <EditableListCard
        title="Laporan"
        badge={`${data.laporan.length} poin`}
        icon={<FileBarChart2 className="w-4 h-4" />}
        items={data.laporan}
        placeholder="Menyusun dan menyerahkan laporan..."
        onItemsChange={(items) => onChange({ ...data, laporan: items })}
        onRestoreStandards={restoreLaporanStandard}
        restoreLabel="Pastikan LPJ Baku"
      />

      {/* 5. Wewenang (only for Leader ke atas) */}
      {levelJabatan === "Leader ke atas" && (
        <EditableListCard
          title="Wewenang"
          badge={`${data.wewenang.length} poin`}
          icon={<ShieldCheck className="w-4 h-4" />}
          items={data.wewenang}
          placeholder="Hak mengambil keputusan atau persetujuan..."
          onItemsChange={(items) => onChange({ ...data, wewenang: items })}
        />
      )}

      {/* 6. Kualifikasi & Kompetensi */}
      <section className="glass-card rounded-[20px] p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-[#4F8CFF]">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[14.5px] font-semibold text-white leading-tight">
              Kualifikasi & Kompetensi
            </h3>
            <p className="text-[11px] text-[#94A3B8]">
              Pendidikan, pengalaman, standar fisik/mental, soft & hard skill
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 mb-4">
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Pendidikan
            </label>
            <input
              type="text"
              value={data.kualifikasi.pendidikan}
              onChange={(e) => updateKualifikasi("pendidikan", e.target.value)}
              className="glass-input w-full h-9 rounded-xl px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Pengalaman
            </label>
            <textarea
              rows={2}
              value={data.kualifikasi.pengalaman}
              onChange={(e) => updateKualifikasi("pengalaman", e.target.value)}
              className="glass-input w-full rounded-xl px-3 py-2 text-[13px] resize-y"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Standar Fisik & Mental
            </label>
            <input
              type="text"
              value={data.kualifikasi.standar_fisik_mental}
              onChange={(e) =>
                updateKualifikasi("standar_fisik_mental", e.target.value)
              }
              className="glass-input w-full h-9 rounded-xl px-3 text-[13px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Soft Skill */}
          <div className="rounded-2xl bg-slate-950/30 border border-white/[0.08] p-3.5">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[12.5px] font-semibold text-white">
                Soft Skill ({data.kualifikasi.soft_skill.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  updateKualifikasi("soft_skill", [
                    ...data.kualifikasi.soft_skill,
                    "",
                  ])
                }
                className="text-[11px] text-[#4F8CFF] hover:text-blue-300 font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Tambah
              </button>
            </div>
            <div className="space-y-1.5">
              {data.kualifikasi.soft_skill.map((skill, idx) => (
                <div key={`soft-${idx}`} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={skill}
                    onChange={(e) => {
                      const next = [...data.kualifikasi.soft_skill];
                      next[idx] = e.target.value;
                      updateKualifikasi("soft_skill", next);
                    }}
                    className="glass-input flex-1 h-8 rounded-lg px-2.5 text-[12px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateKualifikasi(
                        "soft_skill",
                        data.kualifikasi.soft_skill.filter((_, i) => i !== idx)
                      )
                    }
                    className="p-1 text-slate-400 hover:text-rose-400"
                    aria-label="Hapus soft skill"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Hard Skill */}
          <div className="rounded-2xl bg-slate-950/30 border border-white/[0.08] p-3.5">
            <div className="flex items-center justify-between mb-2.5 gap-2">
              <span className="text-[12.5px] font-semibold text-white">
                Hard Skill ({data.kualifikasi.hard_skill.length})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={ensureMsOfficeSkill}
                  className="text-[10.5px] text-slate-300 hover:text-white underline-offset-2 hover:underline"
                  title="Pastikan Ms. Office tercantum"
                >
                  + Ms. Office
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateKualifikasi("hard_skill", [
                      ...data.kualifikasi.hard_skill,
                      "",
                    ])
                  }
                  className="text-[11px] text-[#4F8CFF] hover:text-blue-300 font-medium inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Tambah
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              {data.kualifikasi.hard_skill.map((skill, idx) => (
                <div key={`hard-${idx}`} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={skill}
                    onChange={(e) => {
                      const next = [...data.kualifikasi.hard_skill];
                      next[idx] = e.target.value;
                      updateKualifikasi("hard_skill", next);
                    }}
                    className="glass-input flex-1 h-8 rounded-lg px-2.5 text-[12px]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateKualifikasi(
                        "hard_skill",
                        data.kualifikasi.hard_skill.filter((_, i) => i !== idx)
                      )
                    }
                    className="p-1 text-slate-400 hover:text-rose-400"
                    aria-label="Hapus hard skill"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

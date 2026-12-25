"use client";

import React, { useState } from "react";
import {
  Plus,
  Trash2,
  FileText,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowRightLeft,
} from "lucide-react";
import type {
  ApprovalConfig,
  ExportFont,
  JobdeskData,
  JobdeskMetadata,
} from "@/types/jobdesk";
import {
  STANDARD_HARD_SKILL_MS_OFFICE,
  STANDARD_TUGAS_UTAMA_CLOSING,
  getStandardLpjClosing,
} from "@/lib/constants";
import { AutoTextarea } from "@/components/AutoTextarea";
import { ItalicText } from "@/components/ItalicText";

type TaskCategory = "tugas_utama" | "administrasi" | "laporan";

interface DocumentPreviewProps {
  data: JobdeskData | null;
  metadata: JobdeskMetadata;
  approval: ApprovalConfig;
  font?: ExportFont;
  onChange: (next: JobdeskData) => void;
  onMetadataChange: (next: JobdeskMetadata) => void;
  onLoadSample: () => void;
}

function getFontStack(font: ExportFont): string {
  switch (font) {
    case "Arial Narrow":
      return '"Arial Narrow", var(--font-condensed), "Liberation Sans Narrow", Arial, sans-serif';
    case "Times New Roman":
      return '"Times New Roman", Times, serif';
    case "Calibri":
      return 'Calibri, "Segoe UI", Arial, sans-serif';
    default:
      return "Arial, Helvetica, sans-serif";
  }
}

interface EditableDocCellProps {
  value: string;
  placeholder?: string;
  align?: "left" | "justify";
  onChange: (val: string) => void;
}

function EditableDocCell({
  value,
  placeholder,
  align = "left",
  onChange,
}: EditableDocCellProps) {
  const [editing, setEditing] = useState(false);

  if (editing || !value.trim()) {
    return (
      <AutoTextarea
        autoFocus={editing}
        value={value}
        placeholder={placeholder}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        onChange={(e) => onChange(e.target.value)}
        className={`doc-edit w-full px-1 py-0.5 leading-[1.35] ${
          align === "justify" ? "text-justify" : "text-left"
        }`}
        style={{ fontSize: "inherit", fontFamily: "inherit" }}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      className={`doc-edit w-full px-1 py-0.5 leading-[1.35] cursor-text ${
        align === "justify" ? "text-justify" : "text-left"
      }`}
      title="Klik untuk mengedit (gunakan *kata* untuk cetak miring)"
    >
      <ItalicText text={value} />
    </button>
  );
}

export function DocumentPreview({
  data,
  metadata,
  approval,
  font = "Arial Narrow",
  onChange,
  onMetadataChange,
  onLoadSample,
}: DocumentPreviewProps) {
  if (!data) {
    return (
      <div className="max-w-[794px] mx-auto bg-white border border-[#E4E6EB] rounded-lg shadow-panel px-8 py-20 text-center">
        <div className="w-11 h-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-4">
          <FileText className="w-5 h-5 text-slate-500" />
        </div>
        <h2 className="text-[16px] font-semibold text-slate-900">
          Dokumen Deskripsi Jabatan masih kosong
        </h2>
        <p className="text-[13.5px] text-slate-500 max-w-md mx-auto mt-1.5 leading-relaxed">
          Isi metadata posisi dan unggah file mentah *Job Analysis* di panel kanan, lalu tekan{" "}
          <span className="font-medium text-slate-800">Generate Dokumen</span>.
        </p>
        <div className="mt-6">
          <button
            type="button"
            onClick={onLoadSample}
            className="sheet-btn h-9 px-4 rounded-full text-[13px] font-semibold transition-colors"
          >
            Muat Contoh E-Commerce Manager
          </button>
        </div>
      </div>
    );
  }

  const isLeader = metadata.levelJabatan === "Leader ke atas";
  const qualLetter = isLeader ? "E" : "D";
  const fontFamily = getFontStack(font);

  const updateIdentitas = (
    key: keyof JobdeskData["identitas"],
    value: string
  ) => {
    onChange({
      ...data,
      identitas: { ...data.identitas, [key]: value },
    });
    if (key === "nama_jabatan") {
      onMetadataChange({ ...metadata, namaPosisi: value });
    } else if (key === "badan_usaha") {
      onMetadataChange({ ...metadata, badanUsaha: value });
    } else if (key === "nomor_dokumen") {
      onMetadataChange({ ...metadata, nomorDokumen: value });
    }
  };

  const updateList = (
    key: TaskCategory | "wewenang",
    index: number,
    value: string
  ) => {
    const next = [...data[key]];
    next[index] = value;
    onChange({ ...data, [key]: next });
  };

  const removeList = (key: TaskCategory | "wewenang", index: number) => {
    onChange({ ...data, [key]: data[key].filter((_, i) => i !== index) });
  };

  const addList = (key: TaskCategory | "wewenang") => {
    onChange({ ...data, [key]: [...data[key], ""] });
  };

  const moveRow = (
    key: TaskCategory | "wewenang",
    index: number,
    dir: -1 | 1
  ) => {
    const arr = [...data[key]];
    const target = index + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[index], arr[target]] = [arr[target], arr[index]];
    onChange({ ...data, [key]: arr });
  };

  const moveCategory = (from: TaskCategory, index: number, to: TaskCategory) => {
    if (from === to) return;
    const item = data[from][index];
    onChange({
      ...data,
      [from]: data[from].filter((_, i) => i !== index),
      [to]: [...data[to], item],
    });
  };

  const restoreTugasStandards = () => {
    const norm = (s: string) =>
      s.replace(/\*/g, "").toLowerCase().replace(/\s+/g, " ");
    const set = new Set(STANDARD_TUGAS_UTAMA_CLOSING.map(norm));
    const cleaned = data.tugas_utama.filter((item) => !set.has(norm(item)));
    onChange({
      ...data,
      tugas_utama: [...cleaned, ...STANDARD_TUGAS_UTAMA_CLOSING],
    });
  };

  const restoreLaporanStandard = () => {
    const re = /laporan pertanggung\s*jawaban\s*\(lpj\)/i;
    const cleaned = data.laporan.filter((item) => !re.test(item));
    onChange({
      ...data,
      laporan: [...cleaned, getStandardLpjClosing(data.identitas.atasan_langsung)],
    });
  };

  const ensureMsOffice = () => {
    const exists = data.kualifikasi.hard_skill.some((s) =>
      s.replace(/\*/g, "").toLowerCase().includes("ms. office")
    );
    if (!exists) {
      onChange({
        ...data,
        kualifikasi: {
          ...data.kualifikasi,
          hard_skill: [STANDARD_HARD_SKILL_MS_OFFICE, ...data.kualifikasi.hard_skill],
        },
      });
    }
  };

  const tugasStart = 1;
  const adminStart = tugasStart + Math.max(data.tugas_utama.length, 1);
  const laporanStart = adminStart + Math.max(data.administrasi.length, 1);

  const renderCategoryRows = (
    catKey: TaskCategory,
    label: string,
    startNo: number
  ) => {
    const list = data[catKey];
    const safeList = list.length > 0 ? list : [""];
    const nextTargets: { key: TaskCategory; label: string }[] = (
      [
        { key: "tugas_utama", label: "Tugas Utama" },
        { key: "administrasi", label: "Administrasi" },
        { key: "laporan", label: "Laporan" },
      ] as const
    ).filter((t) => t.key !== catKey);

    return safeList.map((item, idx) => (
      <tr key={`${catKey}-${idx}`} className="group">
        <td className="border border-black px-1.5 py-1 align-top w-[6.5%]">
          {startNo + idx}.
        </td>
        <td className="border border-black px-1 py-0.5 align-top w-[76.7%]">
          <div className="flex items-start gap-1">
            <div className="flex-1 min-w-0">
              <EditableDocCell
                value={item}
                align="justify"
                placeholder={
                  catKey === "administrasi"
                    ? "Bertanggung jawab dalam ..."
                    : "Awali kata kerja aktif operasional..."
                }
                onChange={(val) => updateList(catKey, idx, val)}
              />
            </div>
            {list.length > 0 && (
              <div className="no-print opacity-0 group-hover:opacity-100 focus-within:opacity-100 flex items-center gap-0.5 pt-0.5 shrink-0 transition-opacity">
                <button
                  type="button"
                  onClick={() => moveRow(catKey, idx, -1)}
                  disabled={idx === 0}
                  className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-25"
                  title="Naikkan"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveRow(catKey, idx, 1)}
                  disabled={idx === list.length - 1}
                  className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-25"
                  title="Turunkan"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
                <div className="relative group/move">
                  <button
                    type="button"
                    className="p-0.5 text-slate-400 hover:text-blue-700"
                    title="Pindah kategori"
                  >
                    <ArrowRightLeft className="w-3 h-3" />
                  </button>
                  <div className="hidden group-hover/move:block absolute right-0 top-full z-20 bg-white border border-slate-200 rounded shadow-md py-1 min-w-[115px] font-sans text-[11px]">
                    {nextTargets.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => moveCategory(catKey, idx, t.key)}
                        className="w-full text-left px-2.5 py-1 hover:bg-slate-100 text-slate-700"
                      >
                        Ke {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeList(catKey, idx)}
                  className="p-0.5 text-slate-400 hover:text-rose-600"
                  title="Hapus poin"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </td>
        {idx === 0 && (
          <td
            rowSpan={safeList.length}
            className="border border-black px-1.5 py-1 text-center align-middle w-[16.8%]"
          >
            <div>{label}</div>
            <button
              type="button"
              onClick={() => addList(catKey)}
              className="no-print mt-1.5 inline-flex items-center gap-0.5 font-sans text-[10px] text-blue-700 hover:underline font-medium"
            >
              <Plus className="w-3 h-3" /> Baris
            </button>
          </td>
        )}
      </tr>
    ));
  };

  return (
    <div className="max-w-[820px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1 text-[12px] text-[#E5E0D5]">
        <span>
          Font aktif: <strong className="text-[#F7F5E8]">{font} 12 pt</strong> • Gunakan{" "}
          <code className="px-1.5 py-0.5 bg-white/15 rounded text-[11px] text-[#F7F5E8]">*teks*</code> untuk cetak miring.
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={restoreTugasStandards}
            className="inline-flex items-center gap-1 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Poin Baku
          </button>
          <button
            type="button"
            onClick={restoreLaporanStandard}
            className="inline-flex items-center gap-1 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            LPJ Baku
          </button>
        </div>
      </div>

      {/* Live A4 White Document Sheet */}
      <div className="overflow-x-auto pb-2">
        <article
          className="bg-white text-black border border-[#D8DCE3] shadow-sheet rounded-[3px] px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-9 min-w-[600px]"
          style={{ fontFamily, fontSize: "12pt", lineHeight: 1.35 }}
        >
          {/* 4x4 CORPORATE HEADER TABLE */}
          <table className="w-full table-fixed border-collapse border border-black mb-5">
            <tbody>
              <tr>
                <td
                  rowSpan={4}
                  className="border border-black w-[20%] text-center align-middle p-2"
                >
                  {metadata.logoDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={metadata.logoDataUrl}
                      alt="Logo perusahaan"
                      className="max-h-14 max-w-[100px] mx-auto object-contain"
                    />
                  ) : (
                    <span className="text-slate-400">Logo</span>
                  )}
                </td>
                <td
                  rowSpan={2}
                  className="border border-black w-[46%] text-center align-middle font-bold px-2 py-1"
                >
                  {metadata.badanUsaha ||
                    data.identitas.badan_usaha ||
                    "Nama badan Usaha"}
                </td>
                <td className="border border-black w-[17%] px-2 py-0.5">Nomor</td>
                <td className="border border-black w-[17%] px-2 py-0.5 break-all">
                  {metadata.nomorDokumen ||
                    data.identitas.nomor_dokumen ||
                    "000/JD-..."}
                </td>
              </tr>
              <tr>
                <td className="border border-black px-2 py-0.5">Revisi</td>
                <td className="border border-black px-2 py-0.5">
                  {metadata.revisi || "00"}
                </td>
              </tr>
              <tr>
                <td
                  rowSpan={2}
                  className="border border-black text-center align-middle px-2 py-1"
                >
                  <div className="font-bold italic">JOB DESCRIPTION</div>
                  <div className="font-bold">
                    ({data.identitas.nama_jabatan || metadata.namaPosisi || "Nama Posisi"})
                  </div>
                </td>
                <td className="border border-black px-2 py-0.5">Berlaku Tanggal</td>
                <td className="border border-black px-2 py-0.5">
                  {metadata.berlakuTanggal || "31/12/2026"}
                </td>
              </tr>
              <tr>
                <td className="border border-black px-2 py-0.5">Halaman</td>
                <td className="border border-black px-2 py-0.5">Otomatis</td>
              </tr>
            </tbody>
          </table>

          {/* A. IDENTITAS JABATAN */}
          <section className="mb-4">
            <h2 className="font-bold mb-1">A.&nbsp;&nbsp;IDENTITAS JABATAN</h2>
            <table className="w-full ml-4" style={{ width: "calc(100% - 1rem)" }}>
              <tbody>
                <tr>
                  <td className="w-6 py-0.5 align-top">1</td>
                  <td className="w-[34%] py-0.5 align-top">Nama Jabatan</td>
                  <td className="w-4 py-0.5 text-center align-top">:</td>
                  <td className="py-0.5">
                    <EditableDocCell
                      value={data.identitas.nama_jabatan}
                      onChange={(val) => updateIdentitas("nama_jabatan", val)}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">2</td>
                  <td className="py-0.5 align-top">Divisi</td>
                  <td className="py-0.5 text-center align-top">:</td>
                  <td className="py-0.5">
                    <EditableDocCell
                      value={data.identitas.divisi}
                      onChange={(val) => updateIdentitas("divisi", val)}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">3</td>
                  <td colSpan={3} className="py-0.5">
                    Kedudukan Dalam Organisasi
                  </td>
                </tr>
                <tr>
                  <td />
                  <td className="py-0.5 pl-4 align-top">a.&nbsp;&nbsp;Atasan Langsung</td>
                  <td className="py-0.5 text-center align-top">:</td>
                  <td className="py-0.5">
                    <EditableDocCell
                      value={data.identitas.atasan_langsung}
                      onChange={(val) => updateIdentitas("atasan_langsung", val)}
                    />
                  </td>
                </tr>
                <tr>
                  <td />
                  <td className="py-0.5 pl-4 align-top">b.&nbsp;&nbsp;Bawahan Langsung</td>
                  <td className="py-0.5 text-center align-top">:</td>
                  <td className="py-0.5">
                    <EditableDocCell
                      value={data.identitas.bawahan_langsung}
                      onChange={(val) => updateIdentitas("bawahan_langsung", val)}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* B. RINGKASAN PEKERJAAN */}
          <section className="mb-4">
            <h2 className="font-bold mb-1">B.&nbsp;&nbsp;RINGKASAN PEKERJAAN</h2>
            <div className="pl-4">
              <EditableDocCell
                value={data.ringkasan_pekerjaan}
                align="justify"
                placeholder="Bertanggung jawab melakukan ..."
                onChange={(val) =>
                  onChange({ ...data, ringkasan_pekerjaan: val })
                }
              />
            </div>
          </section>

          {/* C. TUGAS DAN TANGGUNG JAWAB */}
          <section className="mb-4">
            <h2 className="font-bold mb-1">C.&nbsp;&nbsp;TUGAS DAN TANGGUNG JAWAB</h2>
            <table className="w-full table-fixed border-collapse border border-black">
              <thead>
                <tr>
                  <th className="border border-black px-1.5 py-1 text-center font-bold w-[6.5%]">
                    NO
                  </th>
                  <th className="border border-black px-2 py-1 text-center font-bold w-[76.7%]">
                    TANGGUNG JAWAB
                  </th>
                  <th className="border border-black px-1.5 py-1 text-center font-bold w-[16.8%]">
                    KATEGORI
                  </th>
                </tr>
              </thead>
              <tbody>
                {renderCategoryRows("tugas_utama", "Tugas Utama", tugasStart)}
                {renderCategoryRows("administrasi", "Administrasi", adminStart)}
                {renderCategoryRows("laporan", "Laporan", laporanStart)}
              </tbody>
            </table>
          </section>

          {/* D. WEWENANG (Leader ke atas only) */}
          {isLeader && (
            <section className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-bold">D.&nbsp;&nbsp;WEWENANG</h2>
                <button
                  type="button"
                  onClick={() => addList("wewenang")}
                  className="no-print font-sans inline-flex items-center gap-1 text-[11px] text-blue-700 hover:underline font-medium"
                >
                  <Plus className="w-3 h-3" /> Tambah Wewenang
                </button>
              </div>
              <div className="pl-5 space-y-1">
                {data.wewenang.length === 0 ? (
                  <p className="text-slate-400 italic">
                    Wewenang dituliskan untuk level leader ke atas.
                  </p>
                ) : (
                  data.wewenang.map((item, idx) => (
                    <div key={`wew-${idx}`} className="group flex items-start gap-2">
                      <span className="w-5 shrink-0 pt-0.5">{idx + 1}.</span>
                      <div className="flex-1 min-w-0">
                        <EditableDocCell
                          value={item}
                          align="justify"
                          onChange={(val) => updateList("wewenang", idx, val)}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeList("wewenang", idx)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600"
                        aria-label="Hapus wewenang"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {/* E. KUALIFIKASI & KOMPETENSI */}
          <section className="mb-6">
            <h2 className="font-bold mb-1">
              {qualLetter}.&nbsp;&nbsp;KUALIFIKASI & KOMPETENSI
            </h2>
            <div className="pl-4 space-y-1">
              <div className="grid grid-cols-[24px_185px_14px_1fr] items-start">
                <span>1.</span>
                <span>Pendidikan</span>
                <span>:</span>
                <EditableDocCell
                  value={data.kualifikasi.pendidikan}
                  onChange={(val) =>
                    onChange({
                      ...data,
                      kualifikasi: { ...data.kualifikasi, pendidikan: val },
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-[24px_185px_14px_1fr] items-start">
                <span>2.</span>
                <span>Pengalaman</span>
                <span>:</span>
                <EditableDocCell
                  value={data.kualifikasi.pengalaman}
                  onChange={(val) =>
                    onChange({
                      ...data,
                      kualifikasi: { ...data.kualifikasi, pengalaman: val },
                    })
                  }
                />
              </div>

              <div>
                <div className="grid grid-cols-[24px_185px_14px_1fr]">
                  <span>3.</span>
                  <span>Standar Fisik & Mental</span>
                  <span>:</span>
                  <span />
                </div>
                <div className="pl-9 flex items-start gap-2">
                  <span className="text-[9pt] pt-1">●</span>
                  <div className="flex-1">
                    <EditableDocCell
                      value={data.kualifikasi.standar_fisik_mental}
                      onChange={(val) =>
                        onChange({
                          ...data,
                          kualifikasi: {
                            ...data.kualifikasi,
                            standar_fisik_mental: val,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <div className="grid grid-cols-[24px_185px_14px_1fr]">
                    <span>4.</span>
                    <span className="italic">Soft Skill</span>
                    <span>:</span>
                    <span />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...data,
                        kualifikasi: {
                          ...data.kualifikasi,
                          soft_skill: [...data.kualifikasi.soft_skill, ""],
                        },
                      })
                    }
                    className="no-print font-sans text-[11px] text-blue-700 hover:underline font-medium inline-flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" /> Tambah
                  </button>
                </div>
                <div className="pl-9 space-y-0.5">
                  {data.kualifikasi.soft_skill.map((skill, idx) => (
                    <div key={`ss-${idx}`} className="group flex items-start gap-2">
                      <span className="text-[9pt] pt-1">●</span>
                      <div className="flex-1 min-w-0">
                        <EditableDocCell
                          value={skill}
                          onChange={(val) => {
                            const next = [...data.kualifikasi.soft_skill];
                            next[idx] = val;
                            onChange({
                              ...data,
                              kualifikasi: { ...data.kualifikasi, soft_skill: next },
                            });
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...data,
                            kualifikasi: {
                              ...data.kualifikasi,
                              soft_skill: data.kualifikasi.soft_skill.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          })
                        }
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600"
                        aria-label="Hapus soft skill"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <div className="grid grid-cols-[24px_185px_14px_1fr]">
                    <span>5.</span>
                    <span className="italic">Hard Skill</span>
                    <span>:</span>
                    <span />
                  </div>
                  <div className="no-print font-sans flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={ensureMsOffice}
                      className="text-[11px] text-slate-500 hover:text-slate-900"
                    >
                      + Ms. Office
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          kualifikasi: {
                            ...data.kualifikasi,
                            hard_skill: [...data.kualifikasi.hard_skill, ""],
                          },
                        })
                      }
                      className="text-[11px] text-blue-700 hover:underline font-medium inline-flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" /> Tambah
                    </button>
                  </div>
                </div>
                <div className="pl-9 space-y-0.5">
                  {data.kualifikasi.hard_skill.map((skill, idx) => (
                    <div key={`hs-${idx}`} className="group flex items-start gap-2">
                      <span className="text-[9pt] pt-1">●</span>
                      <div className="flex-1 min-w-0">
                        <EditableDocCell
                          value={skill}
                          onChange={(val) => {
                            const next = [...data.kualifikasi.hard_skill];
                            next[idx] = val;
                            onChange({
                              ...data,
                              kualifikasi: { ...data.kualifikasi, hard_skill: next },
                            });
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...data,
                            kualifikasi: {
                              ...data.kualifikasi,
                              hard_skill: data.kualifikasi.hard_skill.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          })
                        }
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600"
                        aria-label="Hapus hard skill"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SIGNATURE BLOCK */}
          <section className="pt-4">
            <table className="w-full table-fixed">
              <tbody>
                <tr>
                  <td className="w-[42%] text-center">{approval.left.label}</td>
                  <td className="w-[16%]" />
                  <td className="w-[42%] text-center">{approval.right.label}</td>
                </tr>
                <tr>
                  <td className="text-center italic">{approval.left.role}</td>
                  <td />
                  <td className="text-center italic">{approval.right.role}</td>
                </tr>
                <tr>
                  <td className="h-16" />
                  <td />
                  <td className="h-16" />
                </tr>
                <tr>
                  <td className="text-center">{approval.left.name}</td>
                  <td />
                  <td className="text-center">{approval.right.name}</td>
                </tr>
              </tbody>
            </table>
          </section>
        </article>
      </div>
    </div>
  );
}

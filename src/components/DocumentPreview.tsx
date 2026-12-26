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
  Pencil,
  Eye,
  Italic,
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
  onApprovalChange: (next: ApprovalConfig) => void;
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

interface EditableFieldProps {
  value: string;
  editMode: boolean;
  placeholder?: string;
  align?: "left" | "justify" | "center";
  bold?: boolean;
  italic?: boolean;
  singleLine?: boolean;
  onChange: (val: string) => void;
}

function EditableField({
  value,
  editMode,
  placeholder,
  align = "left",
  bold = false,
  italic = false,
  singleLine = false,
  onChange,
}: EditableFieldProps) {
  const alignCls =
    align === "justify"
      ? "text-justify"
      : align === "center"
        ? "text-center"
        : "text-left";
  const weightCls = bold ? "font-bold" : "";
  const styleCls = italic ? "italic" : "";

  if (!editMode) {
    if (!value.trim()) {
      return <span className={`block text-stone-400 ${alignCls}`}>-</span>;
    }
    return (
      <div
        className={`w-full px-1 py-0.5 leading-[1.35] ${alignCls} ${weightCls} ${styleCls}`}
      >
        <ItalicText text={value} />
      </div>
    );
  }

  const fieldCls = `w-full px-1.5 py-0.5 rounded-[3px] leading-[1.35] bg-transparent hover:bg-[#FEFCE8]/75 focus:bg-[#FEFCE8] border border-transparent hover:border-stone-300 focus:border-amber-500/80 focus:outline-none text-black transition-colors ${alignCls} ${weightCls} ${styleCls}`;

  if (singleLine) {
    return (
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={fieldCls}
        style={{ fontSize: "inherit", fontFamily: "inherit" }}
      />
    );
  }

  return (
    <AutoTextarea
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={fieldCls}
      style={{ fontSize: "inherit", fontFamily: "inherit" }}
    />
  );
}

export function DocumentPreview({
  data,
  metadata,
  approval,
  font = "Arial Narrow",
  onChange,
  onMetadataChange,
  onApprovalChange,
  onLoadSample,
}: DocumentPreviewProps) {
  const [editMode, setEditMode] = useState(true);

  if (!data) {
    return (
      <div className="max-w-[820px] mx-auto bg-white border border-[#E4E6EB] rounded-2xl shadow-sm px-8 py-16 text-center text-black">
        <div className="w-11 h-11 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto mb-3">
          <FileText className="w-5 h-5 text-stone-500" />
        </div>
        <h2 className="text-[16px] font-semibold text-stone-900">
          Lembar Deskripsi Jabatan masih kosong
        </h2>
        <p className="text-[13.5px] text-stone-500 max-w-md mx-auto mt-1.5 leading-relaxed">
          Unggah file mentah di atas lalu tekan{" "}
          <span className="font-semibold text-stone-800">Generate Dokumen</span>, atau muat contoh untuk langsung mencoba fitur edit.
        </p>
        <div className="mt-5">
          <button
            type="button"
            onClick={onLoadSample}
            className="sheet-btn h-9 px-5 rounded-full text-[13px] font-semibold transition-colors"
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

  const wrapSelectionItalic = () => {
    const el = document.activeElement;
    if (
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLInputElement
    ) {
      const start = el.selectionStart ?? 0;
      const end = el.selectionEnd ?? 0;
      if (start === end) return;
      const selected = el.value.slice(start, end);
      const next =
        el.value.slice(0, start) + `*${selected}*` + el.value.slice(end);
      const setter = Object.getOwnPropertyDescriptor(
        el instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype,
        "value"
      )?.set;
      setter?.call(el, next);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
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
      <tr key={`${catKey}-${idx}`}>
        <td className="border border-black px-1.5 py-1.5 align-top w-[6.5%]">
          {startNo + idx}.
        </td>
        <td className="border border-black px-1.5 py-1 align-top w-[76.7%]">
          <div className="flex items-start gap-1.5">
            <div className="flex-1 min-w-0">
              <EditableField
                value={item}
                editMode={editMode}
                align="justify"
                placeholder={
                  catKey === "administrasi"
                    ? "Bertanggung jawab dalam ..."
                    : "Awali kata kerja aktif operasional..."
                }
                onChange={(val) => updateList(catKey, idx, val)}
              />
            </div>
            {editMode && list.length > 0 && (
              <div className="no-print flex items-center gap-0.5 pt-1 shrink-0">
                <button
                  type="button"
                  onClick={() => moveRow(catKey, idx, -1)}
                  disabled={idx === 0}
                  className="p-0.5 rounded text-stone-500 hover:bg-stone-200 hover:text-stone-900 disabled:opacity-25"
                  title="Naikkan"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => moveRow(catKey, idx, 1)}
                  disabled={idx === list.length - 1}
                  className="p-0.5 rounded text-stone-500 hover:bg-stone-200 hover:text-stone-900 disabled:opacity-25"
                  title="Turunkan"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
                <div className="relative group/move">
                  <button
                    type="button"
                    className="p-0.5 rounded text-stone-500 hover:bg-blue-100 hover:text-blue-700"
                    title="Pindah kategori"
                  >
                    <ArrowRightLeft className="w-3 h-3" />
                  </button>
                  <div className="hidden group-hover/move:block absolute right-0 top-full z-20 bg-white border border-stone-200 rounded-lg shadow-lg py-1 min-w-[125px] font-sans text-[11.5px]">
                    {nextTargets.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => moveCategory(catKey, idx, t.key)}
                        className="w-full text-left px-3 py-1.5 hover:bg-stone-100 text-stone-800"
                      >
                        Ke {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeList(catKey, idx)}
                  className="p-0.5 rounded text-stone-400 hover:bg-rose-100 hover:text-rose-600"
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
            {editMode && (
              <button
                type="button"
                onClick={() => addList(catKey)}
                className="no-print mt-2 inline-flex items-center gap-0.5 font-sans text-[10.5px] text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full font-semibold"
              >
                <Plus className="w-3 h-3" /> Baris
              </button>
            )}
          </td>
        )}
      </tr>
    ));
  };

  return (
    <div className="max-w-[840px] mx-auto">
      {/* Editor / Preview Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3 px-1">
        <div className="flex items-center gap-1 p-1 rounded-full bg-black/30 border border-white/15">
          <button
            type="button"
            onClick={() => setEditMode(true)}
            className={`h-8 px-3.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all ${
              editMode ? "ivory-pill" : "text-[#E5E0D5]/80 hover:text-white"
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            Mode Edit
          </button>
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className={`h-8 px-3.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all ${
              !editMode ? "ivory-pill" : "text-[#E5E0D5]/80 hover:text-white"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Pratinjau Cetak
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#E5E0D5]">
          {editMode && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                wrapSelectionItalic();
              }}
              className="btn-secondary h-8 px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1"
              title="Blok kata di editor lalu klik untuk memiringkan (*kata*)"
            >
              <Italic className="w-3.5 h-3.5" />
              Miringkan Blok
            </button>
          )}
          <button
            type="button"
            onClick={restoreTugasStandards}
            className="btn-secondary h-8 px-3 rounded-full text-[11.5px] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            Poin Baku
          </button>
          <button
            type="button"
            onClick={restoreLaporanStandard}
            className="btn-secondary h-8 px-3 rounded-full text-[11.5px] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            LPJ Baku
          </button>
        </div>
      </div>

      {/* Live A4 White Document Sheet */}
      <div className="overflow-x-auto pb-2">
        <article
          className="bg-white text-black border border-[#E6E3D6] paper-shadow rounded-[6px] px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-9 min-w-[620px]"
          style={{ fontFamily, fontSize: "12pt", lineHeight: 1.35 }}
        >
          {/* 4x4 CORPORATE HEADER TABLE (Fully Editable in Mode Edit) */}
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
                    <span className="text-stone-400">Logo</span>
                  )}
                </td>
                <td
                  rowSpan={2}
                  className="border border-black w-[46%] text-center align-middle px-2 py-1"
                >
                  <EditableField
                    value={metadata.badanUsaha || data.identitas.badan_usaha}
                    editMode={editMode}
                    singleLine
                    bold
                    align="center"
                    placeholder="Nama badan Usaha"
                    onChange={(val) => updateIdentitas("badan_usaha", val)}
                  />
                </td>
                <td className="border border-black w-[17%] px-2 py-0.5">Nomor</td>
                <td className="border border-black w-[17%] px-1 py-0.5">
                  <EditableField
                    value={metadata.nomorDokumen || data.identitas.nomor_dokumen}
                    editMode={editMode}
                    singleLine
                    placeholder="000/JD-..."
                    onChange={(val) => updateIdentitas("nomor_dokumen", val)}
                  />
                </td>
              </tr>
              <tr>
                <td className="border border-black px-2 py-0.5">Revisi</td>
                <td className="border border-black px-1 py-0.5">
                  <EditableField
                    value={metadata.revisi}
                    editMode={editMode}
                    singleLine
                    placeholder="00"
                    onChange={(val) =>
                      onMetadataChange({ ...metadata, revisi: val })
                    }
                  />
                </td>
              </tr>
              <tr>
                <td
                  rowSpan={2}
                  className="border border-black text-center align-middle px-2 py-1"
                >
                  <div className="font-bold italic">JOB DESCRIPTION</div>
                  <EditableField
                    value={data.identitas.nama_jabatan || metadata.namaPosisi}
                    editMode={editMode}
                    singleLine
                    bold
                    align="center"
                    placeholder="(Nama Posisi)"
                    onChange={(val) => updateIdentitas("nama_jabatan", val)}
                  />
                </td>
                <td className="border border-black px-2 py-0.5">Berlaku Tanggal</td>
                <td className="border border-black px-1 py-0.5">
                  <EditableField
                    value={metadata.berlakuTanggal}
                    editMode={editMode}
                    singleLine
                    placeholder="31/12/2026"
                    onChange={(val) =>
                      onMetadataChange({ ...metadata, berlakuTanggal: val })
                    }
                  />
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
                    <EditableField
                      value={data.identitas.nama_jabatan}
                      editMode={editMode}
                      singleLine
                      onChange={(val) => updateIdentitas("nama_jabatan", val)}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">2</td>
                  <td className="py-0.5 align-top">Divisi</td>
                  <td className="py-0.5 text-center align-top">:</td>
                  <td className="py-0.5">
                    <EditableField
                      value={data.identitas.divisi}
                      editMode={editMode}
                      singleLine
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
                    <EditableField
                      value={data.identitas.atasan_langsung}
                      editMode={editMode}
                      singleLine
                      onChange={(val) => updateIdentitas("atasan_langsung", val)}
                    />
                  </td>
                </tr>
                <tr>
                  <td />
                  <td className="py-0.5 pl-4 align-top">b.&nbsp;&nbsp;Bawahan Langsung</td>
                  <td className="py-0.5 text-center align-top">:</td>
                  <td className="py-0.5">
                    <EditableField
                      value={data.identitas.bawahan_langsung}
                      editMode={editMode}
                      singleLine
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
              <EditableField
                value={data.ringkasan_pekerjaan}
                editMode={editMode}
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

          {/* D. WEWENANG */}
          {isLeader && (
            <section className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-bold">D.&nbsp;&nbsp;WEWENANG</h2>
                {editMode && (
                  <button
                    type="button"
                    onClick={() => addList("wewenang")}
                    className="no-print font-sans inline-flex items-center gap-1 text-[11px] text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-0.5 rounded-full font-semibold"
                  >
                    <Plus className="w-3 h-3" /> Tambah Wewenang
                  </button>
                )}
              </div>
              <div className="pl-5 space-y-1.5">
                {data.wewenang.length === 0 ? (
                  <p className="text-stone-400 italic">
                    Wewenang dituliskan untuk level leader ke atas.
                  </p>
                ) : (
                  data.wewenang.map((item, idx) => (
                    <div key={`wew-${idx}`} className="flex items-start gap-2">
                      <span className="w-5 shrink-0 pt-0.5">{idx + 1}.</span>
                      <div className="flex-1 min-w-0">
                        <EditableField
                          value={item}
                          editMode={editMode}
                          align="justify"
                          onChange={(val) => updateList("wewenang", idx, val)}
                        />
                      </div>
                      {editMode && (
                        <button
                          type="button"
                          onClick={() => removeList("wewenang", idx)}
                          className="p-1 text-stone-400 hover:text-rose-600"
                          aria-label="Hapus wewenang"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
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
            <div className="pl-4 space-y-1.5">
              <div className="grid grid-cols-[24px_185px_14px_1fr] items-start">
                <span>1.</span>
                <span>Pendidikan</span>
                <span>:</span>
                <EditableField
                  value={data.kualifikasi.pendidikan}
                  editMode={editMode}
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
                <EditableField
                  value={data.kualifikasi.pengalaman}
                  editMode={editMode}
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
                <div className="pl-9 flex items-start gap-2 mt-0.5">
                  <span className="text-[9pt] pt-1">●</span>
                  <div className="flex-1">
                    <EditableField
                      value={data.kualifikasi.standar_fisik_mental}
                      editMode={editMode}
                      singleLine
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
                  {editMode && (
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
                      className="no-print font-sans text-[11px] text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-0.5 rounded-full font-semibold inline-flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" /> Tambah
                    </button>
                  )}
                </div>
                <div className="pl-9 space-y-1 mt-0.5">
                  {data.kualifikasi.soft_skill.map((skill, idx) => (
                    <div key={`ss-${idx}`} className="flex items-start gap-2">
                      <span className="text-[9pt] pt-1">●</span>
                      <div className="flex-1 min-w-0">
                        <EditableField
                          value={skill}
                          editMode={editMode}
                          singleLine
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
                      {editMode && (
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
                          className="p-1 text-stone-400 hover:text-rose-600"
                          aria-label="Hapus soft skill"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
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
                  {editMode && (
                    <div className="no-print font-sans flex items-center gap-2">
                      <button
                        type="button"
                        onClick={ensureMsOffice}
                        className="text-[11px] text-stone-600 hover:text-stone-900 underline"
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
                        className="text-[11px] text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-0.5 rounded-full font-semibold inline-flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" /> Tambah
                      </button>
                    </div>
                  )}
                </div>
                <div className="pl-9 space-y-1 mt-0.5">
                  {data.kualifikasi.hard_skill.map((skill, idx) => (
                    <div key={`hs-${idx}`} className="flex items-start gap-2">
                      <span className="text-[9pt] pt-1">●</span>
                      <div className="flex-1 min-w-0">
                        <EditableField
                          value={skill}
                          editMode={editMode}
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
                      {editMode && (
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
                          className="p-1 text-stone-400 hover:text-rose-600"
                          aria-label="Hapus hard skill"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SIGNATURE BLOCK (Fully Editable in Mode Edit) */}
          <section className="pt-4">
            <table className="w-full table-fixed">
              <tbody>
                <tr>
                  <td className="w-[42%] text-center px-2">
                    <EditableField
                      value={approval.left.label}
                      editMode={editMode}
                      singleLine
                      align="center"
                      onChange={(val) =>
                        onApprovalChange({
                          ...approval,
                          left: { ...approval.left, label: val },
                        })
                      }
                    />
                  </td>
                  <td className="w-[16%]" />
                  <td className="w-[42%] text-center px-2">
                    <EditableField
                      value={approval.right.label}
                      editMode={editMode}
                      singleLine
                      align="center"
                      onChange={(val) =>
                        onApprovalChange({
                          ...approval,
                          right: { ...approval.right, label: val },
                        })
                      }
                    />
                  </td>
                </tr>
                <tr>
                  <td className="text-center italic px-2 pt-0.5">
                    <EditableField
                      value={approval.left.role}
                      editMode={editMode}
                      singleLine
                      italic
                      align="center"
                      onChange={(val) =>
                        onApprovalChange({
                          ...approval,
                          left: { ...approval.left, role: val },
                        })
                      }
                    />
                  </td>
                  <td />
                  <td className="text-center italic px-2 pt-0.5">
                    <EditableField
                      value={approval.right.role}
                      editMode={editMode}
                      singleLine
                      italic
                      align="center"
                      onChange={(val) =>
                        onApprovalChange({
                          ...approval,
                          right: { ...approval.right, role: val },
                        })
                      }
                    />
                  </td>
                </tr>
                <tr>
                  <td className="h-16" />
                  <td />
                  <td className="h-16" />
                </tr>
                <tr>
                  <td className="text-center px-2">
                    <EditableField
                      value={approval.left.name}
                      editMode={editMode}
                      singleLine
                      align="center"
                      onChange={(val) =>
                        onApprovalChange({
                          ...approval,
                          left: { ...approval.left, name: val },
                        })
                      }
                    />
                  </td>
                  <td />
                  <td className="text-center px-2">
                    <EditableField
                      value={approval.right.name}
                      editMode={editMode}
                      singleLine
                      align="center"
                      onChange={(val) =>
                        onApprovalChange({
                          ...approval,
                          right: { ...approval.right, name: val },
                        })
                      }
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        </article>
      </div>
    </div>
  );
}

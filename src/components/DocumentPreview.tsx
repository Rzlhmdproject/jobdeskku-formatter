"use client";

import React from "react";
import { Plus, Trash2, FileText, RotateCcw } from "lucide-react";
import type {
  ApprovalConfig,
  JobdeskData,
  JobdeskMetadata,
} from "@/types/jobdesk";
import {
  STANDARD_HARD_SKILL_MS_OFFICE,
  STANDARD_TUGAS_UTAMA_CLOSING,
  getStandardLpjClosing,
} from "@/lib/constants";

interface DocumentPreviewProps {
  data: JobdeskData | null;
  metadata: JobdeskMetadata;
  approval: ApprovalConfig;
  font?: "Arial" | "Calibri" | "Times New Roman";
  onChange: (next: JobdeskData) => void;
  onLoadSample: () => void;
}

export function DocumentPreview({
  data,
  metadata,
  approval,
  font = "Arial",
  onChange,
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
          Isi metadata posisi dan unggah file mentah Job Analysis di panel kanan, lalu tekan{" "}
          <span className="font-medium text-slate-800">Generate Dokumen</span>.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onLoadSample}
            className="btn-secondary h-9 px-4 rounded-md text-[13px] font-medium"
          >
            Muat Contoh E-Commerce Manager
          </button>
        </div>
      </div>
    );
  }

  const isLeader = metadata.levelJabatan === "Leader ke atas";
  const qualLetter = isLeader ? "E" : "D";
  const fontFamily =
    font === "Times New Roman"
      ? '"Times New Roman", Times, serif'
      : font === "Calibri"
        ? 'Calibri, "Segoe UI", Arial, sans-serif'
        : "Arial, Helvetica, sans-serif";

  const updateIdentitas = (
    key: keyof JobdeskData["identitas"],
    value: string
  ) => {
    onChange({
      ...data,
      identitas: { ...data.identitas, [key]: value },
    });
  };

  const updateList = (
    key: "tugas_utama" | "administrasi" | "laporan" | "wewenang",
    index: number,
    value: string
  ) => {
    const next = [...data[key]];
    next[index] = value;
    onChange({ ...data, [key]: next });
  };

  const removeList = (
    key: "tugas_utama" | "administrasi" | "laporan" | "wewenang",
    index: number
  ) => {
    onChange({ ...data, [key]: data[key].filter((_, i) => i !== index) });
  };

  const addList = (
    key: "tugas_utama" | "administrasi" | "laporan" | "wewenang"
  ) => {
    onChange({ ...data, [key]: [...data[key], ""] });
  };

  const restoreTugasStandards = () => {
    const set = new Set(
      STANDARD_TUGAS_UTAMA_CLOSING.map((s) => s.toLowerCase().replace(/\s+/g, " "))
    );
    const cleaned = data.tugas_utama.filter(
      (item) => !set.has(item.toLowerCase().replace(/\s+/g, " "))
    );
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
    const exists = data.kualifikasi.hard_skill.some(
      (s) =>
        s.toLowerCase().includes("ms. office") ||
        s.toLowerCase().includes("microsoft office")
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

  return (
    <div className="max-w-[820px] mx-auto">
      {/* Subtle editor hint */}
      <div className="flex items-center justify-between mb-2.5 px-1 text-[12px] text-slate-500">
        <span>
          Pratinjau langsung sesuai template A4 — klik langsung pada teks untuk mengedit.
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={restoreTugasStandards}
            className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors"
            title="Pastikan 3 poin baku Tugas Utama terpasang"
          >
            <RotateCcw className="w-3 h-3" />
            Poin Baku
          </button>
          <button
            type="button"
            onClick={restoreLaporanStandard}
            className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors"
            title="Pastikan poin LPJ mingguan terpasang"
          >
            <RotateCcw className="w-3 h-3" />
            LPJ Baku
          </button>
        </div>
      </div>

      {/* WYSIWYG A4 White Paper Sheet */}
      <article
        className="bg-white text-black border border-[#D8DCE3] shadow-sheet rounded-[3px] px-7 py-8 sm:px-12 sm:py-10"
        style={{ fontFamily, fontSize: "10pt", lineHeight: 1.4 }}
      >
        {/* EXACT 4x4 CORPORATE HEADER TABLE */}
        <table className="w-full border-collapse border border-black mb-6 text-[9.5pt]">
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
                    className="max-h-12 max-w-[96px] mx-auto object-contain"
                  />
                ) : (
                  <span className="text-slate-400 text-[9.5pt]">Logo</span>
                )}
              </td>
              <td
                rowSpan={2}
                className="border border-black w-[46%] text-center align-middle font-bold px-2 py-1.5 text-[10.5pt]"
              >
                {metadata.badanUsaha ||
                  data.identitas.badan_usaha ||
                  "Nama badan Usaha"}
              </td>
              <td className="border border-black w-[17%] px-2 py-0.5 text-[8.5pt]">
                Nomor
              </td>
              <td className="border border-black w-[17%] px-2 py-0.5 text-[8.5pt]">
                {metadata.nomorDokumen ||
                  data.identitas.nomor_dokumen ||
                  "000/JD-..."}
              </td>
            </tr>
            <tr>
              <td className="border border-black px-2 py-0.5 text-[8.5pt]">
                Revisi
              </td>
              <td className="border border-black px-2 py-0.5 text-[8.5pt]">
                {metadata.revisi || "00"}
              </td>
            </tr>
            <tr>
              <td
                rowSpan={2}
                className="border border-black text-center align-middle px-2 py-1.5"
              >
                <div className="font-bold italic text-[9.5pt]">
                  JOB DESCRIPTION
                </div>
                <div className="font-bold text-[9.5pt]">
                  ({data.identitas.nama_jabatan || metadata.namaPosisi || "Nama Posisi"})
                </div>
              </td>
              <td className="border border-black px-2 py-0.5 text-[8.5pt]">
                Berlaku Tanggal
              </td>
              <td className="border border-black px-2 py-0.5 text-[8.5pt]">
                {metadata.berlakuTanggal || "31/12/2026"}
              </td>
            </tr>
            <tr>
              <td className="border border-black px-2 py-0.5 text-[8.5pt]">
                Halaman
              </td>
              <td className="border border-black px-2 py-0.5 text-[8.5pt]">
                1 dari 2
              </td>
            </tr>
          </tbody>
        </table>

        {/* A. IDENTITAS JABATAN */}
        <section className="mb-5">
          <h2 className="font-bold text-[10pt] mb-1.5 tracking-[0.01em]">
            A.&nbsp;&nbsp;IDENTITAS JABATAN
          </h2>
          <table className="w-full text-[9.5pt] ml-4" style={{ width: "calc(100% - 1rem)" }}>
            <tbody>
              <tr>
                <td className="w-6 py-0.5 align-top">1</td>
                <td className="w-[34%] py-0.5 align-top">Nama Jabatan</td>
                <td className="w-4 py-0.5 text-center align-top">:</td>
                <td className="py-0.5">
                  <input
                    type="text"
                    value={data.identitas.nama_jabatan}
                    onChange={(e) => updateIdentitas("nama_jabatan", e.target.value)}
                    className="doc-edit w-full px-1 py-0 text-[9.5pt]"
                  />
                </td>
              </tr>
              <tr>
                <td className="py-0.5 align-top">2</td>
                <td className="py-0.5 align-top">Divisi</td>
                <td className="py-0.5 text-center align-top">:</td>
                <td className="py-0.5">
                  <input
                    type="text"
                    value={data.identitas.divisi}
                    onChange={(e) => updateIdentitas("divisi", e.target.value)}
                    className="doc-edit w-full px-1 py-0 text-[9.5pt]"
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
                  <input
                    type="text"
                    value={data.identitas.atasan_langsung}
                    onChange={(e) =>
                      updateIdentitas("atasan_langsung", e.target.value)
                    }
                    className="doc-edit w-full px-1 py-0 text-[9.5pt]"
                  />
                </td>
              </tr>
              <tr>
                <td />
                <td className="py-0.5 pl-4 align-top">b.&nbsp;&nbsp;Bawahan Langsung</td>
                <td className="py-0.5 text-center align-top">:</td>
                <td className="py-0.5">
                  <input
                    type="text"
                    value={data.identitas.bawahan_langsung}
                    onChange={(e) =>
                      updateIdentitas("bawahan_langsung", e.target.value)
                    }
                    className="doc-edit w-full px-1 py-0 text-[9.5pt]"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* B. RINGKASAN PEKERJAAN */}
        <section className="mb-5">
          <h2 className="font-bold text-[10pt] mb-1">
            B.&nbsp;&nbsp;RINGKASAN PEKERJAAN
          </h2>
          <div className="pl-4">
            <textarea
              rows={3}
              value={data.ringkasan_pekerjaan}
              onChange={(e) =>
                onChange({ ...data, ringkasan_pekerjaan: e.target.value })
              }
              placeholder="Bertanggung jawab melakukan ..."
              className="doc-edit w-full px-1.5 py-1 text-[9.5pt] text-justify leading-relaxed resize-y"
            />
          </div>
        </section>

        {/* C. TUGAS DAN TANGGUNG JAWAB */}
        <section className="mb-5">
          <h2 className="font-bold text-[10pt] mb-1.5">
            C.&nbsp;&nbsp;TUGAS DAN TANGGUNG JAWAB
          </h2>
          <table className="w-full border-collapse border border-black text-[9.2pt]">
            <thead>
              <tr>
                <th className="border border-black px-2 py-1.5 text-center font-bold w-[7%]">
                  NO
                </th>
                <th className="border border-black px-2.5 py-1.5 text-center font-bold w-[75%]">
                  TANGGUNG JAWAB
                </th>
                <th className="border border-black px-2 py-1.5 text-center font-bold w-[18%]">
                  KATEGORI
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Tugas Utama */}
              {(data.tugas_utama.length > 0 ? data.tugas_utama : [""]).map(
                (item, idx, arr) => (
                  <tr key={`tu-${idx}`} className="group">
                    <td className="border border-black px-2 py-1 align-top">
                      {tugasStart + idx}.
                    </td>
                    <td className="border border-black px-1.5 py-0.5 align-top relative">
                      <div className="flex items-start gap-1">
                        <textarea
                          rows={item.length > 88 ? 2 : 1}
                          value={item}
                          onChange={(e) => updateList("tugas_utama", idx, e.target.value)}
                          placeholder="Awali kata kerja aktif operasional..."
                          className="doc-edit flex-1 px-1 py-0.5 text-[9.2pt] leading-snug resize-y"
                        />
                        <button
                          type="button"
                          onClick={() => removeList("tugas_utama", idx)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity"
                          aria-label="Hapus baris"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    {idx === 0 && (
                      <td
                        rowSpan={arr.length}
                        className="border border-black px-2 py-1 text-center align-middle"
                      >
                        <div>Tugas Utama</div>
                        <button
                          type="button"
                          onClick={() => addList("tugas_utama")}
                          className="no-print mt-2 inline-flex items-center gap-0.5 text-[10px] text-blue-700 hover:underline font-medium"
                        >
                          <Plus className="w-3 h-3" /> Baris
                        </button>
                      </td>
                    )}
                  </tr>
                )
              )}

              {/* Administrasi */}
              {(data.administrasi.length > 0 ? data.administrasi : [""]).map(
                (item, idx, arr) => (
                  <tr key={`adm-${idx}`} className="group">
                    <td className="border border-black px-2 py-1 align-top">
                      {adminStart + idx}.
                    </td>
                    <td className="border border-black px-1.5 py-0.5 align-top">
                      <div className="flex items-start gap-1">
                        <textarea
                          rows={item.length > 88 ? 2 : 1}
                          value={item}
                          onChange={(e) => updateList("administrasi", idx, e.target.value)}
                          placeholder="Bertanggung jawab dalam ..."
                          className="doc-edit flex-1 px-1 py-0.5 text-[9.2pt] leading-snug resize-y"
                        />
                        <button
                          type="button"
                          onClick={() => removeList("administrasi", idx)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity"
                          aria-label="Hapus baris"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    {idx === 0 && (
                      <td
                        rowSpan={arr.length}
                        className="border border-black px-2 py-1 text-center align-middle"
                      >
                        <div>Administrasi</div>
                        <button
                          type="button"
                          onClick={() => addList("administrasi")}
                          className="no-print mt-2 inline-flex items-center gap-0.5 text-[10px] text-blue-700 hover:underline font-medium"
                        >
                          <Plus className="w-3 h-3" /> Baris
                        </button>
                      </td>
                    )}
                  </tr>
                )
              )}

              {/* Laporan */}
              {(data.laporan.length > 0 ? data.laporan : [""]).map(
                (item, idx, arr) => (
                  <tr key={`lap-${idx}`} className="group">
                    <td className="border border-black px-2 py-1 align-top">
                      {laporanStart + idx}.
                    </td>
                    <td className="border border-black px-1.5 py-0.5 align-top">
                      <div className="flex items-start gap-1">
                        <textarea
                          rows={item.length > 88 ? 2 : 1}
                          value={item}
                          onChange={(e) => updateList("laporan", idx, e.target.value)}
                          placeholder="Menyusun dan menyampaikan laporan..."
                          className="doc-edit flex-1 px-1 py-0.5 text-[9.2pt] leading-snug resize-y"
                        />
                        <button
                          type="button"
                          onClick={() => removeList("laporan", idx)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity"
                          aria-label="Hapus baris"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    {idx === 0 && (
                      <td
                        rowSpan={arr.length}
                        className="border border-black px-2 py-1 text-center align-middle"
                      >
                        <div>Laporan</div>
                        <button
                          type="button"
                          onClick={() => addList("laporan")}
                          className="no-print mt-2 inline-flex items-center gap-0.5 text-[10px] text-blue-700 hover:underline font-medium"
                        >
                          <Plus className="w-3 h-3" /> Baris
                        </button>
                      </td>
                    )}
                  </tr>
                )
              )}
            </tbody>
          </table>
        </section>

        {/* D. WEWENANG (Leader ke atas only) */}
        {isLeader && (
          <section className="mb-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-bold text-[10pt]">
                D.&nbsp;&nbsp;WEWENANG
              </h2>
              <button
                type="button"
                onClick={() => addList("wewenang")}
                className="no-print inline-flex items-center gap-1 text-[11px] text-blue-700 hover:underline font-medium"
              >
                <Plus className="w-3 h-3" /> Tambah Wewenang
              </button>
            </div>
            <div className="pl-5 space-y-1 text-[9.5pt]">
              {data.wewenang.length === 0 ? (
                <p className="text-slate-400 italic text-[9pt]">
                  Wewenang dituliskan untuk level leader ke atas.
                </p>
              ) : (
                data.wewenang.map((item, idx) => (
                  <div key={`wew-${idx}`} className="group flex items-start gap-2">
                    <span className="w-4 shrink-0 pt-0.5">{idx + 1}.</span>
                    <textarea
                      rows={item.length > 90 ? 2 : 1}
                      value={item}
                      onChange={(e) => updateList("wewenang", idx, e.target.value)}
                      className="doc-edit flex-1 px-1 py-0.5 text-[9.5pt] leading-snug resize-y"
                    />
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
        <section className="mb-8">
          <h2 className="font-bold text-[10pt] mb-1.5">
            {qualLetter}.&nbsp;&nbsp;KUALIFIKASI & KOMPETENSI
          </h2>
          <div className="pl-4 text-[9.5pt] space-y-1.5">
            {/* 1. Pendidikan */}
            <div className="grid grid-cols-[20px_165px_12px_1fr] items-start">
              <span>1.</span>
              <span>Pendidikan</span>
              <span>:</span>
              <input
                type="text"
                value={data.kualifikasi.pendidikan}
                onChange={(e) =>
                  onChange({
                    ...data,
                    kualifikasi: {
                      ...data.kualifikasi,
                      pendidikan: e.target.value,
                    },
                  })
                }
                className="doc-edit w-full px-1 py-0 text-[9.5pt]"
              />
            </div>

            {/* 2. Pengalaman */}
            <div className="grid grid-cols-[20px_165px_12px_1fr] items-start">
              <span>2.</span>
              <span>Pengalaman</span>
              <span>:</span>
              <textarea
                rows={data.kualifikasi.pengalaman.length > 70 ? 2 : 1}
                value={data.kualifikasi.pengalaman}
                onChange={(e) =>
                  onChange({
                    ...data,
                    kualifikasi: {
                      ...data.kualifikasi,
                      pengalaman: e.target.value,
                    },
                  })
                }
                className="doc-edit w-full px-1 py-0 text-[9.5pt] resize-y"
              />
            </div>

            {/* 3. Standar Fisik & Mental */}
            <div>
              <div className="grid grid-cols-[20px_165px_12px_1fr]">
                <span>3.</span>
                <span>Standar Fisik & Mental</span>
                <span>:</span>
                <span />
              </div>
              <div className="pl-9 mt-0.5 flex items-center gap-2">
                <span className="text-[8pt]">●</span>
                <input
                  type="text"
                  value={data.kualifikasi.standar_fisik_mental}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      kualifikasi: {
                        ...data.kualifikasi,
                        standar_fisik_mental: e.target.value,
                      },
                    })
                  }
                  className="doc-edit flex-1 px-1 py-0 text-[9.5pt]"
                />
              </div>
            </div>

            {/* 4. Soft Skill */}
            <div>
              <div className="flex items-center justify-between">
                <div className="grid grid-cols-[20px_165px_12px_1fr]">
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
                  className="no-print text-[11px] text-blue-700 hover:underline font-medium inline-flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" /> Tambah
                </button>
              </div>
              <div className="pl-9 mt-1 space-y-1">
                {data.kualifikasi.soft_skill.map((skill, idx) => (
                  <div key={`ss-${idx}`} className="group flex items-center gap-2">
                    <span className="text-[8pt]">●</span>
                    <input
                      type="text"
                      value={skill}
                      onChange={(e) => {
                        const next = [...data.kualifikasi.soft_skill];
                        next[idx] = e.target.value;
                        onChange({
                          ...data,
                          kualifikasi: { ...data.kualifikasi, soft_skill: next },
                        });
                      }}
                      className="doc-edit flex-1 px-1 py-0 text-[9.5pt]"
                    />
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
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-rose-600"
                      aria-label="Hapus soft skill"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Hard Skill */}
            <div>
              <div className="flex items-center justify-between">
                <div className="grid grid-cols-[20px_165px_12px_1fr]">
                  <span>5.</span>
                  <span className="italic">Hard Skill</span>
                  <span>:</span>
                  <span />
                </div>
                <div className="no-print flex items-center gap-2.5">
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
              <div className="pl-9 mt-1 space-y-1">
                {data.kualifikasi.hard_skill.map((skill, idx) => (
                  <div key={`hs-${idx}`} className="group flex items-start gap-2">
                    <span className="text-[8pt] pt-1">●</span>
                    <textarea
                      rows={skill.length > 75 ? 2 : 1}
                      value={skill}
                      onChange={(e) => {
                        const next = [...data.kualifikasi.hard_skill];
                        next[idx] = e.target.value;
                        onChange({
                          ...data,
                          kualifikasi: { ...data.kualifikasi, hard_skill: next },
                        });
                      }}
                      className="doc-edit flex-1 px-1 py-0 text-[9.5pt] leading-snug resize-y"
                    />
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
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-400 hover:text-rose-600"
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

        {/* SIGNATURE BLOCK (Exact order: Label -> Italic Role -> Space -> Plain Name) */}
        <section className="pt-4">
          <table className="w-full text-[9.5pt]">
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
  );
}

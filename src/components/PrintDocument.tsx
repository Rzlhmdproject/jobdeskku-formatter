"use client";

import React from "react";
import type { ApprovalConfig, JobdeskData, LevelJabatan } from "@/types/jobdesk";

interface PrintDocumentProps {
  data: JobdeskData | null;
  levelJabatan: LevelJabatan;
  approval: ApprovalConfig;
  font?: "Arial" | "Calibri" | "Times New Roman";
}

export function PrintDocument({
  data,
  levelJabatan,
  approval,
  font = "Arial",
}: PrintDocumentProps) {
  if (!data) return null;

  const isLeader = levelJabatan === "Leader ke atas" && data.wewenang.length > 0;
  const kualifikasiNumber = isLeader ? "5" : "4";

  const tugasStart = 1;
  const adminStart = tugasStart + Math.max(data.tugas_utama.length, 1);
  const laporanStart = adminStart + Math.max(data.administrasi.length, 1);

  const fontFamily =
    font === "Times New Roman"
      ? '"Times New Roman", Times, serif'
      : font === "Calibri"
        ? 'Calibri, "Segoe UI", Arial, sans-serif'
        : "Arial, Helvetica, sans-serif";

  return (
    <div
      className="print-only hidden print-doc text-[#0F172A] bg-white"
      style={{ fontFamily, fontSize: "10pt", lineHeight: 1.4 }}
    >
      {/* Formal Corporate Header */}
      <table className="w-full border border-[#1E293B] mb-5">
        <tbody>
          <tr>
            <td className="border border-[#1E293B] px-3 py-2.5 w-[62%] align-middle">
              <div className="text-[12pt] font-bold tracking-tight uppercase text-[#0F172A]">
                {data.identitas.badan_usaha || "PERUSAHAAN"}
              </div>
              <div className="text-[8.5pt] font-semibold tracking-wider text-[#475569] mt-0.5">
                DESKRIPSI JABATAN (JOB DESCRIPTION)
              </div>
            </td>
            <td className="border border-[#1E293B] px-3 py-2.5 w-[38%] bg-[#F8FAFC] align-middle text-[8.5pt]">
              <div>
                <span className="font-bold text-[#475569]">No. Dokumen: </span>
                <span className="font-bold text-[#0F172A]">
                  {data.identitas.nomor_dokumen || "-"}
                </span>
              </div>
              <div className="mt-0.5">
                <span className="font-bold text-[#475569]">Level: </span>
                <span>{levelJabatan}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* 1. IDENTITAS JABATAN */}
      <h2 className="text-[10.5pt] font-bold text-[#0F172A] mb-1.5 uppercase">
        1. Identitas Jabatan
      </h2>
      <table className="w-full border border-[#1E293B] mb-4 text-[9.5pt]">
        <tbody>
          <tr>
            <td className="border border-[#CBD5E1] border-r-[#1E293B] px-2 py-1.5 text-center font-bold w-[6%]">
              1.
            </td>
            <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold bg-[#F8FAFC] w-[32%]">
              Nama Jabatan
            </td>
            <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold w-[62%]">
              {data.identitas.nama_jabatan || "-"}
            </td>
          </tr>
          <tr>
            <td className="border border-[#CBD5E1] border-r-[#1E293B] px-2 py-1.5 text-center font-bold">
              2.
            </td>
            <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold bg-[#F8FAFC]">
              Divisi
            </td>
            <td className="border border-[#CBD5E1] px-2.5 py-1.5">
              {data.identitas.divisi || "-"}
            </td>
          </tr>
          <tr>
            <td
              rowSpan={2}
              className="border border-[#CBD5E1] border-r-[#1E293B] px-2 py-1.5 text-center font-bold align-middle"
            >
              3.
            </td>
            <td
              rowSpan={2}
              className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold bg-[#F8FAFC] align-middle"
            >
              Kedudukan Dalam Organisasi
            </td>
            <td className="border border-[#CBD5E1] px-2.5 py-1.5">
              <strong>Atasan Langsung:</strong>{" "}
              {data.identitas.atasan_langsung || "-"}
            </td>
          </tr>
          <tr>
            <td className="border border-[#CBD5E1] px-2.5 py-1.5">
              <strong>Bawahan Langsung:</strong>{" "}
              {data.identitas.bawahan_langsung || "-"}
            </td>
          </tr>
        </tbody>
      </table>

      {/* 2. RINGKASAN PEKERJAAN */}
      <div className="print-avoid-break mb-4">
        <h2 className="text-[10.5pt] font-bold text-[#0F172A] mb-1.5 uppercase">
          2. Ringkasan Pekerjaan
        </h2>
        <div className="border border-[#1E293B] px-3 py-2.5 text-[9.5pt] text-justify leading-relaxed">
          {data.ringkasan_pekerjaan || "-"}
        </div>
      </div>

      {/* 3. TUGAS DAN TANGGUNG JAWAB */}
      <h2 className="text-[10.5pt] font-bold text-[#0F172A] mb-1.5 uppercase">
        3. Tugas dan Tanggung Jawab
      </h2>
      <table className="w-full border border-[#1E293B] mb-4 text-[9pt]">
        <thead>
          <tr className="bg-[#0F172A] text-white">
            <th className="border border-[#1E293B] px-2 py-1.5 text-center w-[7%]">
              NO
            </th>
            <th className="border border-[#1E293B] px-2.5 py-1.5 text-center w-[71%]">
              TANGGUNG JAWAB
            </th>
            <th className="border border-[#1E293B] px-2.5 py-1.5 text-center w-[22%]">
              KATEGORI
            </th>
          </tr>
        </thead>
        <tbody>
          {(data.tugas_utama.length > 0 ? data.tugas_utama : ["-"]).map(
            (item, idx, arr) => (
              <tr key={`p-tu-${idx}`}>
                <td className="border border-[#CBD5E1] px-2 py-1.5 text-center align-top">
                  {tugasStart + idx}
                </td>
                <td className="border border-[#CBD5E1] px-2.5 py-1.5 align-top">
                  {item}
                </td>
                {idx === 0 && (
                  <td
                    rowSpan={arr.length}
                    className="border border-[#CBD5E1] px-2.5 py-1.5 text-center font-bold bg-[#F1F5F9] align-middle"
                  >
                    Tugas Utama
                  </td>
                )}
              </tr>
            )
          )}

          {(data.administrasi.length > 0 ? data.administrasi : ["-"]).map(
            (item, idx, arr) => (
              <tr key={`p-adm-${idx}`}>
                <td className="border border-[#CBD5E1] px-2 py-1.5 text-center align-top">
                  {adminStart + idx}
                </td>
                <td className="border border-[#CBD5E1] px-2.5 py-1.5 align-top">
                  {item}
                </td>
                {idx === 0 && (
                  <td
                    rowSpan={arr.length}
                    className="border border-[#CBD5E1] px-2.5 py-1.5 text-center font-bold bg-[#F1F5F9] align-middle"
                  >
                    Administrasi
                  </td>
                )}
              </tr>
            )
          )}

          {(data.laporan.length > 0 ? data.laporan : ["-"]).map(
            (item, idx, arr) => (
              <tr key={`p-lap-${idx}`}>
                <td className="border border-[#CBD5E1] px-2 py-1.5 text-center align-top">
                  {laporanStart + idx}
                </td>
                <td className="border border-[#CBD5E1] px-2.5 py-1.5 align-top">
                  {item}
                </td>
                {idx === 0 && (
                  <td
                    rowSpan={arr.length}
                    className="border border-[#CBD5E1] px-2.5 py-1.5 text-center font-bold bg-[#F1F5F9] align-middle"
                  >
                    Laporan
                  </td>
                )}
              </tr>
            )
          )}
        </tbody>
      </table>

      {/* 4. WEWENANG (Leader ke atas only) */}
      {isLeader && (
        <div className="print-avoid-break mb-4">
          <h2 className="text-[10.5pt] font-bold text-[#0F172A] mb-1.5 uppercase">
            4. Wewenang
          </h2>
          <table className="w-full border border-[#1E293B] text-[9pt]">
            <thead>
              <tr className="bg-[#0F172A] text-white">
                <th className="border border-[#1E293B] px-2 py-1.5 text-center w-[7%]">
                  NO
                </th>
                <th className="border border-[#1E293B] px-2.5 py-1.5 text-center w-[93%]">
                  URAIAN WEWENANG
                </th>
              </tr>
            </thead>
            <tbody>
              {data.wewenang.map((item, idx) => (
                <tr key={`p-wew-${idx}`}>
                  <td className="border border-[#CBD5E1] px-2 py-1.5 text-center align-top">
                    {idx + 1}
                  </td>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5">
                    {item}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. KUALIFIKASI & KOMPETENSI */}
      <div className="print-avoid-break mb-6">
        <h2 className="text-[10.5pt] font-bold text-[#0F172A] mb-1.5 uppercase">
          {kualifikasiNumber}. Kualifikasi & Kompetensi
        </h2>
        <table className="w-full border border-[#1E293B] text-[9pt]">
          <tbody>
            <tr>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold bg-[#F8FAFC] w-[30%]">
                Pendidikan
              </td>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5 w-[70%]">
                {data.kualifikasi.pendidikan || "-"}
              </td>
            </tr>
            <tr>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold bg-[#F8FAFC]">
                Pengalaman
              </td>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5">
                {data.kualifikasi.pengalaman || "-"}
              </td>
            </tr>
            <tr>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold bg-[#F8FAFC]">
                Standar Fisik & Mental
              </td>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5">
                {data.kualifikasi.standar_fisik_mental || "Sehat jasmani dan rohani"}
              </td>
            </tr>
            <tr>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold bg-[#F8FAFC] align-top">
                Soft Skill
              </td>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5">
                <ul className="list-disc pl-4 space-y-0.5">
                  {data.kualifikasi.soft_skill.map((s, i) => (
                    <li key={`p-soft-${i}`}>{s}</li>
                  ))}
                </ul>
              </td>
            </tr>
            <tr>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold bg-[#F8FAFC] align-top">
                Hard Skill
              </td>
              <td className="border border-[#CBD5E1] px-2.5 py-1.5">
                <ul className="list-disc pl-4 space-y-0.5">
                  {data.kualifikasi.hard_skill.map((s, i) => (
                    <li key={`p-hard-${i}`}>{s}</li>
                  ))}
                </ul>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 6. PENGESAHAN / TANDA TANGAN */}
      <div className="print-avoid-break">
        <div className="text-[9.5pt] font-bold text-[#0F172A] mb-3 uppercase">
          Pengesahan Dokumen
        </div>
        <table className="w-full text-[9.5pt]">
          <tbody>
            <tr>
              <td className="w-1/2 text-center align-top px-4">
                <div>{approval.left.label}</div>
                <div className="h-16" />
                <div className="font-bold underline">{approval.left.name}</div>
                <div className="text-[8.5pt] text-[#475569]">
                  {approval.left.role}
                </div>
              </td>
              <td className="w-1/2 text-center align-top px-4">
                <div>{approval.right.label}</div>
                <div className="h-16" />
                <div className="font-bold underline">{approval.right.name}</div>
                <div className="text-[8.5pt] text-[#475569]">
                  {approval.right.role}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

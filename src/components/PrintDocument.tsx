"use client";

import React from "react";
import type {
  ApprovalConfig,
  ExportFont,
  JobdeskData,
  JobdeskMetadata,
} from "@/types/jobdesk";
import { ItalicText } from "@/components/ItalicText";

interface PrintDocumentProps {
  data: JobdeskData | null;
  metadata: JobdeskMetadata;
  approval: ApprovalConfig;
  font?: ExportFont;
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

export function PrintDocument({
  data,
  metadata,
  approval,
  font = "Arial Narrow",
}: PrintDocumentProps) {
  if (!data) return null;

  const isLeader =
    metadata.levelJabatan === "Leader ke atas" && data.wewenang.length > 0;
  const qualLetter = isLeader ? "E" : "D";

  const tugasStart = 1;
  const adminStart = tugasStart + Math.max(data.tugas_utama.length, 1);
  const laporanStart = adminStart + Math.max(data.administrasi.length, 1);
  const fontFamily = getFontStack(font);

  return (
    <div
      className="print-only hidden print-doc text-black bg-white"
      style={{ fontFamily, fontSize: "12pt", lineHeight: 1.32 }}
    >
      {/* 4x4 CORPORATE HEADER */}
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
                  alt="Logo"
                  className="max-h-14 max-w-[96px] mx-auto object-contain"
                />
              ) : (
                "Logo"
              )}
            </td>
            <td
              rowSpan={2}
              className="border border-black w-[46%] text-center align-middle font-bold px-2 py-1"
            >
              {data.identitas.badan_usaha || metadata.badanUsaha || "Nama badan Usaha"}
            </td>
            <td className="border border-black w-[17%] px-2 py-0.5">Nomor</td>
            <td className="border border-black w-[17%] px-2 py-0.5 break-all">
              {data.identitas.nomor_dokumen || metadata.nomorDokumen || "000/JD-..."}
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
            <td className="border border-black px-2 py-0.5">1 dari 1</td>
          </tr>
        </tbody>
      </table>

      {/* A. IDENTITAS JABATAN */}
      <h2 className="font-bold mb-1">A.&nbsp;&nbsp;IDENTITAS JABATAN</h2>
      <table className="w-full mb-4 ml-4" style={{ width: "calc(100% - 1rem)" }}>
        <tbody>
          <tr>
            <td className="w-6 py-0.5 align-top">1</td>
            <td className="w-[34%] py-0.5 align-top">Nama Jabatan</td>
            <td className="w-4 text-center py-0.5 align-top">:</td>
            <td className="py-0.5">
              <ItalicText text={data.identitas.nama_jabatan || "-"} />
            </td>
          </tr>
          <tr>
            <td className="py-0.5 align-top">2</td>
            <td className="py-0.5 align-top">Divisi</td>
            <td className="text-center py-0.5 align-top">:</td>
            <td className="py-0.5">
              <ItalicText text={data.identitas.divisi || "-"} />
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
            <td className="pl-4 py-0.5 align-top">a.&nbsp;&nbsp;Atasan Langsung</td>
            <td className="text-center py-0.5 align-top">:</td>
            <td className="py-0.5">
              <ItalicText text={data.identitas.atasan_langsung || "-"} />
            </td>
          </tr>
          <tr>
            <td />
            <td className="pl-4 py-0.5 align-top">b.&nbsp;&nbsp;Bawahan Langsung</td>
            <td className="text-center py-0.5 align-top">:</td>
            <td className="py-0.5">
              <ItalicText text={data.identitas.bawahan_langsung || "-"} />
            </td>
          </tr>
        </tbody>
      </table>

      {/* B. RINGKASAN PEKERJAAN */}
      <div className="print-avoid-break mb-4">
        <h2 className="font-bold mb-1">B.&nbsp;&nbsp;RINGKASAN PEKERJAAN</h2>
        <p className="pl-4 text-justify leading-[1.35]">
          <ItalicText text={data.ringkasan_pekerjaan || "-"} />
        </p>
      </div>

      {/* C. TUGAS DAN TANGGUNG JAWAB */}
      <h2 className="font-bold mb-1">C.&nbsp;&nbsp;TUGAS DAN TANGGUNG JAWAB</h2>
      <table className="w-full table-fixed border-collapse border border-black mb-4">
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
          {(data.tugas_utama.length > 0 ? data.tugas_utama : [""]).map(
            (item, idx, arr) => (
              <tr key={`ptu-${idx}`}>
                <td className="border border-black px-1.5 py-1 align-top">
                  {tugasStart + idx}.
                </td>
                <td className="border border-black px-2 py-1 align-top text-justify">
                  <ItalicText text={item} />
                </td>
                {idx === 0 && (
                  <td
                    rowSpan={arr.length}
                    className="border border-black px-1.5 py-1 text-center align-middle"
                  >
                    Tugas Utama
                  </td>
                )}
              </tr>
            )
          )}
          {(data.administrasi.length > 0 ? data.administrasi : [""]).map(
            (item, idx, arr) => (
              <tr key={`padm-${idx}`}>
                <td className="border border-black px-1.5 py-1 align-top">
                  {adminStart + idx}.
                </td>
                <td className="border border-black px-2 py-1 align-top text-justify">
                  <ItalicText text={item} />
                </td>
                {idx === 0 && (
                  <td
                    rowSpan={arr.length}
                    className="border border-black px-1.5 py-1 text-center align-middle"
                  >
                    Administrasi
                  </td>
                )}
              </tr>
            )
          )}
          {(data.laporan.length > 0 ? data.laporan : [""]).map(
            (item, idx, arr) => (
              <tr key={`plap-${idx}`}>
                <td className="border border-black px-1.5 py-1 align-top">
                  {laporanStart + idx}.
                </td>
                <td className="border border-black px-2 py-1 align-top text-justify">
                  <ItalicText text={item} />
                </td>
                {idx === 0 && (
                  <td
                    rowSpan={arr.length}
                    className="border border-black px-1.5 py-1 text-center align-middle"
                  >
                    Laporan
                  </td>
                )}
              </tr>
            )
          )}
        </tbody>
      </table>

      {/* D. WEWENANG */}
      {isLeader && (
        <div className="print-avoid-break mb-4">
          <h2 className="font-bold mb-1">D.&nbsp;&nbsp;WEWENANG</h2>
          <ol className="pl-9 list-decimal space-y-0.5 text-justify">
            {data.wewenang.map((w, idx) => (
              <li key={`pwew-${idx}`}>
                <ItalicText text={w} />
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* E. KUALIFIKASI & KOMPETENSI */}
      <div className="print-avoid-break mb-6">
        <h2 className="font-bold mb-1">
          {qualLetter}.&nbsp;&nbsp;KUALIFIKASI & KOMPETENSI
        </h2>
        <div className="pl-4 space-y-1">
          <div className="grid grid-cols-[24px_185px_14px_1fr]">
            <span>1.</span>
            <span>Pendidikan</span>
            <span>:</span>
            <span>
              <ItalicText text={data.kualifikasi.pendidikan || "-"} />
            </span>
          </div>
          <div className="grid grid-cols-[24px_185px_14px_1fr]">
            <span>2.</span>
            <span>Pengalaman</span>
            <span>:</span>
            <span>
              <ItalicText text={data.kualifikasi.pengalaman || "-"} />
            </span>
          </div>
          <div>
            <div className="grid grid-cols-[24px_185px_14px_1fr]">
              <span>3.</span>
              <span>Standar Fisik & Mental</span>
              <span>:</span>
              <span />
            </div>
            <div className="pl-9 mt-0.5 flex items-start gap-2">
              <span className="text-[9pt] pt-0.5">●</span>
              <span>
                {data.kualifikasi.standar_fisik_mental || "Sehat jasmani dan rohani"}
              </span>
            </div>
          </div>
          <div>
            <div className="grid grid-cols-[24px_185px_14px_1fr]">
              <span>4.</span>
              <span className="italic">Soft Skill</span>
              <span>:</span>
              <span />
            </div>
            <div className="pl-9 mt-0.5 space-y-0.5">
              {data.kualifikasi.soft_skill.map((s, i) => (
                <div key={`pss-${i}`} className="flex items-start gap-2">
                  <span className="text-[9pt] pt-0.5">●</span>
                  <ItalicText text={s} />
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="grid grid-cols-[24px_185px_14px_1fr]">
              <span>5.</span>
              <span className="italic">Hard Skill</span>
              <span>:</span>
              <span />
            </div>
            <div className="pl-9 mt-0.5 space-y-0.5">
              {data.kualifikasi.hard_skill.map((s, i) => (
                <div key={`phs-${i}`} className="flex items-start gap-2">
                  <span className="text-[9pt] pt-0.5">●</span>
                  <ItalicText text={s} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SIGNATURE BLOCK */}
      <div className="print-avoid-break pt-2">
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
      </div>
    </div>
  );
}

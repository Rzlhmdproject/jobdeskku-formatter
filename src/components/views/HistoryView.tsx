"use client";

import React from "react";
import { FileText, Trash2, ArrowUpRight } from "lucide-react";
import type { HistoryItem } from "@/types/jobdesk";

interface HistoryViewProps {
  items: HistoryItem[];
  onOpen: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryView({
  items,
  onOpen,
  onDelete,
  onClearAll,
}: HistoryViewProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-slate-900">
            Riwayat Dokumen
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Dokumen yang pernah Anda susun tersimpan secara lokal di browser ini.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="btn-secondary h-8 px-3 rounded-md text-[12px] font-medium text-rose-700 border-rose-200 hover:bg-rose-50"
          >
            Hapus Semua
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="ui-card rounded-lg p-12 text-center">
          <FileText className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
          <h3 className="text-[14px] font-semibold text-slate-900">
            Belum ada riwayat dokumen
          </h3>
          <p className="text-[12.5px] text-slate-500 mt-1">
            Setiap dokumen yang Anda generate atau simpan akan otomatis tercatat di sini.
          </p>
        </div>
      ) : (
        <div className="ui-card rounded-lg overflow-hidden">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-slate-50 border-b border-[#E4E6EB] text-[11.5px] font-semibold text-slate-600 uppercase tracking-wide">
                <th className="py-2.5 px-4">Posisi</th>
                <th className="py-2.5 px-4 hidden sm:table-cell">Nomor</th>
                <th className="py-2.5 px-4 hidden md:table-cell">Badan Usaha</th>
                <th className="py-2.5 px-4 hidden sm:table-cell">Diperbarui</th>
                <th className="py-2.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {item.metadata.namaPosisi || "Tanpa Nama Posisi"}
                    <div className="text-[11px] font-normal text-slate-500">
                      {item.metadata.levelJabatan}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 hidden sm:table-cell tabular-nums">
                    {item.metadata.nomorDokumen || "-"}
                  </td>
                  <td className="py-3 px-4 text-slate-600 hidden md:table-cell">
                    {item.metadata.badanUsaha || "-"}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[12px] hidden sm:table-cell tabular-nums">
                    {new Date(item.updatedAt).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        aria-label="Hapus riwayat"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpen(item)}
                        className="btn-secondary h-7 px-2.5 rounded text-[12px] font-medium inline-flex items-center gap-1"
                      >
                        Buka
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

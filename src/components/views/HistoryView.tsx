"use client";

import React from "react";
import { FileText, Trash2, ArrowUpRight, Clock } from "lucide-react";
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-white">
            Riwayat Dokumen
          </h1>
          <p className="text-[13.5px] text-[#94A3B8] mt-1">
            Dokumen yang pernah Anda susun tersimpan secara lokal di browser.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="px-4 h-9 rounded-full text-[12px] font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-400/25 transition-colors"
          >
            Hapus Semua
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="glass-card rounded-[24px] p-12 text-center">
          <Clock className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <h3 className="text-[16px] font-semibold text-white">
            Belum ada riwayat dokumen
          </h3>
          <p className="text-[13px] text-[#94A3B8] mt-1">
            Setiap dokumen yang Anda generate atau simpan akan otomatis muncul di sini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-card rounded-[20px] p-4 flex flex-col justify-between gap-3 hover:border-blue-400/35 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4 text-[#4F8CFF]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[14px] font-semibold text-white truncate">
                        {item.metadata.namaPosisi || "Tanpa Nama Posisi"}
                      </h3>
                      <p className="text-[11.5px] text-[#94A3B8] truncate">
                        {item.metadata.badanUsaha || "-"}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-white/10 text-slate-200 whitespace-nowrap">
                    {item.metadata.levelJabatan === "Leader ke atas"
                      ? "Leader"
                      : "Staff"}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-[#94A3B8]">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10">
                    No: {item.metadata.nomorDokumen || "-"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10">
                    {item.data.tugas_utama.length} Tugas •{" "}
                    {item.data.administrasi.length} Admin •{" "}
                    {item.data.laporan.length} Laporan
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-[11px] text-slate-400">
                  {new Date(item.updatedAt).toLocaleString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    className="p-2 rounded-full text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    aria-label="Hapus riwayat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    className="inline-flex items-center gap-1 px-3 h-8 rounded-full text-[12px] font-medium bg-blue-500/20 hover:bg-blue-500/30 text-blue-100 border border-blue-400/30 transition-colors"
                  >
                    Buka
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

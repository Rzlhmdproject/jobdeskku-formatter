"use client";

import React, { useMemo, useState } from "react";
import {
  FileText,
  Trash2,
  ArrowUpRight,
  Search,
  Copy,
  Download,
} from "lucide-react";
import type { HistoryItem } from "@/types/jobdesk";

interface HistoryViewProps {
  items: HistoryItem[];
  onOpen: (item: HistoryItem) => void;
  onDuplicate: (item: HistoryItem) => void;
  onDownload: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryView({
  items,
  onOpen,
  onDuplicate,
  onDownload,
  onDelete,
  onClearAll,
}: HistoryViewProps) {
  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchLevel =
        levelFilter === "all" || item.metadata.levelJabatan === levelFilter;
      if (!matchLevel) return false;
      if (!q) return true;
      return (
        item.metadata.namaPosisi.toLowerCase().includes(q) ||
        item.metadata.nomorDokumen.toLowerCase().includes(q) ||
        item.metadata.badanUsaha.toLowerCase().includes(q)
      );
    });
  }, [items, query, levelFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-bold tracking-tight text-[#F7F5EE]">
            Riwayat Dokumen
          </h2>
          <p className="text-[13px] text-[#D8D3C6]/75 mt-0.5">
            {items.length} dokumen tersimpan secara lokal di browser ini.
          </p>
        </div>
        {items.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="h-9 px-3.5 rounded-full text-[12px] font-semibold bg-rose-500/85 text-white hover:bg-rose-500"
                >
                  Ya, Hapus Semua
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="btn-secondary h-9 px-3.5 rounded-full text-[12px] font-medium"
                >
                  Batal
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="btn-secondary h-9 px-4 rounded-full text-[12px] font-medium text-rose-200 border-rose-300/30 hover:bg-rose-500/20"
              >
                Hapus Semua
              </button>
            )}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#D8D3C6]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama posisi, nomor dokumen, atau badan usaha..."
              className="glass-field w-full h-10 rounded-full pl-10 pr-4 text-[13px]"
            />
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="glass-field h-10 rounded-full px-4 text-[13px] sm:w-[200px]"
          >
            <option value="all" className="bg-[#2A2622] text-white">
              Semua Level
            </option>
            <option value="Leader ke atas" className="bg-[#2A2622] text-white">
              Leader ke atas
            </option>
            <option value="Staff / Non-Leader" className="bg-[#2A2622] text-white">
              Staff / Non-Leader
            </option>
          </select>
        </div>
      )}

      {items.length === 0 ? (
        <div className="smoked-card rounded-[24px] p-12 text-center">
          <FileText className="w-8 h-8 text-[#D8D3C6]/60 mx-auto mb-3" />
          <h3 className="text-[15px] font-semibold text-[#F7F5EE]">
            Belum ada riwayat dokumen
          </h3>
          <p className="text-[13px] text-[#D8D3C6]/70 mt-1">
            Setiap dokumen yang Anda susun atau simpan akan otomatis muncul di sini.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="smoked-card rounded-[24px] p-10 text-center text-[13px] text-[#D8D3C6]/75">
          Tidak ada dokumen yang cocok dengan pencarian &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="smoked-card rounded-[22px] p-4 flex flex-col justify-between gap-3 hover:border-[#F7F5E8]/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold text-[#F7F5EE] truncate">
                    {item.metadata.namaPosisi || "Tanpa Nama Posisi"}
                  </h3>
                  <p className="text-[12px] text-[#D8D3C6]/75 truncate mt-0.5">
                    {item.metadata.badanUsaha || "-"} • {item.metadata.nomorDokumen || "-"}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/10 text-[#F7F5E8] whitespace-nowrap">
                  {item.metadata.levelJabatan === "Leader ke atas" ? "Leader+" : "Staff"}
                </span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-[11.5px] text-[#D8D3C6]/65 tabular-nums">
                  {new Date(item.updatedAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDownload(item)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#F7F5E8] flex items-center justify-center"
                    title="Download .DOCX"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(item)}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#F7F5E8] flex items-center justify-center"
                    title="Duplikasi"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {confirmDeleteId === item.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(item.id);
                        setConfirmDeleteId(null);
                      }}
                      className="h-8 px-2.5 rounded-full bg-rose-500/90 text-white text-[11px] font-semibold"
                    >
                      Hapus?
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-500/30 text-[#D8D3C6] hover:text-rose-200 flex items-center justify-center"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    className="ivory-pill h-8 px-3 rounded-full text-[12px] font-semibold inline-flex items-center gap-1"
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

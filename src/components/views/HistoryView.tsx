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
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-slate-900">
            Riwayat Dokumen
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            {items.length} dokumen tersimpan secara lokal di browser.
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
                  className="h-8 px-3 rounded-md text-[12px] font-semibold bg-rose-600 text-white hover:bg-rose-700"
                >
                  Ya, Hapus Semua
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="btn-secondary h-8 px-3 rounded-md text-[12px] font-medium"
                >
                  Batal
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="btn-secondary h-8 px-3 rounded-md text-[12px] font-medium text-rose-700 border-rose-200 hover:bg-rose-50"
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
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama posisi, nomor dokumen, atau badan usaha..."
              className="ui-input w-full h-9 rounded-md pl-9 pr-3 text-[13px]"
            />
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="ui-input h-9 rounded-md px-3 text-[13px] sm:w-[190px]"
          >
            <option value="all">Semua Level</option>
            <option value="Leader ke atas">Leader ke atas</option>
            <option value="Staff / Non-Leader">Staff / Non-Leader</option>
          </select>
        </div>
      )}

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
      ) : filtered.length === 0 ? (
        <div className="ui-card rounded-lg p-10 text-center text-[13px] text-slate-500">
          Tidak ada dokumen yang cocok dengan pencarian &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="ui-card rounded-lg overflow-x-auto">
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
              {filtered.map((item) => (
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
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onDownload(item)}
                        className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                        title="Download .DOCX"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate(item)}
                        className="p-1.5 rounded text-slate-500 hover:text-blue-700 hover:bg-blue-50"
                        title="Duplikasi sebagai draft baru"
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
                          className="h-7 px-2 rounded bg-rose-600 text-white text-[11px] font-medium"
                        >
                          Hapus?
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpen(item)}
                        className="btn-secondary h-7 px-2.5 rounded text-[12px] font-medium inline-flex items-center gap-1 ml-1"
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

"use client";

import React from "react";
import { Sparkles, Loader2, ChevronDown } from "lucide-react";
import type { JobdeskMetadata, LevelJabatan } from "@/types/jobdesk";

interface MetadataBarProps {
  metadata: JobdeskMetadata;
  onChange: (next: JobdeskMetadata) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function MetadataBar({
  metadata,
  onChange,
  onGenerate,
  isGenerating,
}: MetadataBarProps) {
  const update = <K extends keyof JobdeskMetadata>(
    key: K,
    value: JobdeskMetadata[K]
  ) => {
    onChange({ ...metadata, [key]: value });
  };

  return (
    <div className="glass-card rounded-[22px] p-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1.1fr_0.95fr_auto] gap-2.5 items-center">
        {/* 1. Nama Posisi */}
        <label className="block">
          <span className="sr-only">Nama Posisi</span>
          <input
            type="text"
            value={metadata.namaPosisi}
            onChange={(e) => update("namaPosisi", e.target.value)}
            placeholder="Nama Posisi (mis. E-Commerce Manager)"
            className="glass-input w-full h-11 rounded-full px-4 text-[13px]"
          />
        </label>

        {/* 2. Nomor Dokumen */}
        <label className="block">
          <span className="sr-only">Nomor Dokumen</span>
          <input
            type="text"
            value={metadata.nomorDokumen}
            onChange={(e) => update("nomorDokumen", e.target.value)}
            placeholder="No. Dokumen (OD/JD/...)"
            className="glass-input w-full h-11 rounded-full px-4 text-[13px]"
          />
        </label>

        {/* 3. Badan Usaha */}
        <label className="block">
          <span className="sr-only">Badan Usaha</span>
          <input
            type="text"
            value={metadata.badanUsaha}
            onChange={(e) => update("badanUsaha", e.target.value)}
            placeholder="Nama Badan Usaha"
            className="glass-input w-full h-11 rounded-full px-4 text-[13px]"
          />
        </label>

        {/* 4. Dropdown Level Jabatan */}
        <label className="relative block">
          <span className="sr-only">Level Jabatan</span>
          <select
            value={metadata.levelJabatan}
            onChange={(e) =>
              update("levelJabatan", e.target.value as LevelJabatan)
            }
            className="glass-input w-full h-11 rounded-full pl-4 pr-9 text-[13px] appearance-none cursor-pointer"
          >
            <option value="Staff / Non-Leader" className="bg-[#0E152B] text-white">
              Staff / Non-Leader
            </option>
            <option value="Leader ke atas" className="bg-[#0E152B] text-white">
              Leader ke atas
            </option>
          </select>
          <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
        </label>

        {/* 5. Generate Button */}
        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating}
          className="btn-primary-glow h-11 px-5 rounded-full text-[13px] font-semibold flex items-center justify-center gap-2 whitespace-nowrap sm:col-span-2 xl:col-span-1"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Menyusun...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Dokumen</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

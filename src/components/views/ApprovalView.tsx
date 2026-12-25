"use client";

import React from "react";
import { PenTool, RotateCcw } from "lucide-react";
import type { ApprovalConfig } from "@/types/jobdesk";
import { DEFAULT_APPROVAL_CONFIG } from "@/lib/constants";

interface ApprovalViewProps {
  approval: ApprovalConfig;
  onChange: (next: ApprovalConfig) => void;
  onReset: () => void;
}

export function ApprovalView({ approval, onChange, onReset }: ApprovalViewProps) {
  const updateSide = (
    side: "left" | "right",
    field: "label" | "role" | "name",
    value: string
  ) => {
    onChange({
      ...approval,
      [side]: {
        ...approval[side],
        [field]: value,
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-white">
            Pengesahan Dokumen
          </h1>
          <p className="text-[13.5px] text-[#94A3B8] mt-1">
            Atur nama dan jabatan penanda tangan yang otomatis tampil di ekspor .docx dan Print PDF.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full text-[12px] font-medium bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 border border-white/15 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Default
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Signatory */}
        <section className="glass-card rounded-[20px] p-5 space-y-3">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-[#4F8CFF]">
              <PenTool className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[14px] font-semibold text-white">
                Kolom Kiri (Diketahui oleh)
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                Default: {DEFAULT_APPROVAL_CONFIG.left.name}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Label Keterangan
            </label>
            <input
              type="text"
              value={approval.left.label}
              onChange={(e) => updateSide("left", "label", e.target.value)}
              className="glass-input w-full h-10 rounded-xl px-3.5 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Nama Lengkap Penanda Tangan
            </label>
            <input
              type="text"
              value={approval.left.name}
              onChange={(e) => updateSide("left", "name", e.target.value)}
              className="glass-input w-full h-10 rounded-xl px-3.5 text-[13px] font-medium"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Jabatan
            </label>
            <input
              type="text"
              value={approval.left.role}
              onChange={(e) => updateSide("left", "role", e.target.value)}
              className="glass-input w-full h-10 rounded-xl px-3.5 text-[13px]"
            />
          </div>
        </section>

        {/* Right Signatory */}
        <section className="glass-card rounded-[20px] p-5 space-y-3">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-[#4F8CFF]">
              <PenTool className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[14px] font-semibold text-white">
                Kolom Kanan (Disetujui oleh)
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                Default: {DEFAULT_APPROVAL_CONFIG.right.name}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Label Keterangan
            </label>
            <input
              type="text"
              value={approval.right.label}
              onChange={(e) => updateSide("right", "label", e.target.value)}
              className="glass-input w-full h-10 rounded-xl px-3.5 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Nama Lengkap Penanda Tangan
            </label>
            <input
              type="text"
              value={approval.right.name}
              onChange={(e) => updateSide("right", "name", e.target.value)}
              className="glass-input w-full h-10 rounded-xl px-3.5 text-[13px] font-medium"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#94A3B8] mb-1">
              Jabatan
            </label>
            <input
              type="text"
              value={approval.right.role}
              onChange={(e) => updateSide("right", "role", e.target.value)}
              className="glass-input w-full h-10 rounded-xl px-3.5 text-[13px]"
            />
          </div>
        </section>
      </div>

      {/* Live Preview of White Signature Block */}
      <section className="glass-card rounded-[20px] p-5">
        <h3 className="text-[12.5px] font-semibold text-[#94A3B8] mb-3">
          Pratinjau Blok Tanda Tangan Dokumen Resmi
        </h3>
        <div className="bg-white text-[#0F172A] rounded-2xl p-6 grid grid-cols-2 gap-6 text-center shadow-inner">
          <div>
            <div className="text-[13px] text-slate-600">{approval.left.label}</div>
            <div className="h-14" />
            <div className="text-[14px] font-bold underline">{approval.left.name}</div>
            <div className="text-[12px] text-slate-500 mt-0.5">{approval.left.role}</div>
          </div>
          <div>
            <div className="text-[13px] text-slate-600">{approval.right.label}</div>
            <div className="h-14" />
            <div className="text-[14px] font-bold underline">{approval.right.name}</div>
            <div className="text-[12px] text-slate-500 mt-0.5">{approval.right.role}</div>
          </div>
        </div>
      </section>
    </div>
  );
}

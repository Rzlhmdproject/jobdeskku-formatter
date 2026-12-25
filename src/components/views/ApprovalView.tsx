"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import type { ApprovalConfig, ExportFont } from "@/types/jobdesk";
import { DEFAULT_APPROVAL_CONFIG } from "@/lib/constants";

interface ApprovalViewProps {
  approval: ApprovalConfig;
  font?: ExportFont;
  onChange: (next: ApprovalConfig) => void;
  onReset: () => void;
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

export function ApprovalView({
  approval,
  font = "Arial Narrow",
  onChange,
  onReset,
}: ApprovalViewProps) {
  const updateSide = (
    side: "left" | "right",
    field: "label" | "role" | "name",
    value: string
  ) => {
    onChange({
      ...approval,
      [side]: { ...approval[side], [field]: value },
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-bold tracking-tight text-[#F7F5EE]">
            Pengesahan Dokumen
          </h2>
          <p className="text-[13px] text-[#D8D3C6]/75 mt-0.5">
            Atur nama dan jabatan penanda tangan untuk ekspor .DOCX dan Print PDF.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="btn-secondary h-9 px-4 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Default
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="smoked-card rounded-[24px] p-5 space-y-3">
          <h3 className="text-[14px] font-semibold text-[#F7F5EE]">
            Kolom Kiri (Default: {DEFAULT_APPROVAL_CONFIG.left.name})
          </h3>
          <div>
            <label className="block text-[11.5px] text-[#D8D3C6]/75 mb-1">
              Keterangan
            </label>
            <input
              type="text"
              value={approval.left.label}
              onChange={(e) => updateSide("left", "label", e.target.value)}
              className="glass-field w-full h-10 rounded-full px-4 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11.5px] text-[#D8D3C6]/75 mb-1">
              Jabatan (miring di bawah keterangan)
            </label>
            <input
              type="text"
              value={approval.left.role}
              onChange={(e) => updateSide("left", "role", e.target.value)}
              className="glass-field w-full h-10 rounded-full px-4 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11.5px] text-[#D8D3C6]/75 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={approval.left.name}
              onChange={(e) => updateSide("left", "name", e.target.value)}
              className="glass-field w-full h-10 rounded-full px-4 text-[13px]"
            />
          </div>
        </section>

        <section className="smoked-card rounded-[24px] p-5 space-y-3">
          <h3 className="text-[14px] font-semibold text-[#F7F5EE]">
            Kolom Kanan (Default: {DEFAULT_APPROVAL_CONFIG.right.name})
          </h3>
          <div>
            <label className="block text-[11.5px] text-[#D8D3C6]/75 mb-1">
              Keterangan
            </label>
            <input
              type="text"
              value={approval.right.label}
              onChange={(e) => updateSide("right", "label", e.target.value)}
              className="glass-field w-full h-10 rounded-full px-4 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11.5px] text-[#D8D3C6]/75 mb-1">
              Jabatan (miring di bawah keterangan)
            </label>
            <input
              type="text"
              value={approval.right.role}
              onChange={(e) => updateSide("right", "role", e.target.value)}
              className="glass-field w-full h-10 rounded-full px-4 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[11.5px] text-[#D8D3C6]/75 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={approval.right.name}
              onChange={(e) => updateSide("right", "name", e.target.value)}
              className="glass-field w-full h-10 rounded-full px-4 text-[13px]"
            />
          </div>
        </section>
      </div>

      {/* Signature Warm Ivory Live Preview Card */}
      <section className="ivory-card rounded-[24px] p-6">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-4">
          Pratinjau Dokumen Resmi ({font} · 12 pt)
        </div>
        <div
          className="grid grid-cols-2 gap-6 text-center text-black py-2"
          style={{ fontFamily: getFontStack(font), fontSize: "12pt" }}
        >
          <div>
            <div>{approval.left.label}</div>
            <div className="italic">{approval.left.role}</div>
            <div className="h-16" />
            <div>{approval.left.name}</div>
          </div>
          <div>
            <div>{approval.right.label}</div>
            <div className="italic">{approval.right.role}</div>
            <div className="h-16" />
            <div>{approval.right.name}</div>
          </div>
        </div>
      </section>
    </div>
  );
}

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
      [side]: {
        ...approval[side],
        [field]: value,
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-slate-900">
            Pengesahan Dokumen
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Atur nama dan jabatan penanda tangan sesuai blok pengesahan template perusahaan.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="btn-secondary h-8 px-3 rounded-md text-[12px] font-medium inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Default
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="ui-card rounded-lg p-5 space-y-3">
          <h2 className="text-[13.5px] font-semibold text-slate-900">
            Kolom Kiri (Default: {DEFAULT_APPROVAL_CONFIG.left.name})
          </h2>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Keterangan
            </label>
            <input
              type="text"
              value={approval.left.label}
              onChange={(e) => updateSide("left", "label", e.target.value)}
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Jabatan (tampil miring di bawah keterangan)
            </label>
            <input
              type="text"
              value={approval.left.role}
              onChange={(e) => updateSide("left", "role", e.target.value)}
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={approval.left.name}
              onChange={(e) => updateSide("left", "name", e.target.value)}
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
        </section>

        <section className="ui-card rounded-lg p-5 space-y-3">
          <h2 className="text-[13.5px] font-semibold text-slate-900">
            Kolom Kanan (Default: {DEFAULT_APPROVAL_CONFIG.right.name})
          </h2>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Keterangan
            </label>
            <input
              type="text"
              value={approval.right.label}
              onChange={(e) => updateSide("right", "label", e.target.value)}
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Jabatan (tampil miring di bawah keterangan)
            </label>
            <input
              type="text"
              value={approval.right.role}
              onChange={(e) => updateSide("right", "role", e.target.value)}
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-slate-700 mb-1">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={approval.right.name}
              onChange={(e) => updateSide("right", "name", e.target.value)}
              className="ui-input w-full h-9 rounded-md px-3 text-[13px]"
            />
          </div>
        </section>
      </div>

      {/* Exact template preview using active exportFont at 12pt */}
      <section className="ui-card rounded-lg p-6">
        <div className="text-[11.5px] font-semibold uppercase tracking-wider text-slate-500 mb-4">
          Pratinjau ({font} 12 pt)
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

"use client";

import React, { useState } from "react";
import { Building2, Plus, Trash2, Check } from "lucide-react";
import type { CompanyTemplate } from "@/types/jobdesk";

interface TemplatesViewProps {
  templates: CompanyTemplate[];
  onSaveTemplates: (items: CompanyTemplate[]) => void;
  onApplyTemplate: (template: CompanyTemplate) => void;
}

export function TemplatesView({
  templates,
  onSaveTemplates,
  onApplyTemplate,
}: TemplatesViewProps) {
  const [nama, setNama] = useState("");
  const [prefix, setPrefix] = useState("OD/JD/2026/");
  const [divisi, setDivisi] = useState("");
  const [atasan, setAtasan] = useState("Chief Executive Officer (CEO)");
  const [deskripsi, setDeskripsi] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    const next: CompanyTemplate = {
      id: `tpl-${Date.now()}`,
      namaBadanUsaha: nama.trim(),
      prefixNomor: prefix.trim() || "OD/JD/",
      defaultDivisi: divisi.trim() || "-",
      defaultAtasan: atasan.trim() || "Chief Executive Officer (CEO)",
      deskripsi: deskripsi.trim() || "Template entitas perusahaan.",
    };
    onSaveTemplates([next, ...templates]);
    setNama("");
    setDivisi("");
    setDeskripsi("");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-white">
          Template Perusahaan
        </h1>
        <p className="text-[13.5px] text-[#94A3B8] mt-1">
          Kelola preset badan usaha, prefix nomor dokumen, dan struktur atasan default.
        </p>
      </div>

      {/* Add form */}
      <form onSubmit={handleAdd} className="glass-card rounded-[20px] p-5 space-y-3">
        <h2 className="text-[14px] font-semibold text-white">
          Tambah Badan Usaha Baru
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama Badan Usaha (mis. PT Maju Bersama)"
            className="glass-input h-10 rounded-xl px-3.5 text-[13px]"
          />
          <input
            type="text"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder="Prefix Nomor (mis. OD/JD/MB/2026/)"
            className="glass-input h-10 rounded-xl px-3.5 text-[13px]"
          />
          <input
            type="text"
            value={divisi}
            onChange={(e) => setDivisi(e.target.value)}
            placeholder="Divisi Default"
            className="glass-input h-10 rounded-xl px-3.5 text-[13px]"
          />
          <input
            type="text"
            value={atasan}
            onChange={(e) => setAtasan(e.target.value)}
            placeholder="Atasan Langsung Default"
            className="glass-input h-10 rounded-xl px-3.5 text-[13px]"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Deskripsi singkat unit usaha (opsional)"
            className="glass-input flex-1 h-10 rounded-xl px-3.5 text-[13px]"
          />
          <button
            type="submit"
            className="btn-primary-glow h-10 px-5 rounded-full text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Simpan Template
          </button>
        </div>
      </form>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="glass-card rounded-[20px] p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-[#4F8CFF]">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[14px] font-semibold text-white">
                      {tpl.namaBadanUsaha}
                    </h3>
                    <p className="text-[11px] text-blue-300 font-medium">
                      {tpl.prefixNomor}001
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSaveTemplates(templates.filter((item) => item.id !== tpl.id))
                  }
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                  aria-label="Hapus template"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[12.5px] text-[#94A3B8] mt-2.5 leading-relaxed">
                {tpl.deskripsi}
              </p>
              <div className="mt-2.5 text-[11.5px] text-slate-300 space-y-0.5">
                <div>
                  <span className="text-slate-400">Divisi:</span>{" "}
                  {tpl.defaultDivisi}
                </div>
                <div>
                  <span className="text-slate-400">Atasan Default:</span>{" "}
                  {tpl.defaultAtasan}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onApplyTemplate(tpl)}
              className="w-full h-9 rounded-full text-[12px] font-medium bg-white/[0.08] hover:bg-blue-500/25 text-white border border-white/15 hover:border-blue-400/35 inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              Gunakan di Editor
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

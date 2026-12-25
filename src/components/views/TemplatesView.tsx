"use client";

import React, { useState } from "react";
import { Plus, Trash2, Building2 } from "lucide-react";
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
  const [prefix, setPrefix] = useState("001/JD-");
  const [divisi, setDivisi] = useState("");
  const [atasan, setAtasan] = useState("Chief Executive Officer (CEO)");
  const [deskripsi, setDeskripsi] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    const next: CompanyTemplate = {
      id: `tpl-${Date.now()}`,
      namaBadanUsaha: nama.trim(),
      prefixNomor: prefix.trim() || "000/JD-",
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
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-slate-900">
          Template Perusahaan
        </h1>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Simpan preset badan usaha, format nomor dokumen, dan struktur atasan default.
        </p>
      </div>

      <form onSubmit={handleAdd} className="ui-card rounded-lg p-5 space-y-3">
        <h2 className="text-[13.5px] font-semibold text-slate-900">
          Tambah Badan Usaha
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama Badan Usaha"
            className="ui-input h-9 rounded-md px-3 text-[13px]"
          />
          <input
            type="text"
            value={prefix}
            onChange={(e) => setPrefix(e.target.value)}
            placeholder="Prefix Nomor (mis. 001/JD-SMI/)"
            className="ui-input h-9 rounded-md px-3 text-[13px]"
          />
          <input
            type="text"
            value={divisi}
            onChange={(e) => setDivisi(e.target.value)}
            placeholder="Divisi Default"
            className="ui-input h-9 rounded-md px-3 text-[13px]"
          />
          <input
            type="text"
            value={atasan}
            onChange={(e) => setAtasan(e.target.value)}
            placeholder="Atasan Langsung Default"
            className="ui-input h-9 rounded-md px-3 text-[13px]"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Keterangan singkat (opsional)"
            className="ui-input flex-1 h-9 rounded-md px-3 text-[13px]"
          />
          <button
            type="submit"
            className="btn-primary h-9 px-4 rounded-md text-[13px] font-medium inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Simpan
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="ui-card rounded-lg p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-slate-900">
                      {tpl.namaBadanUsaha}
                    </h3>
                    <p className="text-[11.5px] text-slate-500 tabular-nums">
                      {tpl.prefixNomor}2026
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSaveTemplates(templates.filter((item) => item.id !== tpl.id))
                  }
                  className="p-1 text-slate-400 hover:text-rose-600"
                  aria-label="Hapus template"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[12.5px] text-slate-600 mt-2.5">{tpl.deskripsi}</p>
            </div>
            <button
              type="button"
              onClick={() => onApplyTemplate(tpl)}
              className="btn-secondary w-full h-8 rounded-md text-[12px] font-medium"
            >
              Terapkan ke Editor
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

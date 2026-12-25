"use client";

import React, { useRef, useState } from "react";
import { Plus, Trash2, Building2, ImagePlus, Pencil, X } from "lucide-react";
import type { CompanyTemplate } from "@/types/jobdesk";
import { compressImageToDataUrl } from "@/lib/textFormat";

interface TemplatesViewProps {
  templates: CompanyTemplate[];
  onSaveTemplates: (items: CompanyTemplate[]) => void;
  onApplyTemplate: (template: CompanyTemplate) => void;
  onNotify: (type: "success" | "error" | "info", text: string) => void;
}

export function TemplatesView({
  templates,
  onSaveTemplates,
  onApplyTemplate,
  onNotify,
}: TemplatesViewProps) {
  const logoRef = useRef<HTMLInputElement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [prefix, setPrefix] = useState("001/JD-");
  const [divisi, setDivisi] = useState("");
  const [atasan, setAtasan] = useState("Chief Executive Officer (CEO)");
  const [deskripsi, setDeskripsi] = useState("");
  const [logoDataUrl, setLogoDataUrl] = useState<string | undefined>(undefined);

  const resetForm = () => {
    setEditingId(null);
    setNama("");
    setPrefix("001/JD-");
    setDivisi("");
    setAtasan("Chief Executive Officer (CEO)");
    setDeskripsi("");
    setLogoDataUrl(undefined);
  };

  const startEdit = (tpl: CompanyTemplate) => {
    setEditingId(tpl.id);
    setNama(tpl.namaBadanUsaha);
    setPrefix(tpl.prefixNomor);
    setDivisi(tpl.defaultDivisi);
    setAtasan(tpl.defaultAtasan);
    setDeskripsi(tpl.deskripsi);
    setLogoDataUrl(tpl.logoDataUrl);
  };

  const handleLogo = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      onNotify("error", "File logo harus berupa gambar PNG/JPG.");
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file, 300);
      setLogoDataUrl(compressed);
    } catch (err) {
      onNotify(
        "error",
        err instanceof Error ? err.message : "Gagal memproses logo."
      );
    } finally {
      if (logoRef.current) logoRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;

    const record: CompanyTemplate = {
      id: editingId || `tpl-${Date.now()}`,
      namaBadanUsaha: nama.trim(),
      prefixNomor: prefix.trim() || "000/JD-",
      defaultDivisi: divisi.trim() || "-",
      defaultAtasan: atasan.trim() || "Chief Executive Officer (CEO)",
      deskripsi: deskripsi.trim() || "Template entitas perusahaan.",
      logoDataUrl,
    };

    if (editingId) {
      onSaveTemplates(
        templates.map((t) => (t.id === editingId ? record : t))
      );
      onNotify("success", `Template "${record.namaBadanUsaha}" diperbarui.`);
    } else {
      onSaveTemplates([record, ...templates]);
      onNotify("success", `Template "${record.namaBadanUsaha}" disimpan.`);
    }
    resetForm();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-slate-900">
          Template Perusahaan
        </h1>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Kelola badan usaha, logo header otomatis, prefix nomor dokumen, dan struktur atasan default.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="ui-card rounded-lg p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13.5px] font-semibold text-slate-900">
            {editingId ? "Edit Template Badan Usaha" : "Tambah Badan Usaha"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-[12px] text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Batal Edit
            </button>
          )}
        </div>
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
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
          <input
            type="text"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Keterangan singkat (opsional)"
            className="ui-input flex-1 h-9 rounded-md px-3 text-[13px]"
          />
          <input
            ref={logoRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleLogo(file);
            }}
          />
          <button
            type="button"
            onClick={() => logoRef.current?.click()}
            className="btn-secondary h-9 px-3 rounded-md text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5"
          >
            <ImagePlus className="w-3.5 h-3.5 text-slate-500" />
            {logoDataUrl ? "Logo Terpasang" : "Upload Logo"}
          </button>
          <button
            type="submit"
            className="btn-primary h-9 px-4 rounded-md text-[13px] font-medium inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            {editingId ? "Simpan Perubahan" : "Simpan"}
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
                  <div className="w-10 h-10 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    {tpl.logoDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={tpl.logoDataUrl}
                        alt={tpl.namaBadanUsaha}
                        className="max-h-8 max-w-8 object-contain"
                      />
                    ) : (
                      <Building2 className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-slate-900">
                      {tpl.namaBadanUsaha}
                    </h3>
                    <p className="text-[11.5px] text-slate-500 tabular-nums">
                      Prefix: {tpl.prefixNomor}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(tpl)}
                    className="p-1 text-slate-400 hover:text-blue-700"
                    title="Edit template"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveTemplates(templates.filter((item) => item.id !== tpl.id))
                    }
                    className="p-1 text-slate-400 hover:text-rose-600"
                    title="Hapus template"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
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

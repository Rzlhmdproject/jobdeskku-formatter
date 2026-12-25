"use client";

import React from "react";
import {
  FileText,
  History,
  Building2,
  PenTool,
  Settings,
  X,
} from "lucide-react";
import type { NavSection } from "@/types/jobdesk";

interface SidebarProps {
  active: NavSection;
  onSelect: (section: NavSection) => void;
  historyCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Buat Jobdesk", icon: FileText },
  { id: "history", label: "Riwayat", icon: History },
  { id: "templates", label: "Template Perusahaan", icon: Building2 },
  { id: "approval", label: "Pengesahan", icon: PenTool },
];

export function Sidebar({
  active,
  onSelect,
  historyCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handlePick = (id: NavSection) => {
    onSelect(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-30 bg-slate-900/25 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-[224px] shrink-0 bg-white border-r border-[#E4E6EB] flex flex-col transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-[#F1F5F9]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[#0F172A] text-white flex items-center justify-center font-bold text-[13px] tracking-tight">
              J
            </div>
            <div className="leading-none">
              <div className="text-[14px] font-semibold text-[#0F172A] tracking-tight">
                Jobdeskku
              </div>
              <div className="text-[10.5px] text-slate-500 mt-0.5">
                OD Document Desk
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Tutup navigasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav Links */}
        <div className="flex-1 px-3 py-4">
          <div className="px-2.5 mb-1.5 text-[10.5px] font-medium uppercase tracking-wider text-slate-400">
            Workspace
          </div>
          <nav className="flex flex-col gap-0.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePick(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors ${
                    isActive
                      ? "bg-[#F1F5F9] text-[#0F172A] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-[#1D4ED8]" : "text-slate-400"
                    }`}
                  />
                  <span className="truncate flex-1 text-left">{item.label}</span>
                  {item.id === "history" && historyCount > 0 && (
                    <span className="text-[11px] font-medium tabular-nums text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                      {historyCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Settings */}
        <div className="p-3 border-t border-[#F1F5F9]">
          <button
            type="button"
            onClick={() => handlePick("settings")}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13px] transition-colors ${
              active === "settings"
                ? "bg-[#F1F5F9] text-[#0F172A] font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
            }`}
          >
            <Settings
              className={`w-4 h-4 shrink-0 ${
                active === "settings" ? "text-[#1D4ED8]" : "text-slate-400"
              }`}
            />
            <span>Pengaturan</span>
          </button>
        </div>
      </aside>
    </>
  );
}

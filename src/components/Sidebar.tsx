"use client";

import React from "react";
import {
  FilePlus2,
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
  sublabel?: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Dashboard", sublabel: "Buat Jobdesk", icon: FilePlus2 },
  { id: "history", label: "Riwayat Dokumen", icon: History },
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
          className="no-print fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-[236px] shrink-0 p-3 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="glass-panel h-full rounded-[22px] flex flex-col p-4">
          {/* Logo */}
          <div className="flex items-center justify-between mb-7 px-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] flex items-center justify-center shadow-glow-sm border border-white/20">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect
                    x="4"
                    y="3"
                    width="12"
                    height="16"
                    rx="2.5"
                    stroke="white"
                    strokeWidth="2"
                  />
                  <path
                    d="M8 8H12M8 12H12M8 16H10"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M17.5 13L18.4 15.6L21 16.5L18.4 17.4L17.5 20L16.6 17.4L14 16.5L16.6 15.6L17.5 13Z"
                    fill="white"
                  />
                </svg>
              </div>
              <div>
                <div className="text-[15px] font-bold tracking-tight text-white leading-tight">
                  Jobdeskku
                </div>
                <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-blue-300/80">
                  Formatter
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Navigation */}
          <nav className="flex-1 flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePick(item.id)}
                  className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-all duration-150 ${
                    isActive
                      ? "bg-gradient-to-r from-blue-500/25 to-blue-400/10 text-white border border-blue-400/35 shadow-glow-sm"
                      : "text-[#94A3B8] hover:text-white hover:bg-white/[0.06] border border-transparent"
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? "text-[#4F8CFF]" : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium truncate leading-tight">
                      {item.label}
                    </div>
                    {item.sublabel && (
                      <div className="text-[10.5px] text-slate-400 truncate mt-0.5">
                        {item.sublabel}
                      </div>
                    )}
                  </div>
                  {item.id === "history" && historyCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-slate-200">
                      {historyCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Settings */}
          <div className="pt-3 mt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => handlePick("settings")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-all duration-150 ${
                active === "settings"
                  ? "bg-gradient-to-r from-blue-500/25 to-blue-400/10 text-white border border-blue-400/35 shadow-glow-sm"
                  : "text-[#94A3B8] hover:text-white hover:bg-white/[0.06] border border-transparent"
              }`}
            >
              <Settings
                className={`w-[18px] h-[18px] shrink-0 ${
                  active === "settings" ? "text-[#4F8CFF]" : "text-slate-400"
                }`}
              />
              <span className="text-[13px] font-medium">Settings</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BarChart3, Clock, DollarSign, FileCheck2 } from "lucide-react";

export type AdminTabKey = "overview" | "branches" | "financials" | "audit";

const NAV_ITEMS: { key: AdminTabKey; label: string; icon: typeof BarChart3 }[] = [
  { key: "overview", label: "Overview & Loss Recovery", icon: BarChart3 },
  { key: "branches", label: "Konfigurasi Cabang & Cut-Off", icon: Clock },
  { key: "financials", label: "Rekonsiliasi Finansial", icon: DollarSign },
  { key: "audit", label: "Audit Kepatuhan Sortir", icon: FileCheck2 },
];

export function AdminSidebarNav() {
  const searchParams = useSearchParams();
  const currentTab = (searchParams.get("tab") as AdminTabKey | null) ?? "overview";

  return (
    <nav className="space-y-1.5 text-xs font-medium" aria-label="Menu Admin Ritel">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = currentTab === item.key;

        return (
          <Link
            key={item.key}
            href={item.key === "overview" ? "/admin/overview" : `/admin/overview?tab=${item.key}`}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-none transition ${
              isActive
                ? "bg-[#ABFFAE]/15 text-[#ABFFAE] font-bold border-l-2 border-[#ABFFAE]"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

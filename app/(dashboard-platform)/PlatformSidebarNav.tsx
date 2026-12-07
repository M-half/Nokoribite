"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Globe,
  Users,
  ShieldCheck,
  Activity,
  HeartHandshake,
  Sliders,
} from "lucide-react";

export const PLATFORM_NAV_ITEMS = [
  {
    href: "/platform/overview",
    label: "Global GMV & Revenue Hub",
    shortLabel: "Overview",
    icon: Globe,
  },
  {
    href: "/platform/partners",
    label: "Mitra Onboarding & Role CRUD",
    shortLabel: "Mitra CRUD",
    icon: Users,
  },
  {
    href: "/platform/security",
    label: "Security & Anti-Fraud Center",
    shortLabel: "Security",
    icon: ShieldCheck,
  },
  {
    href: "/platform/workers",
    label: "Worker & Cron Health",
    shortLabel: "Workers",
    icon: Activity,
  },
];

const SUPERVISION_ITEMS = [
  {
    href: "/admin/overview",
    label: "Supervisi Admin Ritel",
    icon: HeartHandshake,
  },
  {
    href: "/crew/dashboard",
    label: "Supervisi Crew Store",
    icon: Sliders,
  },
];

export function PlatformSidebarNav() {
  const pathname = usePathname();

  return (
    <div className="space-y-5">
      <nav className="space-y-1 text-xs font-medium font-inter" aria-label="Menu Super Admin">
        {PLATFORM_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-none transition ${
                isActive
                  ? "bg-white/10 text-[#ABFFAE] font-bold border-l-2 border-[#ABFFAE]"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-white/10 space-y-1.5">
        <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Supervisi Lintas Role
        </div>
        <nav className="space-y-1 text-xs font-medium font-inter" aria-label="Supervisi Role">
          {SUPERVISION_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2 rounded-none text-slate-300 hover:bg-white/5 hover:text-white transition"
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export function PlatformMobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto text-xs font-inter"
      aria-label="Navigasi Mobile Super Admin"
    >
      {PLATFORM_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3 py-1.5 border whitespace-nowrap flex items-center gap-1.5 transition ${
              isActive
                ? "bg-[#00262B] border-[#00262B] text-[#ABFFAE] font-bold"
                : "bg-slate-50 border-slate-200 text-[#546E71] hover:text-[#00262B]"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{item.shortLabel}</span>
          </Link>
        );
      })}
    </nav>
  );
}

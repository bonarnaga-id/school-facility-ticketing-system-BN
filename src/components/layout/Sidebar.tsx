"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  LayoutDashboard,
  Ticket,
  Boxes,
  CalendarCheck2,
  Package,
  BarChart3,
  QrCode,
  School,
  ChevronRight,
  ShieldAlert,
  Users,
  Menu,
  X,
  PlusCircle,
} from "lucide-react";

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function Sidebar({ mobileOpen, setMobileOpen }: SidebarProps) {
  const pathname = usePathname();
  const { currentUser, setIsNewTicketModalOpen } = useApp();

  const navItems = [
    {
      name: "Dashboard",
      href: "/",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      name: "Tiket & Helpdesk",
      href: "/tickets",
      icon: Ticket,
      badge: "Utama",
    },
    {
      name: "Aset & Fasilitas",
      href: "/assets",
      icon: Boxes,
      badge: null,
    },
    {
      name: "Jadwal Pemeliharaan",
      href: "/preventive",
      icon: CalendarCheck2,
      badge: null,
    },
    {
      name: "Suku Cadang & Logistik",
      href: "/spareparts",
      icon: Package,
      badge: null,
    },
    {
      name: "Laporan & Rekap",
      href: "/analytics",
      icon: BarChart3,
      badge: null,
    },
    {
      name: "Lapor Cepat QR",
      href: "/lapor-cepat",
      icon: QrCode,
      badge: "Publik",
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950 text-white flex flex-col border-r border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-900/40 ring-2 ring-emerald-400/30">
              <School className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm tracking-tight text-white">SIT YAA BUNAYYA</span>
              </div>
              <p className="text-[11px] font-medium text-emerald-400">Helpdesk Sarpras Palembang</p>
            </div>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Report CTA in Sidebar */}
        <div className="px-4 pt-4 pb-2">
          <button
            onClick={() => {
              setIsNewTicketModalOpen(true);
              setMobileOpen(false);
            }}
            className="w-full py-2.5 px-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-950/40 flex items-center justify-center gap-2 transition-all transform active:scale-98"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Buat Laporan Tiket</span>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Menu Utama
          </div>
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30 font-bold"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      item.badge === "Utama"
                        ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                        : "bg-teal-400/20 text-teal-300 border border-teal-400/30"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Card in Bottom */}
        <div className="p-3 border-t border-white/10 bg-black/20">
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-emerald-500 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-emerald-700 flex items-center justify-center font-bold text-xs text-white shrink-0">
                {currentUser?.name?.slice(0, 2).toUpperCase() || "YB"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white truncate">{currentUser?.name || "Pengguna"}</div>
              <div className="text-[10px] text-emerald-300 truncate">
                {currentUser?.title || currentUser?.unitOrDepartment || "SIT Yaa Bunayya"}
              </div>
            </div>
          </div>
          <div className="mt-2 text-center">
            <span className="text-[10px] text-slate-400">
              Palembang, Sumatera Selatan
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}

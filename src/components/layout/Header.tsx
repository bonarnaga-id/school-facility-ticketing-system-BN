"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import {
  Bell,
  Search,
  PlusCircle,
  Menu,
  ChevronDown,
  UserCheck,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Wrench,
  GraduationCap,
  Shield,
  Building,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatRelativeTime } from "@/lib/utils";

interface HeaderProps {
  setMobileOpen: (open: boolean) => void;
}

export function Header({ setMobileOpen }: HeaderProps) {
  const router = useRouter();
  const {
    currentUser,
    setCurrentUser,
    usersList,
    notifications,
    unreadNotificationCount,
    markNotificationsAsRead,
    setIsNewTicketModalOpen,
    addToast,
    triggerRefresh,
  } = useApp();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/tickets?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleResetData = async () => {
    if (!confirm("Apakah Anda ingin me-reset dan mengisi ulang data simulasi SIT Yaa Bunayya Palembang?")) {
      return;
    }
    try {
      setIsResetting(true);
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        addToast("Data simulasi SIT Yaa Bunayya berhasil disegarkan!", "success");
        triggerRefresh();
      } else {
        addToast("Gagal mereset data", "error");
      }
    } catch {
      addToast("Terjadi kesalahan", "error");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 lg:px-8 py-3 transition-all">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile menu button & Search Bar */}
        <div className="flex items-center gap-3 flex-1 max-w-lg">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
            aria-label="Buka Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <form onSubmit={handleSearch} className="relative w-full hidden sm:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor tiket, aset, ruangan (cth: YB-2025, AC 4A)..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-100/90 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 placeholder:text-slate-400 transition"
            />
          </form>
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Create Ticket */}
          <button
            onClick={() => setIsNewTicketModalOpen(true)}
            className="hidden md:flex items-center gap-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl font-bold text-xs shadow-xs transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Buat Tiket</span>
          </button>

          {/* Seed/Reset Data button */}
          <button
            onClick={handleResetData}
            disabled={isResetting}
            title="Reset Data Simulasi"
            className="p-2 rounded-xl text-slate-500 hover:text-emerald-800 hover:bg-emerald-50 transition border border-transparent hover:border-emerald-200"
          >
            <RotateCcw className={`w-4 h-4 ${isResetting ? "animate-spin text-emerald-700" : ""}`} />
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                setIsRoleDropdownOpen(false);
              }}
              className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition border border-slate-200"
              aria-label="Notifikasi"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 z-50 animate-in fade-in-50 zoom-in-95 duration-150">
                <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">Notifikasi Sarpras</span>
                    {unreadNotificationCount > 0 && (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {unreadNotificationCount} baru
                      </span>
                    )}
                  </div>
                  {unreadNotificationCount > 0 && (
                    <button
                      onClick={markNotificationsAsRead}
                      className="text-[11px] text-emerald-700 hover:underline font-semibold"
                    >
                      Tandai sudah dibaca
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Belum ada notifikasi baru
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 text-xs transition ${
                          !n.isRead ? "bg-emerald-50/60 font-medium" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="font-bold text-slate-800 mb-0.5">{n.title}</div>
                        <div className="text-slate-600 leading-relaxed">{n.message}</div>
                        <div className="text-[10px] text-slate-400 mt-1">
                          {formatRelativeTime(n.createdAt)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsRoleDropdownOpen(!isRoleDropdownOpen);
                setIsNotifOpen(false);
              }}
              className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition"
            >
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-emerald-600 shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
                  {currentUser?.name?.slice(0, 2).toUpperCase() || "YB"}
                </div>
              )}
              <div className="hidden sm:block text-left min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate max-w-[130px]">
                  {currentUser?.name?.split(",")[0] || "Simulasi Akun"}
                </div>
                <div className="text-[10px] text-emerald-700 font-semibold truncate capitalize">
                  {currentUser?.role === "pelapor_guru" && "Guru Pelapor"}
                  {currentUser?.role === "teknisi_sarpras" && "Teknisi Sarpras"}
                  {currentUser?.role === "kepala_sarpras" && "Kepala Sarpras"}
                  {currentUser?.role === "admin" && "Admin Yayasan"}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isRoleDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-50 animate-in fade-in-50 zoom-in-95 duration-150">
                <div className="p-3 bg-gradient-to-r from-emerald-800 to-teal-800 text-white rounded-xl mb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200 mb-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Pilih Peran Akun Simulasi</span>
                  </div>
                  <p className="text-[11px] text-emerald-100 leading-relaxed">
                    Ganti peran secara instan untuk menguji alur guru, teknisi, atau kepala sarpras:
                  </p>
                </div>

                <div className="space-y-1 max-h-72 overflow-y-auto">
                  {usersList.map((u) => {
                    const isSelected = currentUser?.id === u.id;
                    let roleIcon = GraduationCap;
                    let roleTag = "Pelapor";
                    let tagColor = "bg-sky-100 text-sky-800";

                    if (u.role === "teknisi_sarpras") {
                      roleIcon = Wrench;
                      roleTag = "Teknisi";
                      tagColor = "bg-amber-100 text-amber-800";
                    } else if (u.role === "kepala_sarpras") {
                      roleIcon = Building;
                      roleTag = "Kepala Sarpras";
                      tagColor = "bg-purple-100 text-purple-800";
                    } else if (u.role === "admin") {
                      roleIcon = Shield;
                      roleTag = "Admin";
                      tagColor = "bg-emerald-100 text-emerald-800";
                    }

                    const Icon = roleIcon;

                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setCurrentUser(u);
                          setIsRoleDropdownOpen(false);
                          addToast(`Beralih ke akun ${u.name} (${roleTag})`, "info");
                        }}
                        className={`w-full text-left p-2.5 rounded-xl text-xs transition flex items-center gap-3 ${
                          isSelected
                            ? "bg-emerald-50 text-emerald-950 font-bold border border-emerald-300"
                            : "hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        {u.avatarUrl ? (
                          <img
                            src={u.avatarUrl}
                            alt={u.name}
                            className="w-8 h-8 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-700 font-bold">
                            <Icon className="w-4 h-4" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-bold truncate">{u.name}</div>
                          <div className="text-[11px] text-slate-500 truncate">{u.title || u.unitOrDepartment}</div>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold shrink-0 ${tagColor}`}>
                          {roleTag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

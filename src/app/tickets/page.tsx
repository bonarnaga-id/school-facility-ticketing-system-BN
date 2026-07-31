"use client";

import React, { useState, useEffect, Suspense } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useApp } from "@/context/AppContext";
import {
  Ticket as TicketIcon,
  Search,
  Filter,
  Plus,
  LayoutGrid,
  List,
  Kanban,
  Clock,
  MapPin,
  Tag,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Loader2,
  ChevronRight,
  Eye,
  School,
} from "lucide-react";
import { Ticket as TicketType, TicketStatus, TicketPriority } from "@/types";
import { formatIndoDate, formatRupiah, getPriorityInfo, getStatusInfo } from "@/lib/utils";
import { TicketDetailModal } from "@/components/modals/TicketDetailModal";
import { useSearchParams } from "next/navigation";

function TicketsContent() {
  const { categoriesList, locationsList, usersList, setIsNewTicketModalOpen, refreshKey } = useApp();
  const searchParams = useSearchParams();

  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "kanban" | "grid">("table");

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedStatus, setSelectedStatus] = useState<string>("semua");
  const [selectedPriority, setSelectedPriority] = useState<string>("semua");
  const [selectedUnit, setSelectedUnit] = useState<string>("semua");
  const [selectedCategory, setSelectedCategory] = useState<string>("semua");
  const [selectedTechnician, setSelectedTechnician] = useState<string>("semua");

  // Selected ticket for modal
  const initialTicketId = searchParams.get("id") ? parseInt(searchParams.get("id")!) : null;
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(initialTicketId);
  const [isDetailOpen, setIsDetailOpen] = useState(Boolean(initialTicketId));

  useEffect(() => {
    async function fetchTickets() {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (selectedStatus !== "semua") params.append("status", selectedStatus);
        if (selectedPriority !== "semua") params.append("priority", selectedPriority);
        if (selectedCategory !== "semua") params.append("categoryId", selectedCategory);
        if (selectedTechnician !== "semua") params.append("technicianId", selectedTechnician);
        if (selectedUnit !== "semua") params.append("unit", selectedUnit);
        if (searchQuery.trim()) params.append("search", searchQuery.trim());

        const res = await fetch(`/api/tickets?${params.toString()}`);
        const data = await res.json();
        if (data.success) {
          setTickets(data.data);
        }
      } catch (err) {
        console.error("Error fetching tickets:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchTickets();
  }, [selectedStatus, selectedPriority, selectedCategory, selectedTechnician, selectedUnit, searchQuery, refreshKey]);

  const handleOpenDetail = (id: number) => {
    setSelectedTicketId(id);
    setIsDetailOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedStatus("semua");
    setSelectedPriority("semua");
    setSelectedUnit("semua");
    setSelectedCategory("semua");
    setSelectedTechnician("semua");
  };

  const technicians = usersList.filter(
    (u) => u.role === "teknisi_sarpras" || u.role === "kepala_sarpras" || u.role === "admin"
  );

  const KANBAN_COLUMNS: { key: TicketStatus; label: string; bg: string }[] = [
    { key: "menunggu_konfirmasi", label: "Menunggu Konfirmasi", bg: "border-amber-400 bg-amber-50/40" },
    { key: "ditugaskan", label: "Ditugaskan ke Teknisi", bg: "border-sky-400 bg-sky-50/40" },
    { key: "sedang_dikerjakan", label: "Sedang Dikerjakan", bg: "border-indigo-400 bg-indigo-50/40" },
    { key: "menunggu_sparepart", label: "Menunggu Suku Cadang", bg: "border-purple-400 bg-purple-50/40" },
    { key: "selesai", label: "Selesai Pengerjaan", bg: "border-emerald-400 bg-emerald-50/40" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
              SIT Yaa Bunayya
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Pusat Tiket & Helpdesk Sarpras
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kelola seluruh keluhan fasilitas, alur penugasan teknisi, dan riwayat perbaikan.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View switcher buttons */}
          <div className="flex items-center bg-slate-200/80 p-1 rounded-xl border border-slate-300/60">
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                viewMode === "table"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Tampilan Tabel"
            >
              <List className="w-4 h-4" />
              <span className="hidden md:inline">Tabel</span>
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                viewMode === "kanban"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Tampilan Kanban"
            >
              <Kanban className="w-4 h-4" />
              <span className="hidden md:inline">Kanban</span>
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                viewMode === "grid"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              title="Tampilan Kartu"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden md:inline">Kartu</span>
            </button>
          </div>

          <button
            onClick={() => setIsNewTicketModalOpen(true)}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-950/20 flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Tiket Baru</span>
          </button>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
        {/* Row 1: Search and Reset */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul masalah, nomor tiket YB-2025, pelapor, atau deskripsi..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white text-slate-900"
            />
          </div>
          {(selectedStatus !== "semua" ||
            selectedPriority !== "semua" ||
            selectedUnit !== "semua" ||
            selectedCategory !== "semua" ||
            selectedTechnician !== "semua" ||
            searchQuery) && (
            <button
              onClick={handleResetFilters}
              className="px-3 py-2 text-xs text-slate-600 hover:text-rose-600 font-semibold flex items-center gap-1.5 transition shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>

        {/* Row 2: Select Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100 text-xs">
          {/* Status */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Status Tiket</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full p-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="semua">Semua Status</option>
              <option value="menunggu_konfirmasi">Menunggu Konfirmasi</option>
              <option value="ditugaskan">Ditugaskan</option>
              <option value="sedang_dikerjakan">Sedang Dikerjakan</option>
              <option value="menunggu_sparepart">Menunggu Suku Cadang</option>
              <option value="selesai">Selesai</option>
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Prioritas</label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full p-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="semua">Semua Prioritas</option>
              <option value="darurat">Darurat</option>
              <option value="tinggi">Tinggi</option>
              <option value="sedang">Sedang</option>
              <option value="rendah">Rendah</option>
            </select>
          </div>

          {/* Unit / Gedung */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Unit Sekolah</label>
            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="w-full p-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="semua">Semua Unit</option>
              <option value="TKIT">TKIT Yaa Bunayya</option>
              <option value="SDIT">SDIT Yaa Bunayya</option>
              <option value="SMPIT">SMPIT Yaa Bunayya</option>
              <option value="Masjid & Serbaguna">Masjid Al-Bunayya</option>
              <option value="Fasilitas Umum / Asrama">Asrama & Fasum</option>
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Kategori</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="semua">Semua Kategori</option>
              {categoriesList.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Technician */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Teknisi</label>
            <select
              value={selectedTechnician}
              onChange={(e) => setSelectedTechnician(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="semua">Semua Teknisi</option>
              {technicians.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* View Mode 1: Table View */}
      {viewMode === "table" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">No. Tiket</th>
                  <th className="py-3.5 px-4">Judul & Masalah</th>
                  <th className="py-3.5 px-4">Lokasi & Unit</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Prioritas</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Teknisi</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-emerald-700" />
                        <span className="text-xs text-slate-400">Memuat data tiket sarpras...</span>
                      </div>
                    </td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-slate-400">
                      Tidak ada tiket yang cocok dengan kriteria filter.
                    </td>
                  </tr>
                ) : (
                  tickets.map((t) => {
                    const statusInfo = getStatusInfo(t.status);
                    const priorityInfo = getPriorityInfo(t.priority);

                    return (
                      <tr
                        key={t.id}
                        onClick={() => handleOpenDetail(t.id)}
                        className="hover:bg-slate-50/80 transition cursor-pointer group"
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-900">
                          {t.ticketNumber}
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          <div className="font-bold text-slate-900 group-hover:text-emerald-800 truncate">
                            {t.title}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">
                            Pelapor: {t.reporterName} ({t.reporterUnit})
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800 truncate">{t.locationName}</div>
                          <div className="text-[10px] text-slate-500">{t.locationBuilding}</div>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          {t.categoryName}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${priorityInfo.badgeClass}`}>
                            {t.priority}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusInfo.badgeClass}`}>
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-medium text-slate-700">
                            {t.technicianName || (
                              <span className="text-slate-400 italic">Belum Ditugaskan</span>
                            )}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenDetail(t.id);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Mode 2: Kanban Board View */}
      {viewMode === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
          {KANBAN_COLUMNS.map((col) => {
            const columnTickets = tickets.filter((t) => t.status === col.key);

            return (
              <div
                key={col.key}
                className={`rounded-2xl border p-3 flex flex-col min-h-[500px] ${col.bg}`}
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200/80">
                  <span className="font-bold text-xs text-slate-800">{col.label}</span>
                  <span className="text-xs font-extrabold bg-white text-slate-700 px-2 py-0.5 rounded-full border shadow-2xs">
                    {columnTickets.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {columnTickets.map((t) => {
                    const priorityInfo = getPriorityInfo(t.priority);

                    return (
                      <div
                        key={t.id}
                        onClick={() => handleOpenDetail(t.id)}
                        className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-emerald-400 transition cursor-pointer space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-[11px] text-emerald-800">
                            {t.ticketNumber}
                          </span>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase ${priorityInfo.badgeClass}`}>
                            {t.priority}
                          </span>
                        </div>

                        <h4 className="font-bold text-xs text-slate-900 line-clamp-2">
                          {t.title}
                        </h4>

                        <div className="text-[11px] text-slate-500 space-y-0.5">
                          <div className="truncate flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{t.locationName}</span>
                          </div>
                          <div className="truncate text-slate-400">
                            Pelapor: {t.reporterName}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                          <span className="font-semibold text-slate-700">
                            {t.technicianName?.split(" ")[0] || "Belum Ada"}
                          </span>
                          <span className="text-slate-400">{formatIndoDate(t.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Mode 3: Grid Cards View */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tickets.map((t) => {
            const statusInfo = getStatusInfo(t.status);
            const priorityInfo = getPriorityInfo(t.priority);

            return (
              <div
                key={t.id}
                onClick={() => handleOpenDetail(t.id)}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition cursor-pointer flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-200">
                      {t.ticketNumber}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${priorityInfo.badgeClass}`}>
                      {t.priority}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 line-clamp-2">
                    {t.title}
                  </h3>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {t.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Lokasi:</span>
                    <span className="font-bold text-slate-900 truncate max-w-[160px]">{t.locationName}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Status:</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusInfo.badgeClass}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Teknisi:</span>
                    <span className="font-semibold text-slate-800">{t.technicianName || "-"}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ticket Detail Modal */}
      <TicketDetailModal
        ticketId={selectedTicketId}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedTicketId(null);
        }}
      />
    </div>
  );
}

export default function TicketsPage() {
  return (
    <AppLayout>
      <Suspense fallback={<div className="p-12 text-center text-xs text-slate-400">Memuat tiket...</div>}>
        <TicketsContent />
      </Suspense>
    </AppLayout>
  );
}

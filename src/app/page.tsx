"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useApp } from "@/context/AppContext";
import {
  Ticket,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Building2,
  Wrench,
  ShieldCheck,
  Calendar,
  Package,
  Plus,
  Star,
  Eye,
  ChevronRight,
  Loader2,
  Layers,
  School,
} from "lucide-react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { formatRupiah, formatIndoDate, getPriorityInfo, getStatusInfo } from "@/lib/utils";
import { Ticket as TicketType } from "@/types";

export default function DashboardPage() {
  const { currentUser, setIsNewTicketModalOpen, refreshKey } = useApp();
  const [stats, setStats] = useState<any>(null);
  const [recentTickets, setRecentTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);
        const [analyticsRes, ticketsRes] = await Promise.all([
          fetch("/api/analytics"),
          fetch("/api/tickets?limit=6"),
        ]);

        const analyticsData = await analyticsRes.json();
        const ticketsData = await ticketsRes.json();

        if (analyticsData.success) {
          setStats(analyticsData.data);
        }
        if (ticketsData.success) {
          setRecentTickets(ticketsData.data);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [refreshKey]);

  const COLORS = ["#059669", "#0284c7", "#d97706", "#7c3aed", "#e11d48", "#0d9488", "#475569"];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Islamic Greeting & Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/20 border border-emerald-800/40">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 text-xs font-semibold backdrop-blur-xs">
                <School className="w-3.5 h-3.5 text-emerald-300" />
                <span>Sekolah Islam Terpadu Yaa Bunayya Palembang</span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight">
                Assalamu&apos;alaikum, {currentUser?.name || "Ustadz/Ustadzah"}!
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
                Pusat Komando Sarana & Prasarana SIT Yaa Bunayya. Pantau kelayakan fasilitas TKIT, SDIT, SMPIT, Asrama Tahfidz, dan Masjid Al-Bunayya secara terpadu & transparan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={() => setIsNewTicketModalOpen(true)}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-950/30 flex items-center gap-2 transition"
              >
                <Plus className="w-4 h-4 text-slate-950 stroke-[3]" />
                <span>Lapor Kerusakan Baru</span>
              </button>
              <Link
                href="/lapor-cepat"
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm rounded-xl border border-white/20 backdrop-blur-xs transition"
              >
                Lapor Cepat QR
              </Link>
            </div>
          </div>

          {/* Decorative Islamic Geometric Pattern Overlay */}
          <div className="absolute right-0 -bottom-10 w-96 h-96 opacity-10 pointer-events-none rounded-full bg-emerald-400 blur-3xl" />
        </div>

        {/* Low Stock & Maintenance Alert Banners */}
        {stats?.lowStockItems?.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start sm:items-center justify-between gap-4 text-xs text-amber-900">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold">Peringatan Suku Cadang Menipis: </span>
                {stats.lowStockItems.map((item: any) => `${item.name} (${item.stockQty} ${item.unit})`).join(", ")}
              </div>
            </div>
            <Link
              href="/spareparts"
              className="px-3 py-1 bg-amber-200 hover:bg-amber-300 rounded-lg font-bold text-amber-900 shrink-0 transition"
            >
              Restock Sekarang
            </Link>
          </div>
        )}

        {/* Summary Stats Cards Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Card 1: Total Tickets */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-emerald-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Laporan</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Ticket className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {loading ? <Loader2 className="w-6 h-6 animate-spin text-slate-400" /> : stats?.summary?.totalTickets || 0}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold mt-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{stats?.summary?.resolutionRate || 0}% Tingkat Penyelesaian</span>
              </div>
            </div>
          </div>

          {/* Card 2: In Progress */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-indigo-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sedang Ditangani</span>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-900">
                {loading ? <Loader2 className="w-6 h-6 animate-spin text-slate-400" /> : stats?.summary?.inProgressTickets || 0}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {stats?.summary?.pendingTickets || 0} tiket menunggu konfirmasi
              </div>
            </div>
          </div>

          {/* Card 3: Darurat / Butuh Perhatian */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-red-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tiket Darurat / Tinggi</span>
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-rose-700">
                {loading ? <Loader2 className="w-6 h-6 animate-spin text-slate-400" /> : stats?.summary?.emergencyTickets || 0}
              </div>
              <div className="text-[11px] text-rose-600 font-semibold mt-1">
                Butuh tindakan segera teknisi
              </div>
            </div>
          </div>

          {/* Card 4: Biaya Perbaikan */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between hover:border-teal-300 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Biaya Sarpras</span>
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 truncate">
                {loading ? <Loader2 className="w-6 h-6 animate-spin text-slate-400" /> : formatRupiah(stats?.summary?.totalActualCost || 0)}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span className="font-semibold text-slate-700">{stats?.summary?.averageRating || "5.0"} / 5.0</span>
                <span>Kepuasan Pelapor</span>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Tren Bulanan (2 Cols) */}
          <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Tren Tiket Masuk vs Selesai</h3>
                <p className="text-xs text-slate-500">Aktivitas pemeliharaan fasilitas beberapa bulan terakhir</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                SIT Yaa Bunayya
              </span>
            </div>

            <div className="h-64 w-full">
              {stats?.trendData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorMasuk" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorSelesai" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        borderColor: "#334155",
                        borderRadius: "0.75rem",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                    <Area type="monotone" dataKey="masuk" name="Tiket Masuk" stroke="#0284c7" strokeWidth={2} fillOpacity={1} fill="url(#colorMasuk)" />
                    <Area type="monotone" dataKey="selesai" name="Tiket Selesai" stroke="#059669" strokeWidth={2} fillOpacity={1} fill="url(#colorSelesai)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                </div>
              )}
            </div>
          </div>

          {/* Chart 2: Distribusi Kategori Kerusakan (1 Col) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Sebaran Jenis Fasilitas</h3>
              <p className="text-xs text-slate-500 mb-3">Distribusi laporan per kategori sarpras</p>
            </div>

            <div className="h-56 w-full">
              {stats?.categoryDistribution?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.categoryDistribution}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                    >
                      {stats.categoryDistribution.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        borderRadius: "0.75rem",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Belum ada data kategori
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100 text-[11px]">
              {stats?.categoryDistribution?.slice(0, 4).map((cat: any, idx: number) => (
                <div key={idx} className="flex items-center gap-1.5 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="text-slate-600 truncate">{cat.name}</span>
                  <span className="font-bold text-slate-900 ml-auto">{cat.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Section: Recent Tickets & Technician Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Tickets Feed (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Laporan & Tiket Terbaru</h3>
                <p className="text-xs text-slate-500">Status perkembangan pengerjaan sarpras real-time</p>
              </div>
              <Link
                href="/tickets"
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
              >
                <span>Lihat Semua Tiket</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {recentTickets.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  Tidak ada tiket baru
                </div>
              ) : (
                recentTickets.map((t) => {
                  const statusInfo = getStatusInfo(t.status);
                  const priorityInfo = getPriorityInfo(t.priority);

                  return (
                    <Link
                      key={t.id}
                      href={`/tickets?id=${t.id}`}
                      className="p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-slate-50/80 transition group"
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            {t.ticketNumber}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${priorityInfo.badgeClass}`}>
                            {t.priority}
                          </span>
                          <span className="text-xs text-slate-400">•</span>
                          <span className="text-xs text-slate-500 truncate">
                            {t.locationName || t.locationUnit}
                          </span>
                        </div>

                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-emerald-800 transition line-clamp-1">
                          {t.title}
                        </h4>

                        <div className="flex items-center gap-3 text-[11px] text-slate-500">
                          <span>Pelapor: <strong className="text-slate-700">{t.reporterName}</strong></span>
                          <span>•</span>
                          <span>Teknisi: <strong className="text-slate-700">{t.technicianName || "Belum Ditugaskan"}</strong></span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 flex flex-col items-end gap-1.5">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusInfo.badgeClass}`}>
                          {statusInfo.label}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {formatIndoDate(t.createdAt, true)}
                        </span>
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Tim Teknisi & Jadwal Pemeliharaan */}
          <div className="space-y-6">
            {/* Tim Teknisi Sarpras SIT */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sm text-slate-900">Kinerja Tim Teknisi Sarpras</h3>
                <span className="text-[11px] text-slate-400">SIT Yaa Bunayya</span>
              </div>

              <div className="space-y-3">
                {stats?.technicianStats?.map((tech: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {tech.name.split(" ")[1]?.slice(0, 2) || tech.name.slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-bold text-xs text-slate-900 truncate max-w-[130px]">{tech.name}</div>
                        <div className="text-[10px] text-slate-500">
                          {tech.completed} Selesai • {tech.inProgress} Proses
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg text-xs font-bold text-amber-800">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{tech.avgRating}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions Shortcuts */}
            <div className="bg-gradient-to-br from-slate-900 to-emerald-950 p-5 rounded-2xl text-white shadow-md">
              <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-400 mb-2">
                Aksi Cepat Fasilitas
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/tickets"
                  className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-semibold text-center transition"
                >
                  Papan Kanban
                </Link>
                <Link
                  href="/preventive"
                  className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-semibold text-center transition"
                >
                  Jadwal Servis
                </Link>
                <Link
                  href="/assets"
                  className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-semibold text-center transition"
                >
                  Cetak QR Aset
                </Link>
                <Link
                  href="/analytics"
                  className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-semibold text-center transition"
                >
                  Cetak SPK & Rekap
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

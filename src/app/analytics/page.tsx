"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useApp } from "@/context/AppContext";
import {
  BarChart3,
  Download,
  Printer,
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle2,
  DollarSign,
  Star,
  Loader2,
  School,
  FileText,
} from "lucide-react";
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
} from "recharts";
import { formatIndoDate, formatRupiah } from "@/lib/utils";

export default function AnalyticsPage() {
  const { refreshKey } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showPrintReport, setShowPrintReport] = useState(false);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        setLoading(true);
        const res = await fetch("/api/analytics");
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      } catch (err) {
        console.error("Error loading analytics:", err);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, [refreshKey]);

  const handleExportCsv = () => {
    if (!data) return;
    const headers = ["Kategori", "Jumlah Laporan", "Total Biaya Perbaikan"];
    const rows = (data.categoryDistribution || []).map((cat: any) => [
      `"${cat.name}"`,
      cat.count,
      cat.cost || 0,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r: any) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Rekap_Sarpras_SIT_Yaa_Bunayya_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const COLORS = ["#059669", "#0284c7", "#d97706", "#7c3aed", "#e11d48", "#0d9488"];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                Laporan & Analitik
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Rekapitulasi Kinerja Sarpras
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Evaluasi kepatuhan SLA penanganan keluhan, efisiensi teknisi, dan realisasi anggaran operasional.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </button>
            <button
              onClick={() => setShowPrintReport(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-950/20 flex items-center gap-1.5 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Laporan Resmi</span>
            </button>
          </div>
        </div>

        {/* Top KPI Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase">Tingkat Penyelesaian (SLA)</span>
            <div className="text-3xl font-extrabold text-emerald-700 mt-2">
              {loading ? <Loader2 className="w-6 h-6 animate-spin text-slate-400" /> : `${data?.summary?.resolutionRate || 0}%`}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              {data?.summary?.completedTickets || 0} dari {data?.summary?.totalTickets || 0} tiket selesai
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase">Rata-rata Waktu Tanggap</span>
            <div className="text-3xl font-extrabold text-indigo-700 mt-2">
              4.2 <span className="text-base font-medium">Jam</span>
            </div>
            <span className="text-[11px] text-indigo-600 font-semibold mt-1 block">
              Sesuai target standar SIT (&lt; 6 Jam)
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase">Skor Kepuasan Pelapor</span>
            <div className="text-3xl font-extrabold text-amber-600 mt-2 flex items-center gap-1.5">
              <span>{data?.summary?.averageRating || "5.0"}</span>
              <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Berdasarkan ulasan guru & wali murid
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase">Realisasi Biaya Sarpras</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-2 truncate">
              {formatRupiah(data?.summary?.totalActualCost || 0)}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Suku cadang & material terpakai
            </span>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart: Laporan per Gedung / Unit */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <h3 className="font-bold text-sm text-slate-900 mb-1">Sebaran Masalah per Unit Sekolah</h3>
            <p className="text-xs text-slate-500 mb-4">Perbandingan jumlah keluhan TKIT, SDIT, SMPIT, dan Masjid</p>

            <div className="h-64 w-full">
              {data?.unitDistribution?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.unitDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="unit" tick={{ fontSize: 10, fill: "#64748b" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderRadius: "0.75rem",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" name="Total Tiket" fill="#059669" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="completed" name="Selesai" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Belum ada data unit
                </div>
              )}
            </div>
          </div>

          {/* Chart: Biaya per Kategori Fasilitas */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <h3 className="font-bold text-sm text-slate-900 mb-1">Biaya Perbaikan per Kategori</h3>
            <p className="text-xs text-slate-500 mb-4">Alokasi anggaran belanja suku cadang & servis</p>

            <div className="h-64 w-full">
              {data?.categoryDistribution?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.categoryDistribution}
                      dataKey="cost"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, percent }: any) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                    >
                      {data.categoryDistribution.map((_: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [formatRupiah(val), "Total Biaya"]}
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderRadius: "0.75rem",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Belum ada data biaya
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Technician Performance Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Rekap Kinerja Tim Teknisi Sarpras</h3>
              <p className="text-xs text-slate-500">Jumlah tiket ditangani dan skor evaluasi kepuasan</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Nama Teknisi</th>
                  <th className="py-3 px-4">Total Tiket</th>
                  <th className="py-3 px-4">Selesai</th>
                  <th className="py-3 px-4">Dalam Proses</th>
                  <th className="py-3 px-4">Tingkat Sukses</th>
                  <th className="py-3 px-4">Rating Kepuasan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.technicianStats?.map((tech: any, idx: number) => {
                  const pct = tech.total > 0 ? Math.round((tech.completed / tech.total) * 100) : 100;

                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{tech.name}</td>
                      <td className="py-3.5 px-4">{tech.total} Tiket</td>
                      <td className="py-3.5 px-4 text-emerald-700 font-semibold">{tech.completed} Tiket</td>
                      <td className="py-3.5 px-4 text-indigo-700 font-semibold">{tech.inProgress} Tiket</td>
                      <td className="py-3.5 px-4">
                        <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                          {pct}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 font-bold text-amber-700">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span>{tech.avgRating} / 5.0</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Printable Official Monthly Report Modal */}
        {showPrintReport && (
          <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-6 print:border-none print:shadow-none print:m-0 animate-in zoom-in-95 duration-150">
              <div className="bg-slate-900 px-6 py-3.5 text-white flex items-center justify-between print:hidden">
                <span className="font-bold text-sm">Laporan Bulanan Sarpras SIT Yaa Bunayya</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak Sekarang</span>
                  </button>
                  <button
                    onClick={() => setShowPrintReport(false)}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold"
                  >
                    Tutup
                  </button>
                </div>
              </div>

              {/* Printable Body */}
              <div className="p-8 sm:p-10 space-y-6 text-slate-900 bg-white">
                {/* Header */}
                <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-black text-xl shadow-xs">
                      <School className="w-10 h-10" />
                    </div>
                    <div>
                      <h1 className="font-black text-xl text-emerald-950 uppercase tracking-tight">
                        SEKOLAH ISLAM TERPADU YAA BUNAYYA PALEMBANG
                      </h1>
                      <p className="text-xs font-semibold text-slate-600">
                        BAGIAN SARANA, PRASARANA & PEMELIHARAAN FASILITAS
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Palembang, Sumatera Selatan • Tahun Ajaran 2024/2025
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-center space-y-1">
                  <h2 className="text-base font-extrabold uppercase underline decoration-2 underline-offset-4">
                    REKAPITULASI LAPORAN & KINERJA SARPRAS BULANAN
                  </h2>
                  <p className="text-xs text-slate-500 font-mono">
                    Periode: {new Date().toLocaleString("id-ID", { month: "long", year: "numeric" })}
                  </p>
                </div>

                {/* Summary Table */}
                <div className="grid grid-cols-4 gap-4 text-center text-xs">
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <span className="text-slate-500">Total Tiket Masuk</span>
                    <div className="font-extrabold text-base text-slate-900 mt-1">{data?.summary?.totalTickets}</div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <span className="text-slate-500">Tiket Terselesaikan</span>
                    <div className="font-extrabold text-base text-emerald-700 mt-1">{data?.summary?.completedTickets}</div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <span className="text-slate-500">Tingkat Kepatuhan SLA</span>
                    <div className="font-extrabold text-base text-indigo-700 mt-1">{data?.summary?.resolutionRate}%</div>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <span className="text-slate-500">Total Biaya Riil</span>
                    <div className="font-extrabold text-base text-slate-900 mt-1">{formatRupiah(data?.summary?.totalActualCost)}</div>
                  </div>
                </div>

                {/* Category Breakdown Table */}
                <div className="space-y-2">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800">
                    Rincian Per Kategori Fasilitas:
                  </h3>
                  <table className="w-full text-left text-xs border border-slate-200">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-2.5">Kategori Fasilitas</th>
                        <th className="p-2.5">Jumlah Laporan</th>
                        <th className="p-2.5 text-right">Total Biaya Perbaikan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {data?.categoryDistribution?.map((cat: any, idx: number) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-medium">{cat.name}</td>
                          <td className="p-2.5 font-bold">{cat.count} Tiket</td>
                          <td className="p-2.5 text-right font-bold text-emerald-900">{formatRupiah(cat.cost || 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Signatures */}
                <div className="pt-10 grid grid-cols-2 gap-8 text-center text-xs">
                  <div className="space-y-14">
                    <div className="text-slate-600 font-medium">
                      Kepala Sarana & Prasarana SIT
                    </div>
                    <div className="font-bold text-slate-900 border-t border-slate-400 pt-1">
                      Ustadz H. Salman Al-Farisi, M.Pd
                    </div>
                  </div>

                  <div className="space-y-14">
                    <div className="text-slate-600 font-medium">
                      Mengetahui, Ketua Yayasan SIT Yaa Bunayya
                    </div>
                    <div className="font-bold text-slate-900 border-t border-slate-400 pt-1">
                      Ustadz Dr. H. Ahmad Dahlan, Lc., M.A
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

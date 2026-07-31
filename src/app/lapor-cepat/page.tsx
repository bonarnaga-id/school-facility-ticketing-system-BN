"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import {
  QrCode,
  Sparkles,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  MapPin,
  Tag,
  Send,
  Loader2,
  School,
  ArrowLeft,
  Flame,
  Check,
} from "lucide-react";
import Link from "next/link";
import { formatIndoDate, formatRupiah, getPriorityInfo, getStatusInfo } from "@/lib/utils";
import { Ticket, TicketPriority } from "@/types";

export default function LaporCepatPage() {
  const { categoriesList, locationsList, addToast } = useApp();

  // Tab: Lapor vs Lacak
  const [activeTab, setActiveTab] = useState<"lapor" | "lacak">("lapor");

  // Lapor Form
  const [reporterName, setReporterName] = useState("");
  const [reporterPhone, setReporterPhone] = useState("");
  const [reporterUnit, setReporterUnit] = useState("SDIT Yaa Bunayya");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("sedang");
  const [photoUrl, setPhotoUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicketNumber, setCreatedTicketNumber] = useState<string | null>(null);

  // Lacak Search
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackedTicket, setTrackedTicket] = useState<Ticket | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [trackError, setTrackError] = useState("");

  const handleLaporSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !reporterName.trim()) {
      addToast("Nama pelapor, judul, dan deskripsi masalah wajib diisi", "warning");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId: categoryId || (categoriesList[0]?.id ? String(categoriesList[0].id) : "1"),
          locationId: locationId || (locationsList[0]?.id ? String(locationsList[0].id) : "1"),
          priority,
          photoUrl: photoUrl.trim() || null,
          reporterName: reporterName.trim(),
          reporterRole: "Wali Murid / Tamu / Guru",
          reporterPhone: reporterPhone.trim(),
          reporterUnit,
          isPublicReport: true,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setCreatedTicketNumber(data.data.ticketNumber);
        addToast(`Laporan berhasil dikirim dengan kode ${data.data.ticketNumber}`, "success");
      } else {
        addToast(data.error || "Gagal mengirim laporan", "error");
      }
    } catch {
      addToast("Terjadi kesalahan jaringan", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingNumber.trim()) return;

    try {
      setIsTracking(true);
      setTrackError("");
      setTrackedTicket(null);

      const res = await fetch(`/api/tickets?search=${encodeURIComponent(trackingNumber.trim())}`);
      const data = await res.json();

      if (data.success && data.data?.length > 0) {
        const exactMatch = data.data.find(
          (t: Ticket) => t.ticketNumber.toLowerCase() === trackingNumber.trim().toLowerCase()
        ) || data.data[0];
        setTrackedTicket(exactMatch);
      } else {
        setTrackError("Nomor tiket tidak ditemukan. Pastikan format penulisan benar (contoh: YB-2025-0101).");
      }
    } catch {
      setTrackError("Terjadi kesalahan saat melacak tiket.");
    } finally {
      setIsTracking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Navigation back to main system */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-emerald-800 transition bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dashboard Utama</span>
          </Link>
          <div className="text-right">
            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
              SIT Yaa Bunayya Palembang
            </span>
          </div>
        </div>

        {/* Hero Card */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-3 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/30 ring-2 ring-emerald-400/40 flex items-center justify-center mx-auto">
            <School className="w-6 h-6 text-emerald-300" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">
            Pusat Pelaporan Sarana & Fasilitas Sekolah
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 max-w-lg mx-auto leading-relaxed">
            Layanan pengaduan cepat untuk guru, karyawan, wali murid, dan santri SIT Yaa Bunayya Palembang.
          </p>

          {/* Tab Switcher */}
          <div className="pt-2 flex justify-center">
            <div className="bg-black/30 p-1 rounded-2xl flex items-center gap-1 border border-white/10">
              <button
                onClick={() => setActiveTab("lapor")}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition ${
                  activeTab === "lapor"
                    ? "bg-emerald-500 text-slate-950 shadow-md font-extrabold"
                    : "text-white/80 hover:text-white"
                }`}
              >
                + Buat Laporan Cepat
              </button>
              <button
                onClick={() => setActiveTab("lacak")}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition ${
                  activeTab === "lacak"
                    ? "bg-emerald-500 text-slate-950 shadow-md font-extrabold"
                    : "text-white/80 hover:text-white"
                }`}
              >
                🔍 Lacak Status Tiket
              </button>
            </div>
          </div>
        </div>

        {/* Tab 1: Form Lapor Cepat */}
        {activeTab === "lapor" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-200 space-y-6">
            {createdTicketNumber ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Alhamdulillah! Laporan Anda Telah Diterima
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Tim Sarana & Prasarana SIT Yaa Bunayya telah menerima laporan Anda. Simpan nomor tiket berikut untuk memantau proses pengerjaan:
                </p>
                <div className="inline-block p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-500 text-xl font-mono font-black text-emerald-950">
                  {createdTicketNumber}
                </div>
                <div className="pt-4 flex justify-center gap-3">
                  <button
                    onClick={() => {
                      setTrackingNumber(createdTicketNumber);
                      setActiveTab("lacak");
                      setCreatedTicketNumber(null);
                    }}
                    className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs"
                  >
                    Lacak Status Tiket Ini
                  </button>
                  <button
                    onClick={() => {
                      setCreatedTicketNumber(null);
                      setTitle("");
                      setDescription("");
                    }}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl"
                  >
                    Kirim Laporan Lain
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleLaporSubmit} className="space-y-4 text-xs">
                {/* Reporter identity */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">
                      Nama Lengkap Pelapor <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      placeholder="Contoh: Bunda Rini / Ustadz Hasan"
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Nomor WhatsApp</label>
                    <input
                      type="tel"
                      value={reporterPhone}
                      onChange={(e) => setReporterPhone(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Unit Sekolah</label>
                    <select
                      value={reporterUnit}
                      onChange={(e) => setReporterUnit(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="TKIT Yaa Bunayya">TKIT Yaa Bunayya</option>
                      <option value="SDIT Yaa Bunayya">SDIT Yaa Bunayya</option>
                      <option value="SMPIT Yaa Bunayya">SMPIT Yaa Bunayya</option>
                      <option value="Masjid Al-Bunayya">Masjid Al-Bunayya</option>
                      <option value="Asrama Tahfidz">Asrama Tahfidz</option>
                    </select>
                  </div>
                </div>

                {/* Problem title */}
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Judul Fasilitas / Masalah <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Kran Wastafel Cuci Tangan Depan Kantin Patah"
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    required
                  />
                </div>

                {/* Category & Location */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Kategori Fasilitas</label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      {categoriesList.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Lokasi Ruangan</label>
                    <select
                      value={locationId}
                      onChange={(e) => setLocationId(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      {locationsList.map((l) => (
                        <option key={l.id} value={l.id}>
                          [{l.unit}] {l.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Deskripsi Detail Masalah <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan kondisi kerusakan agar tim teknisi membawa peralatan yang tepat..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    required
                  />
                </div>

                {/* Photo URL */}
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Foto Bukti Kerusakan (Opsional URL)
                  </label>
                  <input
                    type="url"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl font-bold text-sm shadow-md shadow-emerald-950/20 flex items-center justify-center gap-2 transition"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Mengirim Laporan...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Kirim Laporan Fasilitas</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Tab 2: Lacak Status Tiket */}
        {activeTab === "lacak" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-200 space-y-6">
            <form onSubmit={handleTrackSubmit} className="space-y-3">
              <label className="block text-xs font-bold text-slate-800">
                Masukkan Kode Tiket Laporan Anda:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Contoh: YB-2025-0101"
                  className="flex-1 p-3 rounded-xl border border-slate-300 text-sm font-mono uppercase focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={isTracking}
                  className="px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center gap-2"
                >
                  {isTracking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>Cari Tiket</span>
                </button>
              </div>
            </form>

            {trackError && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{trackError}</span>
              </div>
            )}

            {trackedTicket && (
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 animate-in fade-in-50 duration-200">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <span className="font-mono font-bold text-sm text-emerald-900 bg-emerald-100 px-2.5 py-1 rounded-lg">
                      {trackedTicket.ticketNumber}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900 mt-2">
                      {trackedTicket.title}
                    </h3>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getStatusInfo(trackedTicket.status).badgeClass}`}>
                    {getStatusInfo(trackedTicket.status).label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Lokasi Ruangan:</span>
                    <span className="font-bold text-slate-800">{trackedTicket.locationName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Pelapor:</span>
                    <span className="font-bold text-slate-800">{trackedTicket.reporterName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Teknisi PIC:</span>
                    <span className="font-bold text-slate-800">
                      {trackedTicket.technicianName || "Belum Ditugaskan"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Tanggal Lapor:</span>
                    <span className="font-bold text-slate-800">{formatIndoDate(trackedTicket.createdAt, true)}</span>
                  </div>
                </div>

                {trackedTicket.actionTaken && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950">
                    <strong>Catatan Pengerjaan Teknisi:</strong>
                    <p className="mt-0.5">{trackedTicket.actionTaken}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

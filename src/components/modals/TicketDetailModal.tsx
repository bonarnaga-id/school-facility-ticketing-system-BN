"use client";

import React, { useState, useEffect } from "react";
import { Ticket, Sparepart, TicketStatus } from "@/types";
import { useApp } from "@/context/AppContext";
import {
  X,
  Clock,
  MapPin,
  Tag,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Send,
  Printer,
  Trash2,
  Star,
  Plus,
  Package,
  Wrench,
  Loader2,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { formatIndoDate, formatRupiah, getPriorityInfo, getStatusInfo, formatRelativeTime } from "@/lib/utils";
import { SpkPrintModal } from "./SpkPrintModal";

interface TicketDetailModalProps {
  ticketId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TicketDetailModal({ ticketId, isOpen, onClose }: TicketDetailModalProps) {
  const { currentUser, usersList, addToast, triggerRefresh } = useApp();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [isSendingComment, setIsSendingComment] = useState(false);

  // Spareparts modal inside detail
  const [availableSpareparts, setAvailableSpareparts] = useState<Sparepart[]>([]);
  const [selectedSparepartId, setSelectedSparepartId] = useState("");
  const [sparepartQty, setSparepartQty] = useState(1);
  const [isAddingSparepart, setIsAddingSparepart] = useState(false);
  const [showSparepartForm, setShowSparepartForm] = useState(false);

  // Completion modal state
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [actionTakenInput, setActionTakenInput] = useState("");
  const [completionPhotoInput, setCompletionPhotoInput] = useState("");

  // Rating modal state
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [feedbackInput, setFeedbackInput] = useState("");

  // SPK print modal state
  const [showSpkModal, setShowSpkModal] = useState(false);

  useEffect(() => {
    if (!isOpen || !ticketId) return;

    async function loadTicket() {
      try {
        setLoading(true);
        const [ticketRes, sparepartsRes] = await Promise.all([
          fetch(`/api/tickets/${ticketId}`),
          fetch("/api/spareparts"),
        ]);

        const ticketData = await ticketRes.json();
        const sparepartsData = await sparepartsRes.json();

        if (ticketData.success) {
          setTicket(ticketData.data);
          setActionTakenInput(ticketData.data.actionTaken || "");
          setCompletionPhotoInput(ticketData.data.completionPhotoUrl || "");
        }
        if (sparepartsData.success) {
          setAvailableSpareparts(sparepartsData.data);
          if (sparepartsData.data.length > 0) {
            setSelectedSparepartId(String(sparepartsData.data[0].id));
          }
        }
      } catch (err) {
        console.error("Error loading ticket detail:", err);
      } finally {
        setLoading(false);
      }
    }

    loadTicket();
  }, [ticketId, isOpen]);

  if (!isOpen || !ticketId) return null;

  const handleUpdateStatus = async (newStatus: TicketStatus, customNotes?: string) => {
    try {
      setIsUpdating(true);
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          notes: customNotes,
          actorName: currentUser?.name || "Staf Sarpras",
          actorRole: currentUser?.title || currentUser?.role || "Staf Sarpras",
        }),
      });

      const data = await res.json();
      if (data.success) {
        addToast(`Status tiket berhasil diubah menjadi ${newStatus.replace(/_/g, " ").toUpperCase()}`, "success");
        // Reload ticket
        const refreshed = await fetch(`/api/tickets/${ticketId}`).then((r) => r.json());
        if (refreshed.success) setTicket(refreshed.data);
        triggerRefresh();
      } else {
        addToast(data.error || "Gagal mengubah status", "error");
      }
    } catch {
      addToast("Terjadi kesalahan jaringan", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAssignTechnician = async (techId: string) => {
    try {
      setIsUpdating(true);
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignedTechnicianId: techId,
          actorName: currentUser?.name || "Kepala Sarpras",
          actorRole: currentUser?.title || "Kepala Sarpras",
        }),
      });

      const data = await res.json();
      if (data.success) {
        addToast("Teknisi berhasil ditugaskan!", "success");
        const refreshed = await fetch(`/api/tickets/${ticketId}`).then((r) => r.json());
        if (refreshed.success) setTicket(refreshed.data);
        triggerRefresh();
      } else {
        addToast(data.error || "Gagal menugaskan teknisi", "error");
      }
    } catch {
      addToast("Terjadi kesalahan jaringan", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setIsSendingComment(true);
      const res = await fetch(`/api/tickets/${ticketId}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: newComment.trim(),
          userName: currentUser?.name || "Pengguna",
          userRole: currentUser?.title || currentUser?.role || "Staf",
          actionType: "comment",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setNewComment("");
        const refreshed = await fetch(`/api/tickets/${ticketId}`).then((r) => r.json());
        if (refreshed.success) setTicket(refreshed.data);
        addToast("Komentar ditambahkan ke linimasa", "success");
      }
    } catch {
      addToast("Gagal mengirim komentar", "error");
    } finally {
      setIsSendingComment(false);
    }
  };

  const handleAddSparepartUsage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSparepartId) return;

    try {
      setIsAddingSparepart(true);
      const res = await fetch(`/api/tickets/${ticketId}/spareparts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sparepartId: selectedSparepartId,
          quantityUsed: sparepartQty,
          recordedBy: currentUser?.name || "Teknisi Sarpras",
        }),
      });

      const data = await res.json();
      if (data.success) {
        addToast("Suku cadang berhasil dicatat & stok dikurangi", "success");
        setShowSparepartForm(false);
        const refreshed = await fetch(`/api/tickets/${ticketId}`).then((r) => r.json());
        if (refreshed.success) setTicket(refreshed.data);
        triggerRefresh();
      } else {
        addToast(data.error || "Gagal mencatat suku cadang", "error");
      }
    } catch {
      addToast("Terjadi kesalahan jaringan", "error");
    } finally {
      setIsAddingSparepart(false);
    }
  };

  const handleCompleteTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionTakenInput.trim()) {
      addToast("Harap isi catatan tindakan pengerjaan teknisi", "warning");
      return;
    }

    try {
      setIsUpdating(true);
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "selesai",
          actionTaken: actionTakenInput.trim(),
          completionPhotoUrl:
            completionPhotoInput.trim() ||
            "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
          actorName: currentUser?.name || "Teknisi Sarpras",
          actorRole: currentUser?.title || "Teknisi Sarpras",
          notes: `Pengerjaan diselesaikan: ${actionTakenInput.trim()}`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        addToast("Alhamdulillah! Tiket berhasil diselesaikan", "success");
        setShowCompletionForm(false);
        const refreshed = await fetch(`/api/tickets/${ticketId}`).then((r) => r.json());
        if (refreshed.success) setTicket(refreshed.data);
        triggerRefresh();
      }
    } catch {
      addToast("Gagal menyelesaikan tiket", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsUpdating(true);
      const res = await fetch(`/api/tickets/${ticketId}/rating`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: ratingInput,
          feedbackComment: feedbackInput.trim(),
          reporterName: currentUser?.name || "Pelapor",
        }),
      });

      const data = await res.json();
      if (data.success) {
        addToast("Jazakumullah khairan! Penilaian Anda telah tersimpan", "success");
        setShowRatingForm(false);
        const refreshed = await fetch(`/api/tickets/${ticketId}`).then((r) => r.json());
        if (refreshed.success) setTicket(refreshed.data);
        triggerRefresh();
      }
    } catch {
      addToast("Gagal menyimpan ulasan", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteTicket = async () => {
    if (!confirm("Apakah Anda yakin ingin menghapus tiket ini secara permanen?")) return;

    try {
      const res = await fetch(`/api/tickets/${ticketId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        addToast("Tiket berhasil dihapus", "success");
        onClose();
        triggerRefresh();
      }
    } catch {
      addToast("Gagal menghapus tiket", "error");
    }
  };

  const technicians = usersList.filter(
    (u) => u.role === "teknisi_sarpras" || u.role === "kepala_sarpras" || u.role === "admin"
  );

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-6 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 px-6 py-4 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-sm bg-emerald-700/60 px-3 py-1 rounded-lg border border-emerald-400/30">
                {ticket?.ticketNumber || "Memuat..."}
              </span>
              {ticket && (
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getPriorityInfo(ticket.priority).badgeClass}`}>
                  Prioritas {ticket.priority}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSpkModal(true)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition flex items-center gap-1.5"
                title="Cetak SPK"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak SPK</span>
              </button>

              {(currentUser?.role === "admin" || currentUser?.role === "kepala_sarpras") && (
                <button
                  onClick={handleDeleteTicket}
                  className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white transition"
                  title="Hapus Tiket"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body Content (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-700" />
                <span className="text-xs text-slate-500 font-medium">Memuat rincian tiket fasilitas...</span>
              </div>
            ) : !ticket ? (
              <div className="text-center py-10 text-slate-500">Tiket tidak ditemukan.</div>
            ) : (
              <>
                {/* Workflow Status Progression Stepper */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                    <span>Alur Pengerjaan Sarpras</span>
                    <span className={`px-2.5 py-0.5 rounded-full border ${getStatusInfo(ticket.status).badgeClass}`}>
                      {getStatusInfo(ticket.status).label}
                    </span>
                  </div>

                  {/* Stepper Dots */}
                  <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                    {[
                      { key: "menunggu_konfirmasi", label: "1. Konfirmasi" },
                      { key: "ditugaskan", label: "2. Penugasan" },
                      { key: "sedang_dikerjakan", label: "3. Pengerjaan" },
                      { key: "selesai", label: "4. Selesai & Review" },
                    ].map((step, idx) => {
                      const statuses = ["menunggu_konfirmasi", "ditugaskan", "sedang_dikerjakan", "selesai"];
                      const currentIdx = statuses.indexOf(ticket.status);
                      const isCompleted = currentIdx >= idx;
                      const isCurrent = ticket.status === step.key;

                      return (
                        <div
                          key={step.key}
                          className={`p-2 rounded-lg border font-semibold transition ${
                            isCurrent
                              ? "bg-emerald-700 text-white border-emerald-800 shadow-xs"
                              : isCompleted
                              ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                              : "bg-white text-slate-400 border-slate-200"
                          }`}
                        >
                          {step.label}
                        </div>
                      );
                    })}
                  </div>

                  {/* Action Buttons for Current Status */}
                  <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-600">
                      Tindakan cepat status saat ini:
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {ticket.status === "menunggu_konfirmasi" && (
                        <button
                          disabled={isUpdating}
                          onClick={() => handleUpdateStatus("sedang_dikerjakan", "Tiket langsung diproses pengerjaan.")}
                          className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition"
                        >
                          Mulai Pengerjaan
                        </button>
                      )}

                      {ticket.status === "ditugaskan" && (
                        <button
                          disabled={isUpdating}
                          onClick={() => handleUpdateStatus("sedang_dikerjakan")}
                          className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition"
                        >
                          Mulai Pengerjaan Sekarang
                        </button>
                      )}

                      {(ticket.status === "sedang_dikerjakan" || ticket.status === "ditugaskan") && (
                        <>
                          <button
                            disabled={isUpdating}
                            onClick={() => handleUpdateStatus("menunggu_sparepart")}
                            className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-lg transition"
                          >
                            Set: Tunggu Suku Cadang
                          </button>
                          <button
                            onClick={() => setShowCompletionForm(true)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                          >
                            ✓ Tandai Selesai & Upload Bukti
                          </button>
                        </>
                      )}

                      {ticket.status === "menunggu_sparepart" && (
                        <button
                          disabled={isUpdating}
                          onClick={() => handleUpdateStatus("sedang_dikerjakan", "Suku cadang tiba, melanjutkan perbaikan.")}
                          className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition"
                        >
                          Suku Cadang Siap (Lanjut Kerja)
                        </button>
                      )}

                      {ticket.status === "selesai" && !ticket.rating && (
                        <button
                          onClick={() => setShowRatingForm(true)}
                          className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>Beri Nilai & Ulasan</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Main Problem Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Left Column: Details & Photos (2 Cols) */}
                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 leading-snug">{ticket.title}</h2>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                        {ticket.description}
                      </p>
                    </div>

                    {/* Photos Grid: Before & After */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {ticket.photoUrl && (
                        <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                          <div className="p-2 bg-slate-100 text-[11px] font-bold text-slate-700 border-b border-slate-200 flex items-center justify-between">
                            <span>Foto Kerusakan (Sebelum)</span>
                            <span className="text-rose-600">Pelapor</span>
                          </div>
                          <img
                            src={ticket.photoUrl}
                            alt="Bukti Sebelum"
                            className="w-full h-40 object-cover hover:scale-105 transition duration-300"
                          />
                        </div>
                      )}

                      {ticket.completionPhotoUrl && (
                        <div className="rounded-xl border border-emerald-200 overflow-hidden bg-emerald-50/50">
                          <div className="p-2 bg-emerald-100 text-[11px] font-bold text-emerald-900 border-b border-emerald-200 flex items-center justify-between">
                            <span>Foto Hasil Perbaikan (Sesudah)</span>
                            <span className="text-emerald-700">✓ Selesai</span>
                          </div>
                          <img
                            src={ticket.completionPhotoUrl}
                            alt="Bukti Sesudah"
                            className="w-full h-40 object-cover hover:scale-105 transition duration-300"
                          />
                        </div>
                      )}
                    </div>

                    {/* Action Taken Note if any */}
                    {ticket.actionTaken && (
                      <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                        <div className="font-bold text-emerald-950 mb-1 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          <span>Laporan Hasil Pengerjaan Teknisi:</span>
                        </div>
                        <p className="text-emerald-900 leading-relaxed">{ticket.actionTaken}</p>
                      </div>
                    )}

                    {/* Rating Banner if rated */}
                    {ticket.rating && (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs flex items-start gap-3">
                        <div className="flex items-center gap-1 text-amber-500 mt-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${i < (ticket.rating || 0) ? "fill-amber-500" : "text-slate-300"}`}
                            />
                          ))}
                        </div>
                        <div>
                          <div className="font-bold text-amber-950">
                            Ulasan Pelapor ({ticket.rating}/5 Bintang)
                          </div>
                          <p className="text-amber-900 mt-0.5 italic">
                            &quot;{ticket.feedbackComment || "Pengerjaan sangat baik dan memuaskan."}&quot;
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Metadata & Technician info (1 Col) */}
                  <div className="space-y-4">
                    {/* Location & Category Box */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                      <div>
                        <span className="text-slate-500 block mb-0.5">Lokasi Ruangan:</span>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                          <span>{ticket.locationName}</span>
                        </div>
                        <span className="text-[11px] text-slate-500">{ticket.locationBuilding}</span>
                      </div>

                      <div className="pt-2 border-t border-slate-200">
                        <span className="text-slate-500 block mb-0.5">Kategori Fasilitas:</span>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-indigo-700" />
                          <span>{ticket.categoryName}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200">
                        <span className="text-slate-500 block mb-0.5">Target SLA Penyelesaian:</span>
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>{formatIndoDate(ticket.dueDate, true)}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200">
                        <span className="text-slate-500 block mb-0.5">Pelapor:</span>
                        <div className="font-bold text-slate-900">{ticket.reporterName}</div>
                        <span className="text-[11px] text-slate-500">{ticket.reporterRole} ({ticket.reporterUnit})</span>
                      </div>
                    </div>

                    {/* Technician Assignment Box */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">Teknisi Penanggung Jawab:</span>
                        <UserCheck className="w-4 h-4 text-emerald-700" />
                      </div>

                      <select
                        value={ticket.assignedTechnicianId || ""}
                        onChange={(e) => handleAssignTechnician(e.target.value)}
                        className="w-full p-2 rounded-lg border border-slate-300 text-xs bg-white focus:ring-2 focus:ring-emerald-500 font-semibold"
                      >
                        <option value="">-- Belum Ditugaskan --</option>
                        {technicians.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.title || t.role})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Cost & Suku Cadang Summary */}
                    <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2 text-xs">
                      <div className="flex items-center justify-between font-bold text-emerald-950">
                        <span>Biaya Riil Sarpras:</span>
                        <span className="text-sm text-emerald-800">{formatRupiah(ticket.actualCost)}</span>
                      </div>
                      <div className="text-[11px] text-emerald-800/80">
                        Estimasi awal: {formatRupiah(ticket.estimatedCost)}
                      </div>
                      <button
                        onClick={() => setShowSparepartForm(true)}
                        className="w-full py-1.5 px-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-[11px] flex items-center justify-center gap-1.5 transition"
                      >
                        <Package className="w-3.5 h-3.5" />
                        <span>+ Catat Suku Cadang Terpakai</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Suku Cadang Used List */}
                {ticket.sparepartUsages && ticket.sparepartUsages.length > 0 && (
                  <div className="border-t border-slate-200 pt-4">
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                      Suku Cadang & Material Terpakai:
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ticket.sparepartUsages.map((usage) => (
                        <div
                          key={usage.id}
                          className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{usage.sparepartName}</span>
                            <div className="text-[10px] text-slate-500">
                              {usage.quantityUsed} {usage.sparepartUnit} • {formatRupiah(usage.unitCost)} / unit
                            </div>
                          </div>
                          <span className="font-bold text-emerald-800">{formatRupiah(usage.totalCost)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Activity Timeline & Comment Stream */}
                <div className="border-t border-slate-200 pt-4 space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Linimasa Aktivitas & Catatan Pengerjaan
                  </h3>

                  {/* Comment input form */}
                  <form onSubmit={handleSendComment} className="flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Tulis catatan, koordinasi, atau pembaruan pengerjaan..."
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white text-slate-900"
                    />
                    <button
                      type="submit"
                      disabled={isSendingComment || !newComment.trim()}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Kirim</span>
                    </button>
                  </form>

                  {/* Activities Stream */}
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {ticket.activities?.map((act) => (
                      <div
                        key={act.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">
                            {act.userName}{" "}
                            <span className="text-[10px] font-normal text-slate-500">
                              ({act.userRole})
                            </span>
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {formatRelativeTime(act.createdAt)}
                          </span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{act.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Completion Modal */}
      {showCompletionForm && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <h3 className="font-bold text-base text-slate-900 mb-1">
              Selesaikan Pengerjaan Tiket Fasilitas
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Cantumkan catatan teknis dan foto bukti hasil pengerjaan.
            </p>

            <form onSubmit={handleCompleteTicket} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Catatan Tindakan Perbaikan <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={actionTakenInput}
                  onChange={(e) => setActionTakenInput(e.target.value)}
                  placeholder="Contoh: Penggantian kran Onda kuningan baru dan pengetesan debit air wudhu..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  URL Foto Bukti Selesai (Opsional)
                </label>
                <input
                  type="url"
                  value={completionPhotoInput}
                  onChange={(e) => setCompletionPhotoInput(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCompletionForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold"
                >
                  Simpan & Tandai Selesai
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sparepart Record Modal */}
      {showSparepartForm && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <h3 className="font-bold text-base text-slate-900 mb-1">
              Catat Suku Cadang Terpakai
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Stok gudang sarpras akan dikurangi dan biaya tiket akan diakumulasikan otomatis.
            </p>

            <form onSubmit={handleAddSparepartUsage} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">Pilih Suku Cadang</label>
                <select
                  value={selectedSparepartId}
                  onChange={(e) => setSelectedSparepartId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                >
                  {availableSpareparts.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name} (Stok: {sp.stockQty} {sp.unit}) - {formatRupiah(sp.unitPrice)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">Jumlah Pemakaian</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={sparepartQty}
                  onChange={(e) => setSparepartQty(parseInt(e.target.value) || 1)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSparepartForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isAddingSparepart}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold"
                >
                  Simpan Pemakaian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rating & Review Form */}
      {showRatingForm && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <h3 className="font-bold text-base text-slate-900 mb-1">
              Beri Penilaian & Ulasan Perbaikan
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Masukan Anda membantu meningkatkan mutu layanan Sarpras SIT Yaa Bunayya.
            </p>

            <form onSubmit={handleSubmitRating} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-800 mb-2">Bintang Kepuasan</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRatingInput(star)}
                      className="p-1.5 rounded-lg hover:bg-amber-50 transition"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= ratingInput
                            ? "fill-amber-500 text-amber-500"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="font-bold text-sm text-amber-700 ml-2">
                    {ratingInput} / 5 Bintang
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">
                  Komentar / Masukan Anda
                </label>
                <textarea
                  rows={3}
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  placeholder="Alhamdulillah sangat puas, pengerjaan cepat dan rapi..."
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRatingForm(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold"
                >
                  Kirim Penilaian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SPK Print Preview Modal */}
      <SpkPrintModal
        ticket={ticket}
        isOpen={showSpkModal}
        onClose={() => setShowSpkModal(false)}
      />
    </>
  );
}

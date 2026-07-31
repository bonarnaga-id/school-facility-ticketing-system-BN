"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useApp } from "@/context/AppContext";
import {
  CalendarCheck2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Wrench,
  Check,
  RotateCcw,
  Sparkles,
  Loader2,
  X,
  Trash2,
  ArrowRight,
  ShieldCheck,
  School,
} from "lucide-react";
import { PreventiveSchedule, ChecklistItem } from "@/types";
import { formatIndoDate } from "@/lib/utils";

export default function PreventivePage() {
  const { categoriesList, locationsList, usersList, setIsNewTicketModalOpen, addToast, refreshKey, triggerRefresh } = useApp();
  const [schedules, setSchedules] = useState<PreventiveSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  // Add modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [titleInput, setTitleInput] = useState("");
  const [freqInput, setFreqInput] = useState<"mingguan" | "bulanan" | "triwulan" | "semesteran" | "tahunan">("bulanan");
  const [locInput, setLocInput] = useState("");
  const [catInput, setCatInput] = useState("");
  const [techInput, setTechInput] = useState("");
  const [nextDateInput, setNextDateInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [rawChecklist, setRawChecklist] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadSchedules() {
      try {
        setLoading(true);
        const res = await fetch("/api/preventive");
        const data = await res.json();
        if (data.success) {
          setSchedules(data.data);
        }
      } catch (err) {
        console.error("Error loading schedules:", err);
      } finally {
        setLoading(false);
      }
    }

    loadSchedules();
  }, [refreshKey]);

  const handleToggleChecklist = async (scheduleId: number, itemIdx: number) => {
    const targetSchedule = schedules.find((s) => s.id === scheduleId);
    if (!targetSchedule) return;

    let items: ChecklistItem[] = [];
    try {
      items = typeof targetSchedule.checklistItems === "string"
        ? JSON.parse(targetSchedule.checklistItems)
        : targetSchedule.checklistItems;
    } catch {
      items = [];
    }

    items[itemIdx].checked = !items[itemIdx].checked;

    // Optimistic UI update
    setSchedules((prev) =>
      prev.map((s) => (s.id === scheduleId ? { ...s, checklistItems: items } : s))
    );

    try {
      await fetch(`/api/preventive/${scheduleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checklistItems: items }),
      });
    } catch (err) {
      console.error("Failed to save checklist toggle:", err);
    }
  };

  const handleCompleteSchedule = async (scheduleId: number) => {
    try {
      const res = await fetch(`/api/preventive/${scheduleId}/complete`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        addToast("Inspeksi rutin selesai! Jadwal periode berikutnya otomatis dimajukan.", "success");
        triggerRefresh();
      }
    } catch {
      addToast("Gagal menyelesaikan inspeksi", "error");
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    if (!confirm("Hapus jadwal pemeliharaan rutin ini?")) return;
    try {
      const res = await fetch(`/api/preventive/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        addToast("Jadwal berhasil dihapus", "success");
        triggerRefresh();
      }
    } catch {
      addToast("Gagal menghapus jadwal", "error");
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || !nextDateInput) {
      addToast("Judul dan tanggal jadwal wajib diisi", "warning");
      return;
    }

    const items: ChecklistItem[] = rawChecklist
      .split("\n")
      .filter((line) => line.trim())
      .map((line, idx) => ({
        id: `c_${idx + 1}`,
        label: line.trim(),
        checked: false,
      }));

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/preventive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: titleInput.trim(),
          frequency: freqInput,
          locationId: locInput || (locationsList[0]?.id ? String(locationsList[0].id) : null),
          categoryId: catInput || (categoriesList[0]?.id ? String(categoriesList[0].id) : null),
          assignedTechnicianId: techInput || null,
          nextDueDate: nextDateInput,
          checklistItems: items,
          notes: notesInput.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        addToast("Jadwal pemeliharaan baru berhasil dibuat!", "success");
        setIsModalOpen(false);
        setTitleInput("");
        setRawChecklist("");
        setNotesInput("");
        triggerRefresh();
      }
    } catch {
      addToast("Terjadi kesalahan jaringan", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const technicians = usersList.filter(
    (u) => u.role === "teknisi_sarpras" || u.role === "kepala_sarpras" || u.role === "admin"
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                Preventive Maintenance
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Jadwal Pemeliharaan Rutin
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Pencegahan dini kerusakan fasilitas melalui inspeksi terjadwal berkala (AC, Tandon Air, APAR, Genset).
            </p>
          </div>

          <button
            onClick={() => {
              setNextDateInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]);
              setIsModalOpen(true);
            }}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-950/20 flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Buat Jadwal Rutin Baru</span>
          </button>
        </div>

        {/* Schedules Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            <div className="col-span-full py-16 text-center flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-700" />
              <span className="text-xs text-slate-400">Memuat jadwal pemeliharaan...</span>
            </div>
          ) : schedules.length === 0 ? (
            <div className="col-span-full py-16 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
              Belum ada jadwal pemeliharaan rutin.
            </div>
          ) : (
            schedules.map((schedule) => {
              let items: ChecklistItem[] = [];
              try {
                items = typeof schedule.checklistItems === "string"
                  ? JSON.parse(schedule.checklistItems)
                  : schedule.checklistItems || [];
              } catch {
                items = [];
              }

              const checkedCount = items.filter((i) => i.checked).length;
              const totalItems = items.length;
              const isAllChecked = totalItems > 0 && checkedCount === totalItems;

              return (
                <div
                  key={schedule.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 capitalize">
                        Frekuensi {schedule.frequency}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleDeleteSchedule(schedule.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition"
                          title="Hapus Jadwal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 leading-snug">
                      {schedule.title}
                    </h3>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Lokasi:</span>
                        <span className="font-bold text-slate-800">{schedule.locationName || "-"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Jatuh Tempo:</span>
                        <span className="font-bold text-emerald-800">
                          {formatIndoDate(schedule.nextDueDate)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Teknisi PIC:</span>
                        <span className="font-semibold text-slate-700">{schedule.technicianName || "-"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Terakhir Dilakukan:</span>
                        <span className="font-medium text-slate-700">{formatIndoDate(schedule.lastDoneDate)}</span>
                      </div>
                    </div>

                    {/* Interactive Checklist Items */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                        <span>Checklist Poin Inspeksi:</span>
                        <span className="text-[11px] font-semibold text-emerald-700">
                          {checkedCount}/{totalItems} Selesai
                        </span>
                      </div>

                      <div className="space-y-1.5 bg-slate-50/60 p-3 rounded-xl border border-slate-100 max-h-48 overflow-y-auto">
                        {items.map((item, idx) => (
                          <label
                            key={idx}
                            onClick={() => handleToggleChecklist(schedule.id, idx)}
                            className="flex items-start gap-2.5 text-xs text-slate-800 cursor-pointer select-none hover:bg-white p-1 rounded-lg transition"
                          >
                            <input
                              type="checkbox"
                              checked={item.checked}
                              onChange={() => {}}
                              className="mt-0.5 w-4 h-4 rounded text-emerald-700 focus:ring-emerald-500 border-slate-300"
                            />
                            <span className={item.checked ? "line-through text-slate-400" : "font-medium"}>
                              {item.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      onClick={() => setIsNewTicketModalOpen(true)}
                      className="text-xs text-rose-700 hover:underline font-semibold flex items-center gap-1"
                    >
                      <span>Temukan Rusak? Buat Tiket</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleCompleteSchedule(schedule.id)}
                      className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition"
                    >
                      <Check className="w-4 h-4" />
                      <span>Selesai & Majukan Jadwal</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add Schedule Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-base text-slate-900">
                  Buat Jadwal Pemeliharaan Rutin
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Nama Kegiatan Pemeliharaan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    placeholder="Contoh: Kuras Tandon & Pengecekan Radar Air Masjid Al-Bunayya"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Frekuensi Rutin</label>
                    <select
                      value={freqInput}
                      onChange={(e: any) => setFreqInput(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="mingguan">Mingguan (Tiap 7 Hari)</option>
                      <option value="bulanan">Bulanan (Tiap Bulan)</option>
                      <option value="triwulan">Triwulan (Tiap 3 Bulan)</option>
                      <option value="semesteran">Semesteran (Tiap 6 Bulan)</option>
                      <option value="tahunan">Tahunan (Tiap Tahun)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Jadwal Pertama</label>
                    <input
                      type="date"
                      value={nextDateInput}
                      onChange={(e) => setNextDateInput(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Lokasi Fasilitas</label>
                    <select
                      value={locInput}
                      onChange={(e) => setLocInput(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      {locationsList.map((l) => (
                        <option key={l.id} value={l.id}>
                          [{l.unit}] {l.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Teknisi Penanggung Jawab</label>
                    <select
                      value={techInput}
                      onChange={(e) => setTechInput(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="">-- Pilih Teknisi PIC --</option>
                      {technicians.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Checklist Poin Inspeksi (1 baris per poin)
                  </label>
                  <textarea
                    rows={4}
                    value={rawChecklist}
                    onChange={(e) => setRawChecklist(e.target.value)}
                    placeholder="Contoh:&#10;Cek tekanan gas freon&#10;Bersihkan filter udara indoor&#10;Cek saluran buangan air"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold"
                  >
                    {isSubmitting ? "Menyimpan..." : "Simpan Jadwal"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

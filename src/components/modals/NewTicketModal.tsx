"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { X, Sparkles, Image as ImageIcon, MapPin, Tag, AlertCircle, Check, Loader2 } from "lucide-react";
import { TicketPriority } from "@/types";

const FACILITY_PRESETS = [
  {
    title: "AC Ruangan Bocor & Kurang Dingin",
    description: "AC meneteskan air ke lantai/karpet dan hembusan angin terasa kurang sejuk.",
    catCode: "ac_pendingin",
    priority: "tinggi" as TicketPriority,
    photo: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&auto=format&fit=crop&q=80",
  },
  {
    title: "Kran Air Wudhu / Toilet Bocor Mengucur",
    description: "Kran air dol atau selang wastafel bocor sehingga air terbuang deras.",
    catCode: "sanitasi",
    priority: "darurat" as TicketPriority,
    photo: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&auto=format&fit=crop&q=80",
  },
  {
    title: "Lampu LED Padam / Berkedip",
    description: "Lampu penerangan ruang kelas mati membuat suasana belajar gelap.",
    catCode: "kelistrikan",
    priority: "sedang" as TicketPriority,
    photo: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80",
  },
  {
    title: "Proyektor Buram / Tampilan Bergaris",
    description: "Tampilan slide proyektor tidak fokus atau kabel proyektor tidak terdeteksi.",
    catCode: "it_multimedia",
    priority: "sedang" as TicketPriority,
    photo: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80",
  },
  {
    title: "Meja / Kursi Siswa Goyang & Rusak",
    description: "Baut penahan rangka meja kendor atau alas kursi kayu pecah.",
    catCode: "meubelair",
    priority: "rendah" as TicketPriority,
    photo: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&auto=format&fit=crop&q=80",
  },
  {
    title: "Plafon Rembes Air Hujan / Kerusakan Atap",
    description: "Plafon atap basah rembes air hujan, perlu pemeriksaan talang segera.",
    catCode: "bangunan",
    priority: "tinggi" as TicketPriority,
    photo: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&auto=format&fit=crop&q=80",
  },
];

export function NewTicketModal() {
  const {
    isNewTicketModalOpen,
    setIsNewTicketModalOpen,
    categoriesList,
    locationsList,
    currentUser,
    addToast,
    triggerRefresh,
  } = useApp();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [locationId, setLocationId] = useState<string>("");
  const [priority, setPriority] = useState<TicketPriority>("sedang");
  const [photoUrl, setPhotoUrl] = useState<string>("");
  const [customPhotoInput, setCustomPhotoInput] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isNewTicketModalOpen) return null;

  const handleApplyPreset = (preset: typeof FACILITY_PRESETS[0]) => {
    setTitle(preset.title);
    setDescription(preset.description);
    setPriority(preset.priority);
    setPhotoUrl(preset.photo);

    const matchingCat = categoriesList.find((c) => c.code === preset.catCode);
    if (matchingCat) {
      setCategoryId(String(matchingCat.id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      addToast("Judul dan deskripsi kendala wajib diisi", "warning");
      return;
    }

    const selectedCat = categoryId || (categoriesList[0]?.id ? String(categoriesList[0].id) : "1");
    const selectedLoc = locationId || (locationsList[0]?.id ? String(locationsList[0].id) : "1");

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId: selectedCat,
          locationId: selectedLoc,
          priority,
          photoUrl: customPhotoInput.trim() || photoUrl || null,
          reporterId: currentUser?.id || null,
          reporterName: currentUser?.name || "Pelapor Sekolah",
          reporterRole: currentUser?.title || currentUser?.role || "Guru / Pegawai",
          reporterPhone: currentUser?.phone || "",
          reporterUnit: currentUser?.unitOrDepartment || "SDIT Yaa Bunayya",
        }),
      });

      const data = await res.json();

      if (data.success) {
        addToast(`Alhamdulillah! Tiket #${data.data.ticketNumber} berhasil dibuat`, "success");
        setIsNewTicketModalOpen(false);
        // Reset fields
        setTitle("");
        setDescription("");
        setPhotoUrl("");
        setCustomPhotoInput("");
        triggerRefresh();
      } else {
        addToast(data.error || "Gagal membuat tiket", "error");
      }
    } catch (err: any) {
      addToast("Terjadi kesalahan jaringan", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden my-8 animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 px-6 py-4 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-600/60 text-emerald-200 text-xs font-semibold px-2 py-0.5 rounded-md uppercase tracking-wider">
                Helpdesk Sarpras
              </span>
              <h2 className="text-lg font-bold">Lapor Kerusakan / Permintaan Sarpras</h2>
            </div>
            <p className="text-xs text-emerald-100/90 mt-0.5">
              SIT Yaa Bunayya Palembang • Respon Cepat & Tanggap
            </p>
          </div>
          <button
            onClick={() => setIsNewTicketModalOpen(false)}
            className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Quick Presets */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Contoh Cepat Masalah Umum (Klik untuk isi instan):</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FACILITY_PRESETS.map((preset, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => handleApplyPreset(preset)}
                  className="text-left text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/80 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-900 transition flex flex-col justify-between group"
                >
                  <span className="font-semibold line-clamp-1 group-hover:text-emerald-800">{preset.title}</span>
                  <span className="text-[10px] text-slate-500 mt-1 capitalize">{preset.priority}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-4">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                Judul Masalah / Fasilitas <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: AC Ruang 4A Abu Bakar Bocor Menetes Air"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm bg-white text-slate-900"
                required
              />
            </div>

            {/* Category & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Kategori Fasilitas <span className="text-red-500">*</span>
                </label>
                <select
                  value={categoryId || (categoriesList[0]?.id ? String(categoriesList[0].id) : "")}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm bg-white text-slate-900"
                >
                  {categoriesList.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} (SLA: ~{cat.defaultSlaHours}j)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Lokasi / Ruangan <span className="text-red-500">*</span>
                </label>
                <select
                  value={locationId || (locationsList[0]?.id ? String(locationsList[0].id) : "")}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm bg-white text-slate-900"
                >
                  {locationsList.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      [{loc.unit}] {loc.name} ({loc.floor})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Priority & Reporter Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Tingkat Prioritas <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["rendah", "sedang", "tinggi", "darurat"] as TicketPriority[]).map((p) => {
                    let color = "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200";
                    if (priority === p) {
                      if (p === "darurat") color = "bg-red-600 text-white font-bold border-red-700 ring-2 ring-red-400";
                      else if (p === "tinggi") color = "bg-amber-600 text-white font-bold border-amber-700 ring-2 ring-amber-400";
                      else if (p === "sedang") color = "bg-blue-600 text-white font-bold border-blue-700 ring-2 ring-blue-400";
                      else color = "bg-slate-700 text-white font-bold border-slate-800 ring-2 ring-slate-400";
                    }
                    return (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setPriority(p)}
                        className={`text-xs py-2 px-1 rounded-lg border capitalize text-center transition ${color}`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Pelapor (Akun Aktif)
                </label>
                <div className="px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-xs flex items-center justify-between">
                  <span className="font-semibold text-slate-800 truncate">
                    {currentUser?.name || "Ustadzah Sarah (Guru SDIT)"}
                  </span>
                  <span className="text-[11px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-medium">
                    {currentUser?.unitOrDepartment || "SDIT"}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                Deskripsi Detail Kendala <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan kondisi kerusakan secara rinci agar teknisi membawa perlengkapan yang sesuai..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm bg-white text-slate-900"
                required
              />
            </div>

            {/* Photo Attachment (Sample or URL) */}
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                  Foto Bukti Kerusakan (Opsional)
                </span>
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoUrl("");
                      setCustomPhotoInput("");
                    }}
                    className="text-xs text-rose-600 hover:underline"
                  >
                    Hapus Foto
                  </button>
                )}
              </label>

              {photoUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 h-32 flex items-center justify-center">
                  <img
                    src={photoUrl}
                    alt="Preview Kerusakan"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[11px] px-2.5 py-1 rounded-md">
                    Foto Kerusakan Terpilih
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    type="url"
                    value={customPhotoInput}
                    onChange={(e) => {
                      setCustomPhotoInput(e.target.value);
                      setPhotoUrl(e.target.value);
                    }}
                    placeholder="Masukkan URL foto atau gunakan salah satu contoh di atas"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="border-t border-slate-200 pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsNewTicketModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white text-sm font-bold shadow-md shadow-emerald-900/20 transition flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan Laporan...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Kirim Laporan Tiket</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useApp } from "@/context/AppContext";
import {
  Boxes,
  Search,
  Plus,
  QrCode,
  MapPin,
  Tag,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Printer,
  X,
  Edit2,
  Trash2,
  Eye,
  Loader2,
  Calendar,
  School,
} from "lucide-react";
import { Asset } from "@/types";
import { formatIndoDate, formatRupiah, getConditionInfo } from "@/lib/utils";

export default function AssetsPage() {
  const { categoriesList, locationsList, setIsNewTicketModalOpen, addToast, refreshKey, triggerRefresh } = useApp();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("semua");
  const [selectedCategory, setSelectedCategory] = useState("semua");
  const [selectedLocation, setSelectedLocation] = useState("semua");

  // Add / Edit modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [locationInput, setLocationInput] = useState("");
  const [brandInput, setBrandInput] = useState("");
  const [serialInput, setSerialInput] = useState("");
  const [conditionInput, setConditionInput] = useState<"baik" | "rusak_ringan" | "rusak_berat">("baik");
  const [valueInput, setValueInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // QR Modal
  const [selectedQrAsset, setSelectedQrAsset] = useState<Asset | null>(null);

  // Detail Drawer
  const [detailAsset, setDetailAsset] = useState<Asset | null>(null);

  useEffect(() => {
    async function loadAssets() {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (selectedCondition !== "semua") params.append("condition", selectedCondition);
        if (selectedCategory !== "semua") params.append("categoryId", selectedCategory);
        if (selectedLocation !== "semua") params.append("locationId", selectedLocation);
        if (searchQuery.trim()) params.append("search", searchQuery.trim());

        const res = await fetch(`/api/assets?${params.toString()}`);
        const data = await res.json();
        if (data.success) {
          setAssets(data.data);
        }
      } catch (err) {
        console.error("Error loading assets:", err);
      } finally {
        setLoading(false);
      }
    }

    loadAssets();
  }, [selectedCondition, selectedCategory, selectedLocation, searchQuery, refreshKey]);

  const handleOpenCreate = () => {
    setEditingAsset(null);
    setNameInput("");
    setCodeInput("");
    setCategoryInput(categoriesList[0]?.id ? String(categoriesList[0].id) : "1");
    setLocationInput(locationsList[0]?.id ? String(locationsList[0].id) : "1");
    setBrandInput("");
    setSerialInput("");
    setConditionInput("baik");
    setValueInput("");
    setNotesInput("");
    setIsFormOpen(true);
  };

  const handleOpenEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setNameInput(asset.name);
    setCodeInput(asset.assetCode);
    setCategoryInput(String(asset.categoryId));
    setLocationInput(String(asset.locationId));
    setBrandInput(asset.brandModel || "");
    setSerialInput(asset.serialNumber || "");
    setConditionInput(asset.condition);
    setValueInput(String(asset.estimatedValue || ""));
    setNotesInput(asset.notes || "");
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      addToast("Nama aset fasilitas wajib diisi", "warning");
      return;
    }

    try {
      setIsSubmitting(true);
      const url = editingAsset ? `/api/assets/${editingAsset.id}` : "/api/assets";
      const method = editingAsset ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput.trim(),
          assetCode: codeInput.trim() || undefined,
          categoryId: categoryInput,
          locationId: locationInput,
          brandModel: brandInput.trim(),
          serialNumber: serialInput.trim(),
          condition: conditionInput,
          estimatedValue: valueInput || "0",
          notes: notesInput.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        addToast(editingAsset ? "Aset berhasil diperbarui!" : "Aset baru berhasil didaftarkan!", "success");
        setIsFormOpen(false);
        triggerRefresh();
      } else {
        addToast(data.error || "Gagal menyimpan aset", "error");
      }
    } catch {
      addToast("Terjadi kesalahan jaringan", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAsset = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus aset fasilitas ini?")) return;

    try {
      const res = await fetch(`/api/assets/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        addToast("Aset berhasil dihapus", "success");
        triggerRefresh();
      }
    } catch {
      addToast("Gagal menghapus aset", "error");
    }
  };

  // Stats calculation
  const totalAssets = assets.length;
  const goodCondition = assets.filter((a) => a.condition === "baik").length;
  const minorDamage = assets.filter((a) => a.condition === "rusak_ringan").length;
  const heavyDamage = assets.filter((a) => a.condition === "rusak_berat").length;
  const totalValue = assets.reduce((sum, a) => sum + Number(a.estimatedValue || 0), 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                Inventaris Sarpras
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Aset & Fasilitas SIT Yaa Bunayya
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Inventarisasi sarana sekolah, penempelan QR code label, dan riwayat pemeliharaan.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-950/20 flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Registrasi Aset Baru</span>
          </button>
        </div>

        {/* Stats Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Total Aset Terdata</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">{totalAssets} Unit</div>
            <span className="text-[10px] text-slate-400">Nilai: {formatRupiah(totalValue)}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-emerald-600 uppercase">Kondisi Baik</span>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1">{goodCondition} Unit</div>
            <span className="text-[10px] text-emerald-600/80">Siap digunakan KBM</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-amber-600 uppercase">Rusak Ringan</span>
            <div className="text-2xl font-extrabold text-amber-700 mt-1">{minorDamage} Unit</div>
            <span className="text-[10px] text-amber-600/80">Butuh servis berkala</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-rose-600 uppercase">Rusak Berat</span>
            <div className="text-2xl font-extrabold text-rose-700 mt-1">{heavyDamage} Unit</div>
            <span className="text-[10px] text-rose-600/80">Perlu penggantian</span>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode aset (AST-), nama barang, merek, atau catatan..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto text-xs">
              <select
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                className="p-2 rounded-xl border border-slate-300 bg-white"
              >
                <option value="semua">Semua Kondisi</option>
                <option value="baik">Kondisi Baik</option>
                <option value="rusak_ringan">Rusak Ringan</option>
                <option value="rusak_berat">Rusak Berat</option>
              </select>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="p-2 rounded-xl border border-slate-300 bg-white"
              >
                <option value="semua">Semua Kategori</option>
                {categoriesList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Assets Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-full py-16 text-center flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-700" />
              <span className="text-xs text-slate-400">Memuat inventaris aset...</span>
            </div>
          ) : assets.length === 0 ? (
            <div className="col-span-full py-16 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
              Tidak ada aset yang sesuai kriteria pencarian.
            </div>
          ) : (
            assets.map((asset) => {
              const conditionInfo = getConditionInfo(asset.condition);

              return (
                <div
                  key={asset.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg border border-slate-200">
                        {asset.assetCode}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${conditionInfo.badgeClass}`}>
                        {conditionInfo.label}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900">{asset.name}</h3>

                    {asset.brandModel && (
                      <p className="text-xs font-semibold text-slate-600">
                        Merek: {asset.brandModel}
                      </p>
                    )}

                    <div className="text-xs text-slate-500 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="truncate">{asset.locationName} ({asset.locationBuilding})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                        <span>{asset.categoryName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <button
                      onClick={() => setSelectedQrAsset(asset)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-semibold flex items-center gap-1 transition"
                      title="Lihat & Cetak QR Code Aset"
                    >
                      <QrCode className="w-3.5 h-3.5 text-slate-700" />
                      <span>Cetak QR</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(asset)}
                        className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition"
                        title="Edit Aset"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteAsset(asset.id)}
                        className="p-1.5 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition"
                        title="Hapus Aset"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Add/Edit Asset Modal */}
        {isFormOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-base text-slate-900">
                  {editingAsset ? "Edit Data Aset Sarpras" : "Pendaftaran Aset Fasilitas Baru"}
                </h3>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Nama Aset / Peralatan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Contoh: AC Daikin 1.5 PK Ruang Kelas 4A"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Kode Aset (Opsional)</label>
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="AST-AC-SD4A"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Kondisi Aset</label>
                    <select
                      value={conditionInput}
                      onChange={(e: any) => setConditionInput(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="baik">Kondisi Baik</option>
                      <option value="rusak_ringan">Rusak Ringan</option>
                      <option value="rusak_berat">Rusak Berat</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Kategori</label>
                    <select
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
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
                    <label className="block font-semibold text-slate-800 mb-1">Lokasi Penempatan</label>
                    <select
                      value={locationInput}
                      onChange={(e) => setLocationInput(e.target.value)}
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

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Merek / Model</label>
                    <input
                      type="text"
                      value={brandInput}
                      onChange={(e) => setBrandInput(e.target.value)}
                      placeholder="Daikin FTKC35TVM4"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Estimasi Nilai (Rp)</label>
                    <input
                      type="number"
                      value={valueInput}
                      onChange={(e) => setValueInput(e.target.value)}
                      placeholder="5800000"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 mb-1">Catatan Tambahan</label>
                  <textarea
                    rows={2}
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Riwayat servis atau keterangan teknis..."
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold"
                  >
                    {isSubmitting ? "Menyimpan..." : "Simpan Data Aset"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Printable QR Code Modal Label */}
        {selectedQrAsset && (
          <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center space-y-4 animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="font-bold text-xs uppercase text-slate-600">Label Barcode Fasilitas</span>
                <button
                  onClick={() => setSelectedQrAsset(null)}
                  className="p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Printable Card Area */}
              <div className="p-4 rounded-xl border-2 border-dashed border-emerald-600 bg-emerald-50/40 space-y-2">
                <div className="flex items-center justify-center gap-1.5 text-xs font-black text-emerald-950 uppercase">
                  <School className="w-4 h-4 text-emerald-700" />
                  <span>SIT YAA BUNAYYA PALEMBANG</span>
                </div>

                {/* SVG QR Code Simulation */}
                <div className="w-36 h-36 mx-auto bg-white p-2.5 rounded-xl border border-slate-300 shadow-xs flex flex-col items-center justify-center">
                  <QrCode className="w-28 h-28 text-slate-900" />
                </div>

                <div className="font-mono font-extrabold text-sm text-slate-900">
                  {selectedQrAsset.assetCode}
                </div>
                <div className="font-bold text-xs text-slate-800 line-clamp-1">
                  {selectedQrAsset.name}
                </div>
                <div className="text-[10px] text-slate-500">
                  {selectedQrAsset.locationName}
                </div>
                <p className="text-[9px] text-emerald-700 font-semibold pt-1">
                  Scan QR untuk lapor kendala fasilitas ini
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  onClick={() => window.print()}
                  className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Label Stiker QR</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

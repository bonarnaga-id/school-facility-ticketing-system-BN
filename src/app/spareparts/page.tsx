"use client";

import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useApp } from "@/context/AppContext";
import {
  Package,
  Search,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Edit2,
  Trash2,
  Loader2,
  X,
  ArrowUpRight,
  TrendingDown,
  Warehouse,
  School,
} from "lucide-react";
import { Sparepart } from "@/types";
import { formatRupiah } from "@/lib/utils";

export default function SparepartsPage() {
  const { addToast, refreshKey, triggerRefresh } = useApp();
  const [spareparts, setSpareparts] = useState<Sparepart[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("semua");

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Sparepart | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("Kelistrikan");
  const [stockInput, setStockInput] = useState<number>(10);
  const [unitInput, setUnitInput] = useState("pcs");
  const [minStockInput, setMinStockInput] = useState<number>(5);
  const [priceInput, setPriceInput] = useState("");
  const [locationStoredInput, setLocationStoredInput] = useState("Gudang Sarpras Utama");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick Restock Modal
  const [restockItem, setRestockItem] = useState<Sparepart | null>(null);
  const [addStockAmount, setAddStockAmount] = useState(10);
  const [isRestocking, setIsRestocking] = useState(false);

  useEffect(() => {
    async function loadSpareparts() {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (selectedCategory !== "semua") params.append("category", selectedCategory);
        if (searchQuery.trim()) params.append("search", searchQuery.trim());

        const res = await fetch(`/api/spareparts?${params.toString()}`);
        const data = await res.json();
        if (data.success) {
          setSpareparts(data.data);
        }
      } catch (err) {
        console.error("Error loading spareparts:", err);
      } finally {
        setLoading(false);
      }
    }

    loadSpareparts();
  }, [selectedCategory, searchQuery, refreshKey]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setNameInput("");
    setCodeInput("");
    setCategoryInput("Kelistrikan");
    setStockInput(10);
    setUnitInput("pcs");
    setMinStockInput(5);
    setPriceInput("");
    setLocationStoredInput("Gudang Sarpras Utama");
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Sparepart) => {
    setEditingItem(item);
    setNameInput(item.name);
    setCodeInput(item.code);
    setCategoryInput(item.category);
    setStockInput(item.stockQty);
    setUnitInput(item.unit);
    setMinStockInput(item.minStock);
    setPriceInput(String(item.unitPrice || ""));
    setLocationStoredInput(item.locationStored);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) {
      addToast("Nama suku cadang wajib diisi", "warning");
      return;
    }

    try {
      setIsSubmitting(true);
      const url = editingItem ? `/api/spareparts/${editingItem.id}` : "/api/spareparts";
      const method = editingItem ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput.trim(),
          code: codeInput.trim() || undefined,
          category: categoryInput,
          stockQty: stockInput,
          unit: unitInput,
          minStock: minStockInput,
          unitPrice: priceInput || "0",
          locationStored: locationStoredInput.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        addToast(editingItem ? "Suku cadang diperbarui!" : "Suku cadang baru ditambahkan!", "success");
        setIsModalOpen(false);
        triggerRefresh();
      }
    } catch {
      addToast("Terjadi kesalahan", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockItem) return;

    try {
      setIsRestocking(true);
      const res = await fetch(`/api/spareparts/${restockItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addStock: addStockAmount,
        }),
      });

      const data = await res.json();
      if (data.success) {
        addToast(`Berhasil menambah +${addStockAmount} ${restockItem.unit} ${restockItem.name}`, "success");
        setRestockItem(null);
        triggerRefresh();
      }
    } catch {
      addToast("Gagal menambah stok", "error");
    } finally {
      setIsRestocking(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus item suku cadang ini?")) return;
    try {
      const res = await fetch(`/api/spareparts/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        addToast("Suku cadang berhasil dihapus", "success");
        triggerRefresh();
      }
    } catch {
      addToast("Gagal menghapus suku cadang", "error");
    }
  };

  // Stats
  const totalStockItems = spareparts.length;
  const lowStockCount = spareparts.filter((s) => s.stockQty <= s.minStock).length;
  const totalInventoryValue = spareparts.reduce((sum, s) => sum + s.stockQty * Number(s.unitPrice || 0), 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                Logistik & Sparepart
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Gudang Suku Cadang Sarpras
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Manajemen stok suku cadang, kran, lampu LED, freon AC, kabel LAN, dan material perbaikan.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-950/20 flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tambah Suku Cadang</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Total Jenis Barang</span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">{totalStockItems} Macam</div>
            <span className="text-[10px] text-slate-400">Siap pasang di unit sekolah</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-amber-600 uppercase">Stok Menipis / Kritis</span>
            <div className="text-2xl font-extrabold text-amber-700 mt-1">{lowStockCount} Macam</div>
            <span className="text-[10px] text-amber-600/80">Mendekati batas aman minimum</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-emerald-600 uppercase">Total Nilai Persediaan</span>
            <div className="text-2xl font-extrabold text-emerald-800 mt-1">{formatRupiah(totalInventoryValue)}</div>
            <span className="text-[10px] text-slate-400">Valuasi inventori sarpras</span>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode sparepart (SP-), nama barang, atau lokasi rak..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 bg-white"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="p-2 rounded-xl border border-slate-300 bg-white text-xs"
            >
              <option value="semua">Semua Kategori</option>
              <option value="Kelistrikan">Kelistrikan & Lampu</option>
              <option value="Plumbing">Plumbing & Sanitasi</option>
              <option value="AC">AC & Pendingin</option>
              <option value="IT">IT & Multimedia</option>
              <option value="Perabot">Perabot & Sipil</option>
            </select>
          </div>
        </div>

        {/* Spareparts Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Kode</th>
                  <th className="py-3.5 px-4">Nama Suku Cadang</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Stok Saat Ini</th>
                  <th className="py-3.5 px-4">Harga Satuan</th>
                  <th className="py-3.5 px-4">Lokasi Rak</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-emerald-700" />
                        <span className="text-xs text-slate-400">Memuat stok suku cadang...</span>
                      </div>
                    </td>
                  </tr>
                ) : spareparts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-slate-400">
                      Tidak ada data suku cadang.
                    </td>
                  </tr>
                ) : (
                  spareparts.map((item) => {
                    const isLow = item.stockQty <= item.minStock;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-900">
                          {item.code}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{item.name}</div>
                          {isLow && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-amber-700 font-bold mt-0.5">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Stok minimum ({item.minStock} {item.unit})</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">{item.category}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`font-extrabold px-2.5 py-0.5 rounded-full text-xs ${
                              isLow
                                ? "bg-amber-100 text-amber-800 border border-amber-300"
                                : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            }`}
                          >
                            {item.stockQty} {item.unit}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-800">
                          {formatRupiah(item.unitPrice)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{item.locationStored}</td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setRestockItem(item);
                                setAddStockAmount(10);
                              }}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg font-bold text-xs transition"
                            >
                              + Restock
                            </button>
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(item.id)}
                              className="p-1 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add/Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-base text-slate-900">
                  {editingItem ? "Edit Data Suku Cadang" : "Tambah Suku Cadang Baru"}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Nama Barang <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Contoh: Kran Air Onda Kuningan 1/2 Inch"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Kode Barang</label>
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="SP-KRN-12"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Kategori</label>
                    <select
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="Kelistrikan">Kelistrikan & Lampu</option>
                      <option value="Plumbing">Plumbing & Sanitasi</option>
                      <option value="AC">AC & Pendingin</option>
                      <option value="IT">IT & Multimedia</option>
                      <option value="Perabot">Perabot & Meja/Kursi</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Stok Awal</label>
                    <input
                      type="number"
                      value={stockInput}
                      onChange={(e) => setStockInput(parseInt(e.target.value) || 0)}
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Satuan</label>
                    <input
                      type="text"
                      value={unitInput}
                      onChange={(e) => setUnitInput(e.target.value)}
                      placeholder="pcs / roll"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Min. Stok</label>
                    <input
                      type="number"
                      value={minStockInput}
                      onChange={(e) => setMinStockInput(parseInt(e.target.value) || 0)}
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Harga Satuan (Rp)</label>
                    <input
                      type="number"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      placeholder="38500"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-800 mb-1">Lokasi Rak Simpan</label>
                    <input
                      type="text"
                      value={locationStoredInput}
                      onChange={(e) => setLocationStoredInput(e.target.value)}
                      placeholder="Kotak Sanitasi - Gudang"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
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
                    Simpan Suku Cadang
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Quick Restock Modal */}
        {restockItem && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
              <h3 className="font-bold text-base text-slate-900 mb-1">
                Restock Suku Cadang
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Menambah persediaan untuk <strong>{restockItem.name}</strong>.
              </p>

              <form onSubmit={handleQuickRestockSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">
                    Tambah Jumlah ({restockItem.unit})
                  </label>
                  <div className="flex items-center gap-2">
                    {[5, 10, 25, 50].map((qty) => (
                      <button
                        type="button"
                        key={qty}
                        onClick={() => setAddStockAmount(qty)}
                        className={`px-3 py-1.5 rounded-lg border font-bold ${
                          addStockAmount === qty
                            ? "bg-emerald-700 text-white border-emerald-800"
                            : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        +{qty}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={addStockAmount}
                    onChange={(e) => setAddStockAmount(parseInt(e.target.value) || 1)}
                    className="w-full mt-2 p-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setRestockItem(null)}
                    className="px-4 py-2 rounded-xl border border-slate-300 font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isRestocking}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold"
                  >
                    Konfirmasi Penambahan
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

"use client";

import React from "react";
import { Ticket } from "@/types";
import { formatIndoDate, formatRupiah } from "@/lib/utils";
import { X, Printer, School } from "lucide-react";

interface SpkPrintModalProps {
  ticket: Ticket | null;
  isOpen: boolean;
  onClose: () => void;
}

export function SpkPrintModal({ ticket, isOpen, onClose }: SpkPrintModalProps) {
  if (!isOpen || !ticket) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden my-6 print:border-none print:shadow-none print:m-0 animate-in zoom-in-95 duration-150">
        {/* Modal Topbar (hidden during print) */}
        <div className="bg-slate-900 px-6 py-3.5 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-sm">Surat Perintah Kerja (SPK) Sarpras</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Dokumen</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 sm:p-10 space-y-6 text-slate-900 bg-white" id="spk-printable-content">
          {/* School Letterhead */}
          <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-black text-xl shadow-xs">
                <School className="w-10 h-10" />
              </div>
              <div>
                <h1 className="font-black text-lg sm:text-xl text-emerald-950 uppercase tracking-tight">
                  SEKOLAH ISLAM TERPADU YAA BUNAYYA
                </h1>
                <p className="text-xs font-semibold text-slate-600">
                  TKIT • SDIT • SMPIT • ASRAMA TAHFIDZ • MASJID AL-BUNAYYA
                </p>
                <p className="text-[11px] text-slate-500">
                  Jl. Kolonel H. Burlian / Sako, Palembang, Sumatera Selatan | Telp: (0711) 890123
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Formulir Sarpras</div>
              <div className="text-sm font-black font-mono text-emerald-900">{ticket.ticketNumber}</div>
            </div>
          </div>

          {/* Document Title */}
          <div className="text-center space-y-1">
            <h2 className="text-base sm:text-lg font-black uppercase underline decoration-2 underline-offset-4 text-slate-900">
              SURAT PERINTAH KERJA (SPK) PEMELIHARAAN SARPRAS
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              Nomor: {ticket.ticketNumber}/SPK-SARPRAS/YB/{new Date().getFullYear()}
            </p>
          </div>

          {/* Information Table */}
          <div className="grid grid-cols-2 gap-4 text-xs border border-slate-200 rounded-xl p-4 bg-slate-50/50">
            <div className="space-y-2">
              <div>
                <span className="text-slate-500 font-medium">Tanggal Diterbitkan:</span>
                <div className="font-bold text-slate-900">{formatIndoDate(ticket.createdAt, true)}</div>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Pelapor / Unit:</span>
                <div className="font-bold text-slate-900">
                  {ticket.reporterName} ({ticket.reporterUnit})
                </div>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Lokasi Fasilitas:</span>
                <div className="font-bold text-slate-900">
                  {ticket.locationName} - {ticket.locationBuilding}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <span className="text-slate-500 font-medium">Kategori & Prioritas:</span>
                <div className="font-bold text-slate-900 capitalize">
                  {ticket.categoryName} • Prioritas {ticket.priority}
                </div>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Teknisi Bertanggung Jawab:</span>
                <div className="font-bold text-slate-900">
                  {ticket.technicianName || "Tim Sarpras SIT Yaa Bunayya"}
                </div>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Estimasi Waktu Selesai (SLA):</span>
                <div className="font-bold text-slate-900">{formatIndoDate(ticket.dueDate, true)}</div>
              </div>
            </div>
          </div>

          {/* Job Scope & Problem Description */}
          <div className="space-y-2 text-xs">
            <div className="font-bold text-slate-800 uppercase tracking-wider">Deskripsi Kerusakan / Kendala:</div>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 leading-relaxed">
              <strong>{ticket.title}</strong>
              <p className="mt-1 text-slate-600">{ticket.description}</p>
            </div>
          </div>

          {/* Action Taken & Spareparts */}
          <div className="space-y-2 text-xs">
            <div className="font-bold text-slate-800 uppercase tracking-wider">Tindakan Perbaikan / Suku Cadang Terpakai:</div>
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
              <p className="text-slate-800">
                <strong>Catatan Teknisi:</strong> {ticket.actionTaken || "Pemeriksaan teknis dan perbaikan sesuai standar operasional sarpras SIT Yaa Bunayya."}
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-600">Realisasi Biaya Perbaikan:</span>
                <span className="font-bold text-emerald-900 text-sm">
                  {formatRupiah(ticket.actualCost || ticket.estimatedCost || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="pt-8 grid grid-cols-3 gap-6 text-center text-xs">
            <div className="space-y-12">
              <div className="text-slate-600 font-medium">Pelapor / Guru</div>
              <div className="font-bold text-slate-900 border-t border-slate-300 pt-1">
                {ticket.reporterName}
              </div>
            </div>
            <div className="space-y-12">
              <div className="text-slate-600 font-medium">Teknisi Sarpras</div>
              <div className="font-bold text-slate-900 border-t border-slate-300 pt-1">
                {ticket.technicianName || "Teknisi Sarpras"}
              </div>
            </div>
            <div className="space-y-12">
              <div className="text-slate-600 font-medium">Kepala Sarana & Prasarana</div>
              <div className="font-bold text-slate-900 border-t border-slate-300 pt-1">
                Ustadz H. Salman Al-Farisi, M.Pd
              </div>
            </div>
          </div>

          {/* Footer Quote */}
          <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-4">
            &quot;Kebersihan dan kenyamanan sarana ibadah & belajar adalah bagian dari iman.&quot; • SIT Yaa Bunayya Palembang
          </div>
        </div>
      </div>
    </div>
  );
}

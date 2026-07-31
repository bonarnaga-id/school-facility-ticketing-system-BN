"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";

export function ToastContainer() {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let bgClass = "bg-emerald-800 text-white border-emerald-700";
        let Icon = CheckCircle2;

        if (toast.type === "error") {
          bgClass = "bg-rose-800 text-white border-rose-700";
          Icon = AlertCircle;
        } else if (toast.type === "warning") {
          bgClass = "bg-amber-800 text-white border-amber-700";
          Icon = AlertTriangle;
        } else if (toast.type === "info") {
          bgClass = "bg-sky-800 text-white border-sky-700";
          Icon = Info;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-xl border ${bgClass} animate-in slide-in-from-bottom-5 duration-200`}
          >
            <Icon className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1 text-sm font-medium leading-relaxed">{toast.message}</div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-white/70 hover:text-white transition p-1"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

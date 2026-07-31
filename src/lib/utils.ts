import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";
import { id as indonesianLocale } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(Number(amount))) return "Rp 0";
  const num = Number(amount);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatIndoDate(
  dateInput: string | Date | null | undefined,
  includeTime: boolean = false
): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? parseISO(dateInput) : dateInput;
  if (!isValid(date)) return "-";

  const pattern = includeTime ? "dd MMM yyyy, HH:mm" : "dd MMMM yyyy";
  return format(date, pattern, { locale: indonesianLocale });
}

export function formatRelativeTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? parseISO(dateInput) : dateInput;
  if (!isValid(date)) return "-";

  return formatDistanceToNow(date, { addSuffix: true, locale: indonesianLocale });
}

export function getStatusInfo(status: string) {
  switch (status) {
    case "menunggu_konfirmasi":
      return {
        label: "Menunggu Konfirmasi",
        badgeClass: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
        dotClass: "bg-amber-500",
      };
    case "ditugaskan":
      return {
        label: "Ditugaskan",
        badgeClass: "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
        dotClass: "bg-sky-500",
      };
    case "sedang_dikerjakan":
      return {
        label: "Sedang Dikerjakan",
        badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800 animate-pulse",
        dotClass: "bg-indigo-500",
      };
    case "menunggu_sparepart":
      return {
        label: "Menunggu Suku Cadang",
        badgeClass: "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
        dotClass: "bg-purple-500",
      };
    case "selesai":
      return {
        label: "Selesai",
        badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
        dotClass: "bg-emerald-500",
      };
    case "dibatalkan":
      return {
        label: "Dibatalkan",
        badgeClass: "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
        dotClass: "bg-rose-500",
      };
    default:
      return {
        label: status || "Belum Diketahui",
        badgeClass: "bg-slate-100 text-slate-800 border-slate-300",
        dotClass: "bg-slate-500",
      };
  }
}

export function getPriorityInfo(priority: string) {
  switch (priority) {
    case "darurat":
      return {
        label: "Darurat",
        badgeClass: "bg-red-500 text-white font-bold shadow-xs",
        borderClass: "border-red-500",
        bgLight: "bg-red-50",
        textColor: "text-red-700",
      };
    case "tinggi":
      return {
        label: "Tinggi",
        badgeClass: "bg-amber-500 text-white font-semibold shadow-xs",
        borderClass: "border-amber-500",
        bgLight: "bg-amber-50",
        textColor: "text-amber-700",
      };
    case "sedang":
      return {
        label: "Sedang",
        badgeClass: "bg-blue-600 text-white font-medium shadow-xs",
        borderClass: "border-blue-500",
        bgLight: "bg-blue-50",
        textColor: "text-blue-700",
      };
    case "rendah":
      return {
        label: "Rendah",
        badgeClass: "bg-slate-600 text-white font-medium shadow-xs",
        borderClass: "border-slate-400",
        bgLight: "bg-slate-50",
        textColor: "text-slate-700",
      };
    default:
      return {
        label: priority || "Sedang",
        badgeClass: "bg-slate-500 text-white",
        borderClass: "border-slate-400",
        bgLight: "bg-slate-50",
        textColor: "text-slate-700",
      };
  }
}

export function getConditionInfo(condition: string) {
  switch (condition) {
    case "baik":
      return {
        label: "Kondisi Baik",
        badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
        iconColor: "text-emerald-600",
      };
    case "rusak_ringan":
      return {
        label: "Rusak Ringan",
        badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
        iconColor: "text-amber-600",
      };
    case "rusak_berat":
      return {
        label: "Rusak Berat",
        badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
        iconColor: "text-rose-600",
      };
    default:
      return {
        label: condition || "Normal",
        badgeClass: "bg-slate-100 text-slate-800 border-slate-300",
        iconColor: "text-slate-600",
      };
  }
}

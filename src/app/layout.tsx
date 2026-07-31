import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

export const metadata: Metadata = {
  title: "Sistem Ticketing & Helpdesk Fasilitas - SIT Yaa Bunayya Palembang",
  description:
    "Sistem Manajemen Sarana & Prasarana Terpadu Sekolah Islam Terpadu Yaa Bunayya Palembang.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-slate-50 text-slate-900 antialiased font-sans">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}

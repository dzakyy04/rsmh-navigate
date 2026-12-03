"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Layers,
  DoorOpen,
  Accessibility,
  GitCommitHorizontal,
  Share2,
  QrCode,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";

export default function AdminDashboardPage() {
  const { mapData, isLoadingMap, refreshMapData } = useNavigation();
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleReset = async () => {
    setResetting(true);
    setResetMessage(null);
    try {
      const res = await fetch("/api/map/reset", { method: "POST" });
      if (res.ok) {
        await refreshMapData();
        setResetMessage("Data peta berhasil dikembalikan ke data simulasi awal.");
      }
    } finally {
      setResetting(false);
    }
  };

  if (isLoadingMap || !mapData) {
    return (
      <div className="py-12 text-center text-[15px] text-[#5d6b72]">
        Memuat Admin Dashboard...
      </div>
    );
  }

  const stats = [
    {
      label: "Gedung",
      count: mapData.buildings.length,
      icon: Building2,
      tab: "buildings",
    },
    {
      label: "Lantai",
      count: mapData.floors.length,
      icon: Layers,
      tab: "floors",
    },
    {
      label: "Ruangan",
      count: mapData.rooms.length,
      icon: DoorOpen,
      tab: "rooms",
    },
    {
      label: "Fasilitas",
      count: mapData.facilities.length,
      icon: Accessibility,
      tab: "facilities",
    },
    {
      label: "Node Navigasi",
      count: mapData.nodes.length,
      icon: GitCommitHorizontal,
      tab: "nodes",
    },
    {
      label: "Edge / Jalur",
      count: mapData.edges.length,
      icon: Share2,
      tab: "edges",
    },
    {
      label: "Titik QR Code",
      count: mapData.qrLocations.length,
      icon: QrCode,
      tab: "qrLocations",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[rgba(31,48,56,0.12)] pb-4">
        <div>
          <h1 className="display-heading text-2xl sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="text-[15px] text-[#5d6b72] mt-1">
            Kelola data gedung, lantai, ruangan, fasilitas, graf navigasi
            Dijkstra, dan titik QR Code.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting}
            className="btn-secondary disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4" />
            {resetting ? "Mereset..." : "Reset Data Simulasi"}
          </button>
          <Link href="/admin/peta" className="btn-primary">
            Buka Manajemen Peta
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {resetMessage && (
        <div className="bg-white border border-[#0d7480] text-[#1f3038] rounded-[12px] p-4 text-[14px] font-medium flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#0d7480]" />
          {resetMessage}
        </div>
      )}

      {/* Statistik Entitas Peta */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={`/admin/peta?tab=${s.tab}`}
              className="card-interactive p-5 group"
            >
              <div className="w-10 h-10 rounded-[8px] bg-[#ecf0f2] text-[#0d7480] flex items-center justify-center mb-3 transition-colors group-hover:bg-[#0d7480] group-hover:text-white">
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-[28px] font-semibold text-[#1f3038] tabular-nums leading-none">
                {s.count}
              </p>
              <p className="text-[14px] font-medium text-[#5d6b72] mt-1.5">
                {s.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Ringkasan Informasi Sistem */}
      <div className="card-static p-5 space-y-2">
        <h2 className="text-[16px] font-semibold text-[#1f3038]">
          Status Graf Navigasi & Data
        </h2>
        <p className="text-[14px] text-[#5d6b72]">
          Terakhir diperbarui:{" "}
          <span className="font-mono text-[#1f3038]">
            {new Date(mapData.lastUpdated).toLocaleString("id-ID")}
          </span>
        </p>
        <p className="text-[14px] text-[#5d6b72] leading-relaxed">
          Setiap perubahan CRUD pada{" "}
          <Link
            href="/admin/peta"
            className="text-[#0d7480] font-medium underline"
          >
            Manajemen Peta
          </Link>{" "}
          akan langsung tersimpan ke penyimpanan server dan digunakan oleh
          Pencarian Lokasi, Peta 3D, Scanner QR, serta Mesin Routing Dijkstra.
        </p>
      </div>
    </div>
  );
}

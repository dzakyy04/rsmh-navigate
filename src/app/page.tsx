"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  QrCode,
  Map as MapIcon,
  MapPin,
  Accessibility,
  ArrowRight,
  Building2,
  Stethoscope,
  Pill,
  ScanLine,
  CreditCard,
} from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";
import { AccessibilityMode } from "@/types/navigation";

const QUICK_DESTINATIONS = [
  {
    name: "Jantung & Pembuluh Darah (BQ02)",
    nodeId: "n-poli-bq02",
    floor: 1,
    icon: Stethoscope,
  },
  {
    name: "Klinik Bedah Saraf (BB06)",
    nodeId: "n-poli-bb06",
    floor: 2,
    icon: Stethoscope,
  },
  {
    name: "Klinik THT Terpadu (BI00)",
    nodeId: "n-poli-bi00",
    floor: 3,
    icon: Building2,
  },
  {
    name: "Klinik Gigi dan Mulut (BG00)",
    nodeId: "n-poli-bg00",
    floor: 3,
    icon: ScanLine,
  },
  {
    name: "TPO Rawat Jalan Lantai 1 (Farmasi)",
    nodeId: "n-l1-tpo-farmasi",
    floor: 1,
    icon: Pill,
  },
  {
    name: "Admisi Rajal (Pendaftaran)",
    nodeId: "n-l1-admisi",
    floor: 1,
    icon: CreditCard,
  },
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const {
    mapData,
    startLabel,
    startSource,
    endLabel,
    routeResult,
    accessibilityMode,
    setAccessibilityMode,
    setStartLocation,
    setEndLocation,
  } = useNavigation();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/cari?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleQuickSelect = (name: string, nodeId: string, floor: number) => {
    setEndLocation(nodeId, `${name} (Lantai ${floor})`);
    router.push("/peta");
  };

  const handleRunPresentationDemo = () => {
    setStartLocation("n-l1-pintu-masuk", "Pintu Masuk Rajal (Lantai 1)", "manual");
    setEndLocation("n-poli-bb06", "KLINIK BEDAH SARAF (BB06) (Lantai 2)");
    router.push("/peta");
  };

  return (
    <div className="space-y-10">
      {/* Hero Section: Split layout di desktop, equal edges, zero gradient slop */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between card-static p-6 sm:p-8 hero-enter">
          <div>
            <p className="text-[13px] font-medium text-[#0d7480] mb-3">
              Sistem Navigasi Indoor Rumah Sakit
            </p>
            <h1 className="display-heading text-3xl sm:text-4xl lg:text-[42px]">
              Temukan ruangan pelayanan tanpa bingung arah.
            </h1>
            <p className="text-[16px] leading-relaxed text-[#5d6b72] mt-4 max-w-xl">
              Cari poliklinik, laboratorium, radiologi, atau farmasi, lalu ikuti
              jalur 3D tercepat dari titik QR terdekat menuju tujuan Anda.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#5d6b72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari Poliklinik Jantung, Farmasi, Lab..."
                  aria-label="Cari lokasi rumah sakit"
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-[8px] bg-[#f7f9fa] border border-[rgba(31,48,56,0.2)] text-[15px] text-[#1f3038] placeholder:text-[#5d6b72] focus:outline-none focus:border-[#0d7480]"
                />
              </div>
              <button type="submit" className="btn-primary shrink-0">
                Cari Lokasi
              </button>
            </form>
          </div>

          {/* Hard Fact Strip + Primary Actions */}
          <div className="mt-7 pt-5 border-t border-[rgba(31,48,56,0.12)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2.5">
              <Link href="/scan" className="btn-primary">
                <QrCode className="w-4 h-4" />
                Scan QR Lokasi
              </Link>
              <Link href="/peta" className="btn-secondary">
                <MapIcon className="w-4 h-4" />
                Buka Peta 3D
              </Link>
              <button
                type="button"
                onClick={handleRunPresentationDemo}
                className="btn-secondary"
              >
                <ArrowRight className="w-4 h-4 text-[#0d7480]" />
                Simulasi Demo Rute
              </button>
            </div>
            <p className="text-[13px] text-[#5d6b72] tabular-nums">
              {mapData ? `${mapData.floors.length} lantai • ${mapData.rooms.length} ruangan • ${mapData.qrLocations.length} titik QR` : "3 lantai • 15 ruangan • 5 titik QR"}
            </p>
          </div>
        </div>

        {/* Panel Status Navigasi & Aksesibilitas (Kanan) */}
        <div className="lg:col-span-5 flex flex-col gap-4 hero-enter-delay">
          <div className="card-static p-5 sm:p-6 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[15px] font-semibold text-[#1f3038] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0d7480]" />
                  Status Posisi Anda
                </h2>
                <Link
                  href="/scan"
                  className="text-[13px] font-medium text-[#0d7480] hover:underline"
                >
                  Ubah Posisi
                </Link>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-[8px] bg-[#ecf0f2] border border-[rgba(31,48,56,0.1)]">
                  <span className="text-[12px] font-medium text-[#5d6b72] block">
                    Lokasi Awal ({startSource === "qr" ? "Scan QR" : "Manual"})
                  </span>
                  <span className="text-[15px] font-semibold text-[#1f3038] mt-0.5 block">
                    {startLabel || "Belum ditentukan"}
                  </span>
                </div>

                <div className="p-3.5 rounded-[8px] bg-[#f7f9fa] border border-[rgba(31,48,56,0.13)]">
                  <span className="text-[12px] font-medium text-[#5d6b72] block">
                    Lokasi Tujuan
                  </span>
                  <span className="text-[15px] font-semibold text-[#1f3038] mt-0.5 block">
                    {endLabel || "Belum dipilih"}
                  </span>
                </div>
              </div>
            </div>

            {routeResult?.found ? (
              <div className="mt-4 pt-4 border-t border-[rgba(31,48,56,0.12)] flex items-center justify-between">
                <span className="text-[14px] text-[#1f3038] tabular-nums">
                  <strong>{routeResult.totalDistance} m</strong> •{" "}
                  ~{Math.max(1, Math.ceil(routeResult.totalEstimatedSeconds / 60))} mnt
                </span>
                <Link
                  href="/navigasi"
                  className="inline-flex items-center gap-1 text-[14px] font-medium text-[#0d7480] hover:underline"
                >
                  Lihat Petunjuk <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <p className="mt-4 pt-4 border-t border-[rgba(31,48,56,0.12)] text-[13px] text-[#5d6b72]">
                Pilih salah satu tujuan di bawah untuk menghitung rute Dijkstra.
              </p>
            )}
          </div>

          {/* Mode Aksesibilitas */}
          <div className="card-static p-5">
            <h2 className="text-[14px] font-semibold text-[#1f3038] flex items-center gap-2 mb-3">
              <Accessibility className="w-4 h-4 text-[#0d7480]" />
              Preferensi Rute Aksesibilitas
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "normal", title: "Normal", desc: "Terpendek" },
                  { id: "wheelchair", title: "Kursi Roda", desc: "Via Lift" },
                  { id: "no_stairs", title: "Tanpa Tangga", desc: "Bebas Tangga" },
                ] as { id: AccessibilityMode; title: string; desc: string }[]
              ).map((opt) => {
                const selected = accessibilityMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAccessibilityMode(opt.id)}
                    className={`p-2.5 rounded-[8px] border text-left transition min-h-[44px] ${
                      selected
                        ? "bg-[#1f3038] text-[#f7f9fa] border-[#1f3038]"
                        : "bg-[#f7f9fa] text-[#1f3038] border-[rgba(31,48,56,0.15)] hover:border-[#1f3038]"
                    }`}
                  >
                    <p className="text-[13px] font-semibold leading-tight">
                      {opt.title}
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        selected ? "text-[#9ea7ab]" : "text-[#5d6b72]"
                      }`}
                    >
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Tujuan Layanan Populer */}
      <section>
        <div className="flex items-end justify-between mb-5 border-b border-[rgba(31,48,56,0.12)] pb-3">
          <div>
            <h2 className="display-heading text-xl sm:text-2xl">
              Tujuan Layanan Populer
            </h2>
            <p className="text-[14px] text-[#5d6b72] mt-1">
              Pilih ruangan untuk langsung melihat rute 3D dari posisi Anda.
            </p>
          </div>
          <Link
            href="/cari"
            className="text-[14px] font-medium text-[#0d7480] hover:underline shrink-0"
          >
            Semua Lokasi →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_DESTINATIONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.nodeId}
                type="button"
                onClick={() =>
                  handleQuickSelect(item.name, item.nodeId, item.floor)
                }
                className="card-interactive p-5 text-left flex items-start gap-4 group"
              >
                <div className="w-11 h-11 rounded-[8px] bg-[#ecf0f2] text-[#0d7480] flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#0d7480] group-hover:text-white">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[16px] font-semibold text-[#1f3038] group-hover:text-[#0d7480] transition-colors">
                    {item.name}
                  </p>
                  <p className="text-[13px] text-[#5d6b72] mt-0.5">
                    Lantai {item.floor} • Gedung Utama
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#5d6b72] mt-1 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0d7480]" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

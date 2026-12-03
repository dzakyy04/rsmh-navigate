"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Accessibility,
  Camera,
  Clock,
  Footprints,
  MapPin,
  Navigation,
  QrCode,
  Route as RouteIcon,
  X,
} from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";
import { AccessibilityMode } from "@/types/navigation";

const HospitalMap3D = dynamic(() => import("@/components/HospitalMap3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[460px] md:h-[580px] rounded-[12px] bg-[#ecf0f2] border border-[rgba(31,48,56,0.13)] flex items-center justify-center text-[14px] text-[#5d6b72]">
      Memuat Peta 3D Interaktif...
    </div>
  ),
});

export default function Peta3DPage() {
  const {
    mapData,
    isLoadingMap,
    startNodeId,
    endNodeId,
    setStartLocation,
    setEndLocation,
    accessibilityMode,
    setAccessibilityMode,
    selectedFloor,
    setSelectedFloor,
    routeResult,
    isCalculatingRoute,
    clearRoute,
  } = useNavigation();

  const locationOptions = useMemo(() => {
    if (!mapData) return [];
    const rooms = mapData.rooms.map((r) => ({
      nodeId: r.nodeId,
      label: `${r.name} (Lantai ${r.floorNumber})`,
      floorNumber: r.floorNumber,
    }));
    const facs = mapData.facilities
      .filter(
        (f) =>
          f.type === "toilet" || f.type === "lift" || f.type === "pintu_masuk"
      )
      .map((f) => ({
        nodeId: f.nodeId,
        label: `${f.name} (Lantai ${f.floorNumber})`,
        floorNumber: f.floorNumber,
      }));
    return [...rooms, ...facs].sort((a, b) => a.floorNumber - b.floorNumber);
  }, [mapData]);

  if (isLoadingMap || !mapData) {
    return (
      <div className="py-16 text-center text-[15px] text-[#5d6b72]">
        Memuat data peta rumah sakit...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[rgba(31,48,56,0.12)] pb-4">
        <div>
          <h1 className="display-heading text-2xl sm:text-3xl">
            Peta 3D Rumah Sakit
          </h1>
          <p className="text-[15px] text-[#5d6b72] mt-1">
            Putar, zoom, pilih lantai, atau klik ruangan di peta 3D untuk
            menentukan rute.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link href="/scan" className="btn-secondary">
            <QrCode className="w-4 h-4 text-[#0d7480]" />
            Scan QR Awal
          </Link>
          {routeResult?.found && (
            <>
              <Link href="/kamera" className="btn-secondary">
                <Camera className="w-4 h-4 text-[#0d7480]" />
                Kamera AR
              </Link>
              <Link href="/navigasi" className="btn-primary">
                <Navigation className="w-4 h-4" />
                Petunjuk Arah
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Panel Kontrol Rute */}
      <div className="card-static p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-medium text-[#5d6b72] mb-1.5">
              Lokasi Awal (Manual / QR)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#15803d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={startNodeId || ""}
                onChange={(e) => {
                  const opt = locationOptions.find(
                    (o) => o.nodeId === e.target.value
                  );
                  if (opt) setStartLocation(opt.nodeId, opt.label, "manual");
                }}
                className="w-full min-h-[44px] pl-10 pr-3 rounded-[8px] bg-[#f7f9fa] border border-[rgba(31,48,56,0.2)] text-[14px] font-medium text-[#1f3038] focus:outline-none focus:border-[#0d7480]"
              >
                <option value="">-- Pilih Lokasi Awal --</option>
                {locationOptions.map((opt) => (
                  <option
                    key={`start-${opt.nodeId}-${opt.label}`}
                    value={opt.nodeId}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#5d6b72] mb-1.5">
              Lokasi Tujuan
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Navigation className="w-4 h-4 text-[#c83e4d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={endNodeId || ""}
                  onChange={(e) => {
                    const opt = locationOptions.find(
                      (o) => o.nodeId === e.target.value
                    );
                    if (opt) setEndLocation(opt.nodeId, opt.label);
                  }}
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-[8px] bg-[#f7f9fa] border border-[rgba(31,48,56,0.2)] text-[14px] font-medium text-[#1f3038] focus:outline-none focus:border-[#0d7480]"
                >
                  <option value="">-- Pilih Lokasi Tujuan --</option>
                  {locationOptions.map((opt) => (
                    <option
                      key={`end-${opt.nodeId}-${opt.label}`}
                      value={opt.nodeId}
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              {endNodeId && (
                <button
                  type="button"
                  onClick={clearRoute}
                  className="btn-secondary !px-3"
                  title="Hapus rute"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[rgba(31,48,56,0.1)]">
          <div className="flex items-center gap-1.5 text-[13px] font-medium text-[#5d6b72]">
            <Accessibility className="w-4 h-4 text-[#0d7480]" />
            <span>Mode Aksesibilitas:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "normal", label: "Rute Normal" },
                { id: "wheelchair", label: "Ramah Kursi Roda" },
                { id: "no_stairs", label: "Tanpa Tangga" },
              ] as { id: AccessibilityMode; label: string }[]
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setAccessibilityMode(mode.id)}
                className={`min-h-[38px] px-3.5 rounded-[8px] text-[13px] font-medium border transition ${
                  accessibilityMode === mode.id
                    ? "bg-[#1f3038] text-[#f7f9fa] border-[#1f3038]"
                    : "bg-white text-[#5d6b72] border-[rgba(31,48,56,0.16)] hover:text-[#1f3038]"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ringkasan Hasil Rute Dijkstra */}
      {isCalculatingRoute ? (
        <div className="card-static p-4 text-[14px] text-[#5d6b72]">
          Menghitung rute terpendek dengan algoritma Dijkstra...
        </div>
      ) : routeResult ? (
        routeResult.found ? (
          <div className="bg-[#1f3038] text-[#f7f9fa] rounded-[12px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2.5">
                <RouteIcon className="w-5 h-5 text-[#9ea7ab]" />
                <div>
                  <p className="text-[12px] text-[#9ea7ab]">Total Jarak</p>
                  <p className="text-[16px] font-semibold tabular-nums">
                    {routeResult.totalDistance} meter
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-5 h-5 text-[#9ea7ab]" />
                <div>
                  <p className="text-[12px] text-[#9ea7ab]">Estimasi Waktu</p>
                  <p className="text-[16px] font-semibold tabular-nums">
                    ~
                    {Math.max(
                      1,
                      Math.ceil(routeResult.totalEstimatedSeconds / 60)
                    )}{" "}
                    menit ({routeResult.totalEstimatedSeconds} dtk)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Footprints className="w-5 h-5 text-[#9ea7ab]" />
                <div>
                  <p className="text-[12px] text-[#9ea7ab]">Lantai Dilalui</p>
                  <p className="text-[15px] font-semibold tabular-nums">
                    {routeResult.floorsVisited.map((f) => `L${f}`).join(" → ")}
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/navigasi"
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[8px] bg-[#0d7480] hover:bg-[#0a5d67] text-white text-[14px] font-medium transition shrink-0"
            >
              Ikuti Petunjuk ({routeResult.steps.length} Langkah) →
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-[#c83e4d] text-[#c83e4d] rounded-[12px] p-4 text-[14px] font-medium">
            {routeResult.message || "Rute tidak ditemukan."}
          </div>
        )
      ) : null}

      {/* Peta 3D Interaktif */}
      <HospitalMap3D
        mapData={mapData}
        selectedFloor={selectedFloor}
        onSelectFloor={setSelectedFloor}
        routeResult={routeResult}
        startNodeId={startNodeId}
        endNodeId={endNodeId}
        onSelectNodeAsStart={(nodeId, label) =>
          setStartLocation(nodeId, label, "manual")
        }
        onSelectNodeAsEnd={(nodeId, label) => setEndLocation(nodeId, label)}
      />

      {/* Strip Langkah Rute Interaktif langsung di bawah Peta 3D */}
      {routeResult?.found && routeResult.steps.length > 0 && (
        <div className="card-static p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-[#1f3038]">
              Ringkasan Langkah Rute ({routeResult.steps.length} Tahap)
            </h2>
            <span className="text-[12px] text-[#5d6b72]">
              Klik langkah untuk fokus lantai
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {routeResult.steps.map((step) => (
              <button
                key={`map-step-${step.stepNumber}-${step.nodeId}`}
                type="button"
                onClick={() => setSelectedFloor(step.floorNumber)}
                className="text-left p-3 rounded-[8px] bg-[#f7f9fa] border border-[rgba(31,48,56,0.12)] hover:border-[#0d7480] transition"
              >
                <div className="flex items-center justify-between text-[11px] font-medium text-[#0d7480]">
                  <span>
                    Langkah {step.stepNumber} • Lantai {step.floorNumber}
                  </span>
                  {step.distanceMeters > 0 && (
                    <span className="tabular-nums text-[#5d6b72]">
                      {step.distanceMeters} m
                    </span>
                  )}
                </div>
                <p className="text-[13px] font-medium text-[#1f3038] mt-1 line-clamp-2">
                  {step.instruction}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

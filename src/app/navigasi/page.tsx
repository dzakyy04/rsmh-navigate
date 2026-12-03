"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Flag,
  MapPin,
  Navigation,
  Accessibility,
  Map as MapIcon,
  Clock,
  Route as RouteIcon,
} from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";
import { AccessibilityMode, NavigationStep } from "@/types/navigation";

function StepIcon({ direction }: { direction: NavigationStep["direction"] }) {
  switch (direction) {
    case "start":
      return <MapPin className="w-5 h-5 text-[#15803d]" />;
    case "left":
      return <ArrowLeft className="w-5 h-5 text-[#0d7480]" />;
    case "right":
      return <ArrowRight className="w-5 h-5 text-[#0d7480]" />;
    case "up":
      return <ArrowUp className="w-5 h-5 text-[#d97706]" />;
    case "down":
      return <ArrowDown className="w-5 h-5 text-[#d97706]" />;
    case "arrive":
      return <Flag className="w-5 h-5 text-[#c83e4d]" />;
    default:
      return <ArrowUpRight className="w-5 h-5 text-[#0d7480]" />;
  }
}

export default function NavigasiPage() {
  const {
    startLabel,
    endLabel,
    routeResult,
    accessibilityMode,
    setAccessibilityMode,
    setSelectedFloor,
  } = useNavigation();

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [arrived, setArrived] = useState(false);

  if (!routeResult || !routeResult.found) {
    return (
      <div className="card-static p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-[12px] bg-[#ecf0f2] text-[#0d7480] flex items-center justify-center mx-auto">
          <Navigation className="w-6 h-6" />
        </div>
        <div>
          <h1 className="display-heading text-xl">Belum Ada Rute Aktif</h1>
          <p className="text-[15px] text-[#5d6b72] mt-1.5 max-w-md mx-auto">
            {routeResult?.message ||
              "Pilih lokasi awal dan lokasi tujuan terlebih dahulu melalui Pencarian Lokasi atau Peta 3D."}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-1">
          <Link href="/cari" className="btn-primary">
            Cari Lokasi Tujuan
          </Link>
          <Link href="/peta" className="btn-secondary">
            Buka Peta 3D
          </Link>
        </div>
      </div>
    );
  }

  const totalSteps = routeResult.steps.length;
  const activeStep =
    routeResult.steps[Math.min(currentStepIndex, totalSteps - 1)];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[rgba(31,48,56,0.12)] pb-4">
        <div>
          <h1 className="display-heading text-2xl sm:text-3xl">
            Petunjuk Navigasi Bertahap
          </h1>
          <p className="text-[15px] text-[#5d6b72] mt-1">
            Dari <strong className="text-[#1f3038]">{startLabel}</strong> menuju{" "}
            <strong className="text-[#1f3038]">{endLabel}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/kamera" className="btn-primary shrink-0">
            <Camera className="w-4 h-4" />
            Kamera AR
          </Link>
          <Link href="/peta" className="btn-secondary shrink-0">
            <MapIcon className="w-4 h-4 text-[#0d7480]" />
            Peta 3D
          </Link>
        </div>
      </div>

      {/* Ringkasan & Switcher Aksesibilitas */}
      <div className="card-static p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-5 text-[14px]">
          <span className="flex items-center gap-1.5 font-semibold text-[#1f3038] tabular-nums">
            <RouteIcon className="w-4 h-4 text-[#0d7480]" />
            {routeResult.totalDistance} meter
          </span>
          <span className="flex items-center gap-1.5 font-semibold text-[#1f3038] tabular-nums">
            <Clock className="w-4 h-4 text-[#0d7480]" />
            ~{Math.max(1, Math.ceil(routeResult.totalEstimatedSeconds / 60))}{" "}
            menit
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Accessibility className="w-4 h-4 text-[#5d6b72] mr-1" />
          {(
            [
              { id: "normal", label: "Normal" },
              { id: "wheelchair", label: "Kursi Roda" },
              { id: "no_stairs", label: "Tanpa Tangga" },
            ] as { id: AccessibilityMode; label: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setAccessibilityMode(m.id);
                setCurrentStepIndex(0);
                setArrived(false);
              }}
              className={`min-h-[38px] px-3 rounded-[8px] text-[13px] font-medium border transition ${
                accessibilityMode === m.id
                  ? "bg-[#1f3038] text-[#f7f9fa] border-[#1f3038]"
                  : "bg-white text-[#5d6b72] border-[rgba(31,48,56,0.16)] hover:text-[#1f3038]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Kartu Langkah Aktif (Inverse Slate High-Contrast) */}
      {arrived ? (
        <div className="bg-[#1f3038] text-[#f7f9fa] rounded-[12px] p-6 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-[#0d7480] bg-white rounded-full p-1 mx-auto" />
          <h2 className="text-[20px] font-semibold">
            Anda Telah Tiba di Lokasi Tujuan
          </h2>
          <p className="text-[14px] text-[#9ea7ab]">
            Tujuan: <strong className="text-white">{endLabel}</strong>
          </p>
          <button
            type="button"
            onClick={() => {
              setCurrentStepIndex(0);
              setArrived(false);
            }}
            className="btn-secondary mt-2"
          >
            Ulangi Panduan Langkah
          </button>
        </div>
      ) : (
        <div className="bg-[#1f3038] text-[#f7f9fa] rounded-[12px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-[6px] bg-[#2c3c44] text-[12px] font-medium text-[#f7f9fa]">
              Langkah {activeStep.stepNumber} dari {totalSteps} • Lantai{" "}
              {activeStep.floorNumber}
            </span>
            {activeStep.distanceMeters > 0 && (
              <span className="text-[13px] font-medium text-[#9ea7ab] tabular-nums">
                {activeStep.distanceMeters} m
              </span>
            )}
          </div>
          <p className="text-[18px] sm:text-[20px] font-medium leading-snug">
            {activeStep.instruction}
          </p>
          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              disabled={currentStepIndex === 0}
              onClick={() => setCurrentStepIndex((i) => Math.max(0, i - 1))}
              className="min-h-[44px] px-4 rounded-[8px] bg-[#2c3c44] hover:bg-[#384a53] disabled:opacity-40 text-[14px] font-medium transition"
            >
              Sebelumnya
            </button>
            {currentStepIndex < totalSteps - 1 ? (
              <button
                type="button"
                onClick={() => {
                  const nextIdx = currentStepIndex + 1;
                  setCurrentStepIndex(nextIdx);
                  setSelectedFloor(routeResult.steps[nextIdx].floorNumber);
                }}
                className="flex-1 min-h-[44px] px-4 rounded-[8px] bg-[#0d7480] hover:bg-[#0a5d67] text-white text-[14px] font-medium transition"
              >
                Langkah Berikutnya →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setArrived(true)}
                className="flex-1 min-h-[44px] px-4 rounded-[8px] bg-[#0d7480] hover:bg-[#0a5d67] text-white text-[14px] font-medium transition"
              >
                Konfirmasi Tiba di Tujuan ✓
              </button>
            )}
          </div>
        </div>
      )}

      {/* Daftar Semua Langkah */}
      <div className="card-static divide-y divide-[rgba(31,48,56,0.1)] overflow-hidden">
        {routeResult.steps.map((step, idx) => {
          const isCurrent = idx === currentStepIndex && !arrived;
          const isDone = idx < currentStepIndex || arrived;
          return (
            <button
              key={`${step.stepNumber}-${step.nodeId}`}
              type="button"
              onClick={() => {
                setCurrentStepIndex(idx);
                setArrived(false);
                setSelectedFloor(step.floorNumber);
              }}
              className={`w-full text-left p-4 flex items-start gap-3.5 transition-colors ${
                isCurrent
                  ? "bg-[#ecf0f2]"
                  : isDone
                  ? "bg-[#f7f9fa] opacity-70"
                  : "bg-white hover:bg-[#f7f9fa]"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-[8px] flex items-center justify-center shrink-0 border ${
                  isCurrent
                    ? "bg-white border-[#0d7480]"
                    : "bg-[#f7f9fa] border-[rgba(31,48,56,0.13)]"
                }`}
              >
                <StepIcon direction={step.direction} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-[#5d6b72]">
                    Langkah {step.stepNumber} • Lantai {step.floorNumber}
                  </span>
                  {step.distanceMeters > 0 && (
                    <span className="text-[12px] font-medium text-[#5d6b72] tabular-nums">
                      {step.distanceMeters} m
                    </span>
                  )}
                </div>
                <p className="text-[15px] font-medium text-[#1f3038] mt-0.5">
                  {step.instruction}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

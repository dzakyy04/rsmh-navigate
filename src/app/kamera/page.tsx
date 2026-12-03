"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CameraOff,
  Compass,
  Navigation,
  ArrowUp,
  ArrowDown,
  Map as MapIcon,
  ListOrdered,
  CheckCircle2,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";

function computeBearingDeg(
  from: { x: number; z: number },
  to: { x: number; z: number }
): number {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  // -Z adalah 0 deg (Depan / Utara denah), +X adalah 90 deg (Kanan / Timur)
  const rad = Math.atan2(dx, -dz);
  return ((rad * 180) / Math.PI + 360) % 360;
}

function normalizeRelativeAngle(targetDeg: number, headingDeg: number): number {
  return ((targetDeg - headingDeg + 540) % 360) - 180;
}

export default function KameraNavigasiPage() {
  const { startLabel, endLabel, routeResult, setSelectedFloor } = useNavigation();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [simulationMode, setSimulationMode] = useState(false);

  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [compassActive, setCompassActive] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [arrived, setArrived] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setSimulationMode(false);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        "Browser tidak mendukung akses kamera langsung. Gunakan Mode Simulasi Kamera di bawah."
      );
      setSimulationMode(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setCameraError(
        "Izin kamera ditolak atau perangkat tidak memiliki kamera. Beralih ke Mode Simulasi Kamera."
      );
      setSimulationMode(true);
    }
  }, []);

  // Aktifkan sensor kompas perangkat jika tersedia
  const enableCompass = useCallback(async () => {
    if (typeof window === "undefined") return;
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    if (DevOrient && typeof DevOrient.requestPermission === "function") {
      try {
        const res = await DevOrient.requestPermission();
        if (res === "granted") {
          setCompassActive(true);
        }
      } catch {
        setCompassActive(false);
      }
    } else {
      setCompassActive(true);
    }
  }, []);

  useEffect(() => {
    if (!compassActive) return;
    const handler = (event: DeviceOrientationEvent) => {
      const webkitHeading = (
        event as DeviceOrientationEvent & { webkitCompassHeading?: number }
      ).webkitCompassHeading;
      if (typeof webkitHeading === "number") {
        setDeviceHeading(Math.round(webkitHeading));
      } else if (typeof event.alpha === "number") {
        setDeviceHeading(Math.round((360 - event.alpha) % 360));
      }
    };
    window.addEventListener("deviceorientation", handler, true);
    return () => window.removeEventListener("deviceorientation", handler, true);
  }, [compassActive]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const activeStep = useMemo(() => {
    if (!routeResult?.found || routeResult.steps.length === 0) return null;
    return routeResult.steps[Math.min(stepIdx, routeResult.steps.length - 1)];
  }, [routeResult, stepIdx]);

  // Hitung bearing ke node berikutnya dari posisi langkah aktif
  const targetInfo = useMemo(() => {
    if (!routeResult?.found || !activeStep) return null;
    const nodes = routeResult.pathNodes;
    const currentNodeIdx = nodes.findIndex((n) => n.id === activeStep.nodeId);
    const currNode = currentNodeIdx >= 0 ? nodes[currentNodeIdx] : nodes[0];
    const nextNode =
      currentNodeIdx >= 0 && currentNodeIdx + 1 < nodes.length
        ? nodes[currentNodeIdx + 1]
        : null;

    if (!nextNode) {
      return {
        isFloorChange: false,
        bearing: 0,
        relativeAngle: 0,
        currNode,
        nextNode: null,
      };
    }

    const isFloorChange = currNode.floorNumber !== nextNode.floorNumber;
    const bearing = isFloorChange
      ? 0
      : computeBearingDeg(currNode, nextNode);
    const relativeAngle = isFloorChange
      ? 0
      : normalizeRelativeAngle(bearing, deviceHeading);

    return {
      isFloorChange,
      goingUp: nextNode.floorNumber > currNode.floorNumber,
      bearing: Math.round(bearing),
      relativeAngle: Math.round(relativeAngle),
      currNode,
      nextNode,
    };
  }, [routeResult, activeStep, deviceHeading]);

  if (!routeResult || !routeResult.found || !activeStep) {
    return (
      <div className="card-static p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-[12px] bg-[#ecf0f2] text-[#0d7480] flex items-center justify-center mx-auto">
          <Camera className="w-6 h-6" />
        </div>
        <div>
          <h1 className="display-heading text-xl sm:text-2xl">
            Kamera Navigasi AR
          </h1>
          <p className="text-[15px] text-[#5d6b72] mt-1.5 max-w-md mx-auto">
            Pilih lokasi awal dan lokasi tujuan terlebih dahulu agar kamera
            dapat menampilkan panah penunjuk arah menuju tujuan Anda.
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

  const directionGuidanceText = (() => {
    if (arrived || activeStep.direction === "arrive") {
      return "Anda telah tiba di lokasi tujuan.";
    }
    if (targetInfo?.isFloorChange) {
      return targetInfo.goingUp
        ? `Naik ke Lantai ${targetInfo.nextNode?.floorNumber} (${activeStep.transitionType === "lift" ? "Lift" : "Tangga"})`
        : `Turun ke Lantai ${targetInfo.nextNode?.floorNumber} (${activeStep.transitionType === "lift" ? "Lift" : "Tangga"})`;
    }
    if (!targetInfo) return activeStep.instruction;
    const rel = targetInfo.relativeAngle;
    if (Math.abs(rel) <= 20) return "Arah sudah tepat — berjalan lurus";
    if (rel < -20) return `Putar kamera ke kiri ${Math.abs(rel)}°`;
    return `Putar kamera ke kanan ${Math.abs(rel)}°`;
  })();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[rgba(31,48,56,0.12)] pb-4">
        <div>
          <h1 className="display-heading text-2xl sm:text-3xl">
            Kamera Navigasi AR
          </h1>
          <p className="text-[14px] text-[#5d6b72] mt-1">
            Dari <strong className="text-[#1f3038]">{startLabel}</strong> →{" "}
            <strong className="text-[#1f3038]">{endLabel}</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/peta" className="btn-secondary">
            <MapIcon className="w-4 h-4 text-[#0d7480]" />
            Peta 3D
          </Link>
          <Link href="/navigasi" className="btn-secondary">
            <ListOrdered className="w-4 h-4 text-[#0d7480]" />
            Daftar Langkah
          </Link>
        </div>
      </div>

      {/* Viewport Kamera + Overlay Petunjuk Arah */}
      <div className="relative w-full h-[480px] sm:h-[540px] rounded-[12px] overflow-hidden border border-[rgba(31,48,56,0.2)] bg-[#1f3038] text-[#f7f9fa]">
        {/* Video Feed Kamera Nyata */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover ${
            cameraActive ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        />

        {/* Latar Simulasi Lorong (ketika kamera belum aktif / mode simulasi) */}
        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1f3038] p-6 text-center">
            {/* Perspektif garis koridor minimal */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 300"
              className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
              preserveAspectRatio="none"
            >
              <line x1="0" y1="0" x2="150" y2="120" stroke="#9ea7ab" strokeWidth="1" />
              <line x1="400" y1="0" x2="250" y2="120" stroke="#9ea7ab" strokeWidth="1" />
              <line x1="0" y1="300" x2="150" y2="190" stroke="#9ea7ab" strokeWidth="1" />
              <line x1="400" y1="300" x2="250" y2="190" stroke="#9ea7ab" strokeWidth="1" />
              <rect x="150" y="120" width="100" height="70" fill="none" stroke="#9ea7ab" strokeWidth="1" />
            </svg>

            {!simulationMode ? (
              <div className="relative z-10 max-w-sm space-y-3">
                <div className="w-12 h-12 rounded-[12px] bg-[#2c3c44] flex items-center justify-center mx-auto">
                  <Camera className="w-6 h-6 text-[#f7f9fa]" />
                </div>
                <p className="text-[16px] font-semibold">
                  Aktifkan Kamera untuk Navigasi Langsung
                </p>
                <p className="text-[13px] text-[#9ea7ab]">
                  Arahkan kamera ponsel ke lorong rumah sakit untuk melihat
                  panah penunjuk arah secara langsung.
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      startCamera();
                      enableCompass();
                    }}
                    className="btn-primary"
                  >
                    <Camera className="w-4 h-4" />
                    Aktifkan Kamera
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimulationMode(true)}
                    className="min-h-[44px] px-4 rounded-[8px] bg-[#2c3c44] hover:bg-[#384a53] text-[14px] font-medium transition"
                  >
                    Mode Simulasi
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Top HUD Bar: Kompas & Status Kamera */}
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 bg-[#1f3038]/90 border border-white/15 px-3 py-1.5 rounded-[8px] text-[12px] font-medium tabular-nums">
            <Compass className="w-4 h-4 text-[#0d7480]" />
            <span>Arah Hadap: {deviceHeading}°</span>
            {targetInfo && !targetInfo.isFloorChange && (
              <span className="text-[#9ea7ab]">
                • Target: {targetInfo.bearing}°
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {cameraActive ? (
              <button
                type="button"
                onClick={stopCamera}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#1f3038]/90 border border-white/15 text-[12px] font-medium hover:bg-[#2c3c44]"
              >
                <CameraOff className="w-3.5 h-3.5" />
                Matikan Kamera
              </button>
            ) : (
              simulationMode && (
                <button
                  type="button"
                  onClick={() => {
                    startCamera();
                    enableCompass();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#0d7480] text-white text-[12px] font-medium hover:bg-[#0a5d67]"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Buka Kamera
                </button>
              )
            )}
          </div>
        </div>

        {/* Center AR Directional Arrow Overlay */}
        {(cameraActive || simulationMode) && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none px-4">
            {arrived ? (
              <div className="bg-[#1f3038]/95 border border-[#0d7480] rounded-[12px] p-5 text-center space-y-2 pointer-events-auto">
                <CheckCircle2 className="w-10 h-10 text-[#0d7480] bg-white rounded-full p-1 mx-auto" />
                <p className="text-[18px] font-semibold">
                  Anda Telah Tiba di Tujuan
                </p>
                <p className="text-[13px] text-[#9ea7ab]">{endLabel}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                {/* Lingkaran Penunjuk Arah + Cincin Kompas Berderajat */}
                <div className="relative w-40 h-40 rounded-full bg-[#1f3038]/85 border-2 border-[#0d7480] flex items-center justify-center shadow-lg">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 120"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    style={{
                      transform: `rotate(${-deviceHeading}deg)`,
                      transition: "transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)",
                    }}
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="rgba(255,255,255,0.18)"
                      strokeWidth="1"
                      strokeDasharray="3 5"
                    />
                    <text x="60" y="14" textAnchor="middle" fill="#9ea7ab" fontSize="8" fontWeight="bold">
                      U
                    </text>
                    <text x="108" y="63" textAnchor="middle" fill="#9ea7ab" fontSize="8" fontWeight="bold">
                      T
                    </text>
                    <text x="60" y="112" textAnchor="middle" fill="#9ea7ab" fontSize="8" fontWeight="bold">
                      S
                    </text>
                    <text x="12" y="63" textAnchor="middle" fill="#9ea7ab" fontSize="8" fontWeight="bold">
                      B
                    </text>
                  </svg>
                  {targetInfo?.isFloorChange ? (
                    targetInfo.goingUp ? (
                      <ArrowUp className="w-14 h-14 text-[#0d7480]" />
                    ) : (
                      <ArrowDown className="w-14 h-14 text-[#0d7480]" />
                    )
                  ) : (
                    <div
                      style={{
                        transform: `rotate(${targetInfo?.relativeAngle ?? 0}deg)`,
                        transition: "transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)",
                      }}
                    >
                      <Navigation className="w-14 h-14 text-[#0d7480] fill-[#0d7480]" />
                    </div>
                  )}
                </div>

                {/* Label Arah di Bawah Panah */}
                <div className="mt-3 px-4 py-1.5 rounded-[8px] bg-[#1f3038]/90 border border-white/15 text-[14px] font-semibold text-center">
                  {directionGuidanceText}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom HUD: Instruksi Langkah + Navigasi Langkah */}
        <div className="absolute bottom-3 left-3 right-3 z-10 bg-[#1f3038]/95 border border-white/15 rounded-[12px] p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-[12px] text-[#9ea7ab]">
            <span>
              Langkah {activeStep.stepNumber} dari {routeResult.steps.length} •
              Lantai {activeStep.floorNumber}
            </span>
            {activeStep.distanceMeters > 0 && (
              <span className="tabular-nums font-medium text-[#f7f9fa]">
                {activeStep.distanceMeters} m
              </span>
            )}
          </div>

          <p className="text-[15px] font-medium text-[#f7f9fa] leading-snug">
            {activeStep.instruction}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => {
                setArrived(false);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              className="min-h-[40px] px-3 rounded-[8px] bg-[#2c3c44] hover:bg-[#384a53] disabled:opacity-40 text-[13px] font-medium flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelum
            </button>

            {stepIdx < routeResult.steps.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  const next = stepIdx + 1;
                  setStepIdx(next);
                  setSelectedFloor(routeResult.steps[next].floorNumber);
                }}
                className="flex-1 min-h-[40px] px-4 rounded-[8px] bg-[#0d7480] hover:bg-[#0a5d67] text-white text-[13px] font-medium flex items-center justify-center gap-1"
              >
                Langkah Berikutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setArrived(true)}
                className="flex-1 min-h-[40px] px-4 rounded-[8px] bg-[#0d7480] hover:bg-[#0a5d67] text-white text-[13px] font-medium"
              >
                Konfirmasi Tiba di Tujuan ✓
              </button>
            )}
          </div>
        </div>
      </div>

      {cameraError && (
        <div className="card-static p-3.5 text-[13px] text-[#5d6b72]">
          {cameraError}
        </div>
      )}

      {/* Kalibrasi / Simulasi Orientasi Kompas (Berguna di Desktop atau Saat Sensor Tidak Tersedia) */}
      <div className="card-static p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[14px] font-semibold text-[#1f3038]">
              Kalibrasi & Simulasi Arah Hadap Kamera
            </h2>
            <p className="text-[13px] text-[#5d6b72]">
              Geser sudut hadap untuk menguji perputaran panah navigasi kamera
              (otomatis mengikuti kompas pada ponsel yang mendukung).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDeviceHeading(0)}
            className="btn-secondary !min-h-[36px] !px-3 !text-[12px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            0°
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[12px] font-mono text-[#5d6b72] w-10">0°</span>
          <input
            type="range"
            min={0}
            max={359}
            value={deviceHeading}
            onChange={(e) => setDeviceHeading(Number(e.target.value))}
            aria-label="Sudut arah hadap kamera"
            className="flex-1 accent-[#0d7480]"
          />
          <span className="text-[12px] font-mono text-[#1f3038] font-semibold w-12 text-right tabular-nums">
            {deviceHeading}°
          </span>
        </div>
      </div>
    </div>
  );
}

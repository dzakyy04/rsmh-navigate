"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  QrCode,
  CheckCircle2,
  MapPin,
  Compass,
  AlertCircle,
  ScanLine,
} from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";
import { QRLocation } from "@/types/navigation";

export default function ScanQRPage() {
  const router = useRouter();
  const {
    mapData,
    startLabel,
    startSource,
    endLabel,
    setStartLocation,
    setSelectedFloor,
  } = useNavigation();

  const [manualCode, setManualCode] = useState("");
  const [scanMessage, setScanMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const handleScanQR = (qr: QRLocation) => {
    setStartLocation(qr.nodeId, `${qr.locationName}`, "qr");
    setSelectedFloor(qr.floorNumber);
    setScanMessage({
      type: "success",
      text: `QR Terdeteksi (${qr.qrCode}): Posisi Anda ditetapkan di ${qr.locationName}.`,
    });
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mapData) return;
    const code = manualCode.trim().toUpperCase();
    const found = mapData.qrLocations.find(
      (q) => q.qrCode.toUpperCase() === code
    );
    if (!found) {
      setScanMessage({
        type: "error",
        text: `Kode QR "${code}" tidak terdaftar di sistem.`,
      });
      return;
    }
    handleScanQR(found);
    setManualCode("");
  };

  const handleCheckOutdoorGPS = () => {
    if (!navigator.geolocation) {
      setGpsStatus("Browser tidak mendukung Geolocation GPS.");
      return;
    }
    setGpsStatus("Mendeteksi posisi GPS luar gedung...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus(
          `GPS Luar Gedung terdeteksi (${pos.coords.latitude.toFixed(
            5
          )}, ${pos.coords.longitude.toFixed(
            5
          )}). Catatan: Untuk akurasi lantai & ruangan di dalam gedung, tetap gunakan Scan QR atau Pilih Manual.`
        );
      },
      () => {
        setGpsStatus(
          "Izin GPS tidak diberikan atau sinyal tidak tersedia. Silakan gunakan Scan QR atau Pilih Manual di dalam gedung."
        );
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[rgba(31,48,56,0.12)] pb-4">
        <h1 className="display-heading text-2xl sm:text-3xl">
          Scan QR Code Lokasi Awal
        </h1>
        <p className="text-[15px] text-[#5d6b72] mt-1">
          Pindai titik QR Code di sekitar rumah sakit untuk menetapkan penanda
          &quot;Lokasi Anda&quot; secara akurat di dalam gedung.
        </p>
      </div>

      {/* Status Lokasi Saat Ini */}
      <div className="card-static p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-[8px] bg-[#ecf0f2] text-[#0d7480] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-medium text-[#0d7480]">
              Lokasi Anda Saat Ini (
              {startSource === "qr" ? "QR Scanner" : "Manual"})
            </p>
            <p className="text-[16px] font-semibold text-[#1f3038]">
              {startLabel || "Belum ditentukan"}
            </p>
            {endLabel && (
              <p className="text-[13px] text-[#5d6b72] mt-0.5">
                Tujuan aktif: <strong className="text-[#1f3038]">{endLabel}</strong>
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/peta")}
            className="btn-secondary"
          >
            Lihat di Peta 3D
          </button>
          {endLabel && (
            <button
              type="button"
              onClick={() => router.push("/navigasi")}
              className="btn-primary"
            >
              Petunjuk Rute →
            </button>
          )}
        </div>
      </div>

      {scanMessage && (
        <div
          className={`rounded-[12px] p-4 border flex items-start gap-2.5 text-[14px] font-medium ${
            scanMessage.type === "success"
              ? "bg-white border-[#0d7480] text-[#1f3038]"
              : "bg-white border-[#c83e4d] text-[#c83e4d]"
          }`}
        >
          {scanMessage.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-[#0d7480] shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-[#c83e4d] shrink-0" />
          )}
          <span>{scanMessage.text}</span>
        </div>
      )}

      {/* Input Manual Kode QR */}
      <div className="card-static p-5">
        <div className="flex items-center gap-2 mb-3">
          <ScanLine className="w-5 h-5 text-[#0d7480]" />
          <h2 className="text-[15px] font-semibold text-[#1f3038]">
            Input atau Simulasi ID QR Code
          </h2>
        </div>
        <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Masukkan ID QR (contoh: RSMH-QR-L1-LOBBY)"
            aria-label="ID QR Code"
            className="flex-1 min-h-[44px] px-4 rounded-[8px] bg-[#f7f9fa] border border-[rgba(31,48,56,0.2)] text-[14px] text-[#1f3038] focus:outline-none focus:border-[#0d7480]"
          />
          <button type="submit" className="btn-primary shrink-0">
            Validasi QR
          </button>
        </form>
      </div>

      {/* Daftar Titik QR Code */}
      <div>
        <h2 className="text-[18px] font-semibold text-[#1f3038] mb-3 flex items-center gap-2">
          <QrCode className="w-4 h-4 text-[#0d7480]" />
          Simulasi Pindai Titik QR Code Rumah Sakit
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mapData?.qrLocations.map((qr) => (
            <div
              key={qr.id}
              className="card-interactive p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-[8px] bg-[#f7f9fa] border border-[rgba(31,48,56,0.12)] shrink-0">
                  <QRCodeSVG value={qr.qrCode} size={64} fgColor="#1f3038" />
                </div>
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-[4px] bg-[#ecf0f2] text-[#1f3038] text-[12px] font-medium">
                    Lantai {qr.floorNumber}
                  </span>
                  <h3 className="text-[15px] font-semibold text-[#1f3038] mt-1.5 leading-snug">
                    {qr.locationName}
                  </h3>
                  <p className="text-[12px] font-mono text-[#5d6b72] mt-1">
                    {qr.qrCode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleScanQR(qr)}
                className="btn-primary w-full"
              >
                <QrCode className="w-4 h-4" />
                Simulasikan Scan QR Ini
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Bantuan GPS Luar Gedung */}
      <div className="bg-[#ecf0f2] rounded-[12px] border border-[rgba(31,48,56,0.13)] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1f3038] flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-[#0d7480]" />
              Bantuan GPS Luar Gedung (Opsional)
            </h3>
            <p className="text-[13px] text-[#5d6b72] mt-0.5">
              GPS hanya membantu mendeteksi area luar gedung rumah sakit, bukan
              posisi lantai atau ruangan di dalam gedung.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCheckOutdoorGPS}
            className="btn-secondary shrink-0"
          >
            Cek GPS Luar Gedung
          </button>
        </div>
        {gpsStatus && (
          <p className="mt-3 text-[13px] text-[#1f3038] bg-white p-3 rounded-[8px] border border-[rgba(31,48,56,0.12)]">
            {gpsStatus}
          </p>
        )}
      </div>
    </div>
  );
}

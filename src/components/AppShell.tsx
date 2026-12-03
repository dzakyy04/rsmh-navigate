"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Home,
  Search,
  Map as MapIcon,
  Camera,
  QrCode,
  Navigation,
  Settings,
  Info,
} from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";

const NAV_ITEMS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/cari", label: "Cari", icon: Search },
  { href: "/peta", label: "Peta 3D", icon: MapIcon },
  { href: "/kamera", label: "Kamera", icon: Camera },
  { href: "/scan", label: "Scan QR", icon: QrCode },
  { href: "/navigasi", label: "Petunjuk", icon: Navigation },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { mapData } = useNavigation();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f9fa] text-[#1f3038]">
      {/* Header opaque dengan hairline 1px */}
      <header className="sticky top-0 z-30 bg-[#f7f9fa] border-b border-[rgba(31,48,56,0.13)]">
        <a href="#main-content" className="skip-link">
          Lewati ke konten utama
        </a>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-[8px] bg-[#1f3038] text-[#f7f9fa] flex items-center justify-center transition-colors group-hover:bg-[#0d7480]">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="font-semibold text-[#1f3038] tracking-tight text-base block leading-none">
                RSMH Navigate
              </span>
              <span className="text-[12px] text-[#5d6b72] font-normal mt-0.5 block">
                Navigasi 3D Dalam Gedung
              </span>
            </div>
          </Link>

          {/* Desktop Navigation — 2px active bar di bawah item aktif */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center h-full gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative h-full inline-flex items-center px-3.5 text-[15px] font-medium transition-colors ${
                    active
                      ? "text-[#1f3038]"
                      : "text-[#5d6b72] hover:text-[#1f3038]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-[#0d7480]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-[8px] text-[13px] font-medium border transition ${
                isAdmin
                  ? "bg-[#1f3038] text-[#f7f9fa] border-[#1f3038]"
                  : "bg-white text-[#1f3038] border-[rgba(31,48,56,0.2)] hover:border-[#1f3038]"
              }`}
            >
              <Settings className="w-4 h-4" />
              Admin
            </Link>
          </div>
        </div>

        {/* Strip Informasi Data Simulasi */}
        <div className="bg-[#ecf0f2] border-t border-[rgba(31,48,56,0.1)] px-4 sm:px-6 py-1.5">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 text-[13px] text-[#1f3038]">
            <Info className="w-3.5 h-3.5 shrink-0 text-[#0d7480]" />
            <span className="truncate">
              {mapData?.simulationLabel ||
                "Data Simulasi Prototype — Bukan Denah Resmi RSUP Dr. Mohammad Hoesin (RSMH)"}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="main-content"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12"
      >
        {children}
      </main>

      {/* Mobile Bottom Navigation — touch target >= 44px */}
      <nav
        aria-label="Navigasi mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[rgba(31,48,56,0.13)] px-2 py-1"
      >
        <div className="grid grid-cols-6 gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center justify-center min-h-[48px] rounded-[8px] transition-colors ${
                  active
                    ? "text-[#0d7480] font-semibold"
                    : "text-[#5d6b72] hover:text-[#1f3038]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-4 right-4 h-[2px] bg-[#0d7480]"
                  />
                )}
                <Icon className="w-5 h-5" />
                <span className="text-[11px] mt-0.5">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

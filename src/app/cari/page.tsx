"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  MapPin,
  Navigation,
  Building2,
  Layers,
} from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";
import { SearchableLocation } from "@/types/navigation";

const CATEGORY_FILTERS = [
  "Semua",
  "Poliklinik",
  "Farmasi",
  "Pendaftaran",
  "Kasir",
  "Lift",
  "Toilet",
];

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQ);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [results, setResults] = useState<SearchableLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const { setEndLocation, setStartLocation } = useNavigation();

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(query)}`)
      .then((res) => res.json())
      .then((data) => {
        if (active) setResults(data.results || []);
      })
      .catch((err) => console.error("Error searching:", err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query]);

  const filteredResults = useMemo(() => {
    if (selectedCategory === "Semua") return results;
    return results.filter(
      (r) =>
        r.categoryLabel.toLowerCase().includes(selectedCategory.toLowerCase()) ||
        r.name.toLowerCase().includes(selectedCategory.toLowerCase())
    );
  }, [results, selectedCategory]);

  const handleChooseDestination = (loc: SearchableLocation) => {
    setEndLocation(loc.nodeId, `${loc.name} (Lantai ${loc.floorNumber})`);
    router.push("/peta");
  };

  const handleChooseStart = (loc: SearchableLocation) => {
    setStartLocation(
      loc.nodeId,
      `${loc.name} (Lantai ${loc.floorNumber})`,
      "manual"
    );
    router.push("/peta");
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[rgba(31,48,56,0.12)] pb-4">
        <h1 className="display-heading text-2xl sm:text-3xl">
          Pencarian Lokasi Pelayanan
        </h1>
        <p className="text-[15px] text-[#5d6b72] mt-1.5">
          Cari poliklinik, laboratorium, radiologi, farmasi, loket, atau
          fasilitas umum rumah sakit.
        </p>
      </div>

      {/* Input Pencarian */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#5d6b72] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ketik nama lokasi (contoh: Poliklinik Jantung, Farmasi, Toilet)..."
          aria-label="Kata kunci pencarian lokasi"
          className="w-full min-h-[48px] pl-11 pr-4 rounded-[8px] bg-white border border-[rgba(31,48,56,0.2)] text-[15px] text-[#1f3038] placeholder:text-[#5d6b72] focus:outline-none focus:border-[#0d7480]"
        />
      </div>

      {/* Filter Kategori */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORY_FILTERS.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[38px] px-3.5 rounded-[8px] text-[13px] font-medium whitespace-nowrap border transition ${
                active
                  ? "bg-[#1f3038] text-[#f7f9fa] border-[#1f3038]"
                  : "bg-white text-[#5d6b72] border-[rgba(31,48,56,0.16)] hover:text-[#1f3038] hover:border-[#1f3038]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Daftar Hasil */}
      {loading ? (
        <div className="py-12 text-center text-[15px] text-[#5d6b72]">
          Memuat daftar lokasi...
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="card-static p-8 text-center">
          <p className="text-[16px] font-semibold text-[#1f3038]">
            Lokasi tidak ditemukan
          </p>
          <p className="text-[14px] text-[#5d6b72] mt-1">
            Coba kata kunci lain atau pilih kategori &quot;Semua&quot;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResults.map((loc) => (
            <div
              key={loc.id}
              className="card-interactive p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-[6px] bg-[#ecf0f2] text-[#1f3038] text-[12px] font-medium">
                      {loc.categoryLabel}
                    </span>
                    {loc.code && (
                      <span className="px-2 py-1 rounded-[6px] bg-[#1f3038] text-[#f7f9fa] text-[11px] font-mono">
                        {loc.code}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0d7480]">
                    <Layers className="w-3.5 h-3.5" />
                    Lantai {loc.floorNumber}
                  </span>
                </div>

                <h2 className="text-[18px] font-semibold text-[#1f3038] mt-3">
                  {loc.name}
                </h2>

                <p className="text-[13px] text-[#5d6b72] flex items-center gap-1.5 mt-1">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  {loc.buildingName} • {loc.floorName}
                </p>

                {loc.description && (
                  <p className="text-[14px] text-[#5d6b72] mt-2.5 leading-relaxed">
                    {loc.description}
                  </p>
                )}
              </div>

              <div className="flex gap-2.5 pt-3 border-t border-[rgba(31,48,56,0.1)]">
                <button
                  type="button"
                  onClick={() => handleChooseStart(loc)}
                  className="btn-secondary flex-1"
                >
                  <MapPin className="w-4 h-4" />
                  Lokasi Awal
                </button>
                <button
                  type="button"
                  onClick={() => handleChooseDestination(loc)}
                  className="btn-primary flex-1"
                >
                  <Navigation className="w-4 h-4" />
                  Arahkan ke Sini
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CariPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-[15px] text-[#5d6b72]">
          Memuat halaman pencarian...
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}

"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useNavigation } from "@/context/NavigationContext";
import {
  Building,
  Facility,
  Floor,
  NavigationEdge,
  NavigationNode,
  QRLocation,
  Room,
} from "@/types/navigation";

type TabKey =
  | "buildings"
  | "floors"
  | "rooms"
  | "facilities"
  | "nodes"
  | "edges"
  | "qrLocations";

const TABS: { key: TabKey; label: string }[] = [
  { key: "buildings", label: "Gedung" },
  { key: "floors", label: "Lantai" },
  { key: "rooms", label: "Ruangan" },
  { key: "facilities", label: "Fasilitas" },
  { key: "nodes", label: "Node" },
  { key: "edges", label: "Edge / Jalur" },
  { key: "qrLocations", label: "QR Code" },
];

function AdminMapContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabKey) || "qrLocations";
  const [activeTab, setActiveTab] = useState<TabKey>(
    TABS.some((t) => t.key === initialTab) ? initialTab : "qrLocations"
  );

  const { mapData, refreshMapData } = useNavigation();
  const [editingItem, setEditingItem] = useState<Record<string, unknown> | null>(
    null
  );
  const [isCreating, setIsCreating] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  if (!mapData) {
    return (
      <div className="py-12 text-center text-[15px] text-[#5d6b72]">
        Memuat data manajemen peta...
      </div>
    );
  }

  const startCreate = () => {
    setFeedback(null);
    setIsCreating(true);
    const defaultFloor = mapData.floors[0];
    const defaultBuilding = mapData.buildings[0];
    const defaultNode = mapData.nodes[0];

    switch (activeTab) {
      case "buildings":
        setEditingItem({
          id: "",
          name: "",
          code: "",
          description: "",
          position: { x: 0, y: 0, z: 0 },
          dimensions: { width: 30, height: 15, depth: 24 },
        });
        break;
      case "floors":
        setEditingItem({
          id: "",
          buildingId: defaultBuilding?.id || "bld-utama",
          floorNumber: mapData.floors.length + 1,
          name: "",
          elevation: mapData.floors.length * 5.5,
          width: 30,
          depth: 24,
        });
        break;
      case "rooms":
        setEditingItem({
          id: "",
          buildingId: defaultBuilding?.id || "bld-utama",
          floorId: defaultFloor?.id || "flr-1",
          floorNumber: defaultFloor?.floorNumber || 1,
          name: "",
          category: "poliklinik",
          description: "",
          position: { x: 0, y: defaultFloor?.elevation || 0, z: 0 },
          size: { width: 5, height: 3.2, depth: 4 },
          color: "#0d7480",
          nodeId: defaultNode?.id || "",
        });
        break;
      case "facilities":
        setEditingItem({
          id: "",
          buildingId: defaultBuilding?.id || "bld-utama",
          floorId: defaultFloor?.id || "flr-1",
          floorNumber: defaultFloor?.floorNumber || 1,
          name: "",
          type: "toilet",
          position: { x: 0, y: defaultFloor?.elevation || 0, z: 0 },
          size: { width: 3, height: 3, depth: 3 },
          isWheelchairAccessible: true,
          nodeId: defaultNode?.id || "",
        });
        break;
      case "nodes":
        setEditingItem({
          id: "",
          buildingId: defaultBuilding?.id || "bld-utama",
          floorId: defaultFloor?.id || "flr-1",
          floorNumber: defaultFloor?.floorNumber || 1,
          label: "",
          type: "corridor",
          x: 0,
          y: defaultFloor?.elevation || 0,
          z: 0,
        });
        break;
      case "edges":
        setEditingItem({
          id: "",
          fromNodeId: mapData.nodes[0]?.id || "",
          toNodeId: mapData.nodes[1]?.id || "",
          distance: 5,
          travelTimeSeconds: 6,
          edgeType: "corridor",
          isWheelchairAccessible: true,
          hasStairs: false,
          bidirectional: true,
        });
        break;
      case "qrLocations":
        setEditingItem({
          id: "",
          qrCode: `RSMH-QR-${Date.now().toString().slice(-4)}`,
          locationName: "",
          buildingId: defaultBuilding?.id || "bld-utama",
          floorId: defaultFloor?.id || "flr-1",
          floorNumber: defaultFloor?.floorNumber || 1,
          x: 0,
          y: defaultFloor?.elevation || 0,
          z: 0,
          nodeId: defaultNode?.id || "",
        });
        break;
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSaving(true);
    setFeedback(null);

    try {
      const method = isCreating ? "POST" : "PUT";
      const res = await fetch(`/api/admin/${activeTab}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingItem),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: json.error || "Gagal menyimpan." });
      } else {
        await refreshMapData();
        setEditingItem(null);
        setIsCreating(false);
        setFeedback({
          type: "success",
          text: isCreating
            ? "Data berhasil ditambahkan."
            : "Data berhasil diperbarui.",
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(`Yakin ingin menghapus item '${id}'?`)) return;
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/${activeTab}?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        await refreshMapData();
        setFeedback({ type: "success", text: `Item '${id}' berhasil dihapus.` });
      } else {
        const json = await res.json();
        setFeedback({ type: "error", text: json.error || "Gagal menghapus." });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan." });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[rgba(31,48,56,0.12)] pb-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0d7480] hover:underline mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Admin Dashboard
          </Link>
          <h1 className="display-heading text-2xl sm:text-3xl">
            Manajemen Peta & Data Navigasi
          </h1>
        </div>
        <button type="button" onClick={startCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          Tambah Data Baru
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-[12px] p-4 border text-[14px] font-medium flex items-center gap-2.5 ${
            feedback.type === "success"
              ? "bg-white border-[#0d7480] text-[#1f3038]"
              : "bg-white border-[#c83e4d] text-[#c83e4d]"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-[#0d7480]" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#c83e4d]" />
          )}
          {feedback.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setActiveTab(t.key);
              setEditingItem(null);
              setIsCreating(false);
            }}
            className={`min-h-[40px] px-4 rounded-[8px] text-[13px] font-medium whitespace-nowrap border transition ${
              activeTab === t.key
                ? "bg-[#1f3038] text-[#f7f9fa] border-[#1f3038]"
                : "bg-white text-[#5d6b72] border-[rgba(31,48,56,0.16)] hover:text-[#1f3038]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Form Tambah / Edit */}
      {editingItem && (
        <form
          onSubmit={handleSave}
          className="card-static p-5 space-y-4 border-[#0d7480]"
        >
          <div className="flex items-center justify-between border-b border-[rgba(31,48,56,0.12)] pb-3">
            <h2 className="text-[16px] font-semibold text-[#1f3038]">
              {isCreating ? "Tambah" : "Edit"}{" "}
              {TABS.find((t) => t.key === activeTab)?.label}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setIsCreating(false);
              }}
              className="text-[#5d6b72] hover:text-[#1f3038]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <EntityFormFields
            tab={activeTab}
            item={editingItem}
            setItem={setEditingItem}
            mapData={mapData}
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setIsCreating(false);
              }}
              className="btn-secondary"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      )}

      {/* Tabel Data */}
      <div className="card-static overflow-x-auto">
        <EntityTable
          tab={activeTab}
          mapData={mapData}
          onEdit={(item) => {
            setIsCreating(false);
            setEditingItem({ ...item });
          }}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

function EntityFormFields({
  tab,
  item,
  setItem,
  mapData,
}: {
  tab: TabKey;
  item: Record<string, unknown>;
  setItem: React.Dispatch<React.SetStateAction<Record<string, unknown> | null>>;
  mapData: ReturnType<typeof useNavigation>["mapData"];
}) {
  const update = (key: string, val: unknown) =>
    setItem((prev) => (prev ? { ...prev, [key]: val } : prev));

  const updateNested = (parent: string, key: string, val: number) =>
    setItem((prev) =>
      prev
        ? {
            ...prev,
            [parent]: {
              ...((prev[parent] as Record<string, number>) || {}),
              [key]: val,
            },
          }
        : prev
    );

  const inputCls =
    "w-full min-h-[40px] px-3 rounded-[8px] border border-[rgba(31,48,56,0.2)] text-[13px] bg-[#f7f9fa] text-[#1f3038] focus:outline-none focus:border-[#0d7480]";
  const labelCls = "block text-[12px] font-medium text-[#5d6b72] mb-1";

  if (tab === "buildings") {
    const b = item as unknown as Building;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Nama Gedung</label>
          <input
            required
            className={inputCls}
            value={b.name || ""}
            onChange={(e) => update("name", e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>Kode Gedung</label>
          <input
            required
            className={inputCls}
            value={b.code || ""}
            onChange={(e) => update("code", e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Deskripsi</label>
          <input
            className={inputCls}
            value={b.description || ""}
            onChange={(e) => update("description", e.target.value)}
          />
        </div>
      </div>
    );
  }

  if (tab === "floors") {
    const f = item as unknown as Floor;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Gedung</label>
          <select
            className={inputCls}
            value={f.buildingId}
            onChange={(e) => update("buildingId", e.target.value)}
          >
            {mapData?.buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Nomor Lantai</label>
          <input
            type="number"
            required
            className={inputCls}
            value={f.floorNumber ?? 1}
            onChange={(e) => update("floorNumber", Number(e.target.value))}
          />
        </div>
        <div>
          <label className={labelCls}>Elevasi Fisik Y (meter)</label>
          <input
            type="number"
            step="0.5"
            required
            className={inputCls}
            value={f.elevation ?? 0}
            onChange={(e) => update("elevation", Number(e.target.value))}
          />
        </div>
        <div className="sm:col-span-3">
          <label className={labelCls}>Nama Lantai</label>
          <input
            required
            className={inputCls}
            value={f.name || ""}
            onChange={(e) => update("name", e.target.value)}
          />
        </div>
      </div>
    );
  }

  if (tab === "rooms") {
    const r = item as unknown as Room;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Nama Ruangan</label>
          <input
            required
            className={inputCls}
            value={r.name || ""}
            onChange={(e) => update("name", e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>Kategori</label>
          <select
            className={inputCls}
            value={r.category}
            onChange={(e) => update("category", e.target.value)}
          >
            {[
              "poliklinik",
              "laboratorium",
              "radiologi",
              "farmasi",
              "lobby",
              "pendaftaran",
              "kasir",
              "ruangan",
            ].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Lantai</label>
          <select
            className={inputCls}
            value={r.floorNumber}
            onChange={(e) => {
              const fn = Number(e.target.value);
              const flr = mapData?.floors.find((fl) => fl.floorNumber === fn);
              update("floorNumber", fn);
              if (flr) {
                update("floorId", flr.id);
                updateNested("position", "y", flr.elevation);
              }
            }}
          >
            {mapData?.floors.map((fl) => (
              <option key={fl.id} value={fl.floorNumber}>
                Lantai {fl.floorNumber}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Koordinat X</label>
          <input
            type="number"
            step="0.5"
            className={inputCls}
            value={r.position?.x ?? 0}
            onChange={(e) =>
              updateNested("position", "x", Number(e.target.value))
            }
          />
        </div>
        <div>
          <label className={labelCls}>Koordinat Z</label>
          <input
            type="number"
            step="0.5"
            className={inputCls}
            value={r.position?.z ?? 0}
            onChange={(e) =>
              updateNested("position", "z", Number(e.target.value))
            }
          />
        </div>
        <div>
          <label className={labelCls}>Node Navigasi Terhubung</label>
          <select
            className={inputCls}
            value={r.nodeId}
            onChange={(e) => update("nodeId", e.target.value)}
          >
            {mapData?.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                L{n.floorNumber} — {n.label} ({n.id})
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  if (tab === "facilities") {
    const f = item as unknown as Facility;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Nama Fasilitas</label>
          <input
            required
            className={inputCls}
            value={f.name || ""}
            onChange={(e) => update("name", e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>Tipe</label>
          <select
            className={inputCls}
            value={f.type}
            onChange={(e) => update("type", e.target.value)}
          >
            {[
              "lift",
              "tangga",
              "toilet",
              "pintu_masuk",
              "informasi",
              "tunggu",
            ].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Node Terhubung</label>
          <select
            className={inputCls}
            value={f.nodeId}
            onChange={(e) => update("nodeId", e.target.value)}
          >
            {mapData?.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                L{n.floorNumber} — {n.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Koordinat X</label>
          <input
            type="number"
            step="0.5"
            className={inputCls}
            value={f.position?.x ?? 0}
            onChange={(e) =>
              updateNested("position", "x", Number(e.target.value))
            }
          />
        </div>
        <div>
          <label className={labelCls}>Koordinat Z</label>
          <input
            type="number"
            step="0.5"
            className={inputCls}
            value={f.position?.z ?? 0}
            onChange={(e) =>
              updateNested("position", "z", Number(e.target.value))
            }
          />
        </div>
        <div className="flex items-center gap-2 pt-5">
          <input
            type="checkbox"
            checked={Boolean(f.isWheelchairAccessible)}
            onChange={(e) =>
              update("isWheelchairAccessible", e.target.checked)
            }
          />
          <span className="text-[13px] font-medium text-[#1f3038]">
            Ramah Kursi Roda
          </span>
        </div>
      </div>
    );
  }

  if (tab === "nodes") {
    const n = item as unknown as NavigationNode;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Label Node</label>
          <input
            required
            className={inputCls}
            value={n.label || ""}
            onChange={(e) => update("label", e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls}>Tipe Node</label>
          <select
            className={inputCls}
            value={n.type}
            onChange={(e) => update("type", e.target.value)}
          >
            {[
              "corridor",
              "room_entrance",
              "lobby",
              "lift",
              "stairs",
              "qr_point",
              "intersection",
            ].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Lantai</label>
          <select
            className={inputCls}
            value={n.floorNumber}
            onChange={(e) => {
              const fn = Number(e.target.value);
              const flr = mapData?.floors.find((fl) => fl.floorNumber === fn);
              update("floorNumber", fn);
              if (flr) {
                update("floorId", flr.id);
                update("y", flr.elevation);
              }
            }}
          >
            {mapData?.floors.map((fl) => (
              <option key={fl.id} value={fl.floorNumber}>
                Lantai {fl.floorNumber}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>X</label>
          <input
            type="number"
            step="0.5"
            className={inputCls}
            value={n.x ?? 0}
            onChange={(e) => update("x", Number(e.target.value))}
          />
        </div>
        <div>
          <label className={labelCls}>Y (Elevasi)</label>
          <input
            type="number"
            step="0.5"
            className={inputCls}
            value={n.y ?? 0}
            onChange={(e) => update("y", Number(e.target.value))}
          />
        </div>
        <div>
          <label className={labelCls}>Z</label>
          <input
            type="number"
            step="0.5"
            className={inputCls}
            value={n.z ?? 0}
            onChange={(e) => update("z", Number(e.target.value))}
          />
        </div>
      </div>
    );
  }

  if (tab === "edges") {
    const ed = item as unknown as NavigationEdge;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Dari Node</label>
          <select
            className={inputCls}
            value={ed.fromNodeId}
            onChange={(e) => update("fromNodeId", e.target.value)}
          >
            {mapData?.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                L{n.floorNumber} — {n.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Ke Node</label>
          <select
            className={inputCls}
            value={ed.toNodeId}
            onChange={(e) => update("toNodeId", e.target.value)}
          >
            {mapData?.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                L{n.floorNumber} — {n.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Tipe Jalur</label>
          <select
            className={inputCls}
            value={ed.edgeType}
            onChange={(e) => update("edgeType", e.target.value)}
          >
            {["corridor", "lift", "stairs", "ramp"].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Jarak (meter)</label>
          <input
            type="number"
            step="0.5"
            className={inputCls}
            value={ed.distance ?? 1}
            onChange={(e) => update("distance", Number(e.target.value))}
          />
        </div>
        <div>
          <label className={labelCls}>Estimasi Waktu (detik)</label>
          <input
            type="number"
            className={inputCls}
            value={ed.travelTimeSeconds ?? 5}
            onChange={(e) =>
              update("travelTimeSeconds", Number(e.target.value))
            }
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-4">
          <label className="flex items-center gap-1.5 text-[13px]">
            <input
              type="checkbox"
              checked={Boolean(ed.isWheelchairAccessible)}
              onChange={(e) =>
                update("isWheelchairAccessible", e.target.checked)
              }
            />
            Kursi Roda
          </label>
          <label className="flex items-center gap-1.5 text-[13px]">
            <input
              type="checkbox"
              checked={Boolean(ed.hasStairs)}
              onChange={(e) => update("hasStairs", e.target.checked)}
            />
            Bertangga
          </label>
          <label className="flex items-center gap-1.5 text-[13px]">
            <input
              type="checkbox"
              checked={Boolean(ed.bidirectional)}
              onChange={(e) => update("bidirectional", e.target.checked)}
            />
            Dua Arah
          </label>
        </div>
      </div>
    );
  }

  const q = item as unknown as QRLocation;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label className={labelCls}>ID QR Code</label>
        <input
          required
          className={inputCls}
          value={q.qrCode || ""}
          onChange={(e) => update("qrCode", e.target.value)}
        />
      </div>
      <div>
        <label className={labelCls}>Nama Lokasi</label>
        <input
          required
          className={inputCls}
          value={q.locationName || ""}
          onChange={(e) => update("locationName", e.target.value)}
        />
      </div>
      <div>
        <label className={labelCls}>Node Terhubung</label>
        <select
          className={inputCls}
          value={q.nodeId}
          onChange={(e) => {
            const node = mapData?.nodes.find((n) => n.id === e.target.value);
            update("nodeId", e.target.value);
            if (node) {
              update("floorId", node.floorId);
              update("floorNumber", node.floorNumber);
              update("x", node.x);
              update("y", node.y);
              update("z", node.z);
            }
          }}
        >
          {mapData?.nodes.map((n) => (
            <option key={n.id} value={n.id}>
              L{n.floorNumber} — {n.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelCls}>Koordinat X</label>
        <input
          type="number"
          step="0.5"
          className={inputCls}
          value={q.x ?? 0}
          onChange={(e) => update("x", Number(e.target.value))}
        />
      </div>
      <div>
        <label className={labelCls}>Koordinat Y</label>
        <input
          type="number"
          step="0.5"
          className={inputCls}
          value={q.y ?? 0}
          onChange={(e) => update("y", Number(e.target.value))}
        />
      </div>
      <div>
        <label className={labelCls}>Koordinat Z</label>
        <input
          type="number"
          step="0.5"
          className={inputCls}
          value={q.z ?? 0}
          onChange={(e) => update("z", Number(e.target.value))}
        />
      </div>
    </div>
  );
}

function EntityTable({
  tab,
  mapData,
  onEdit,
  onDelete,
}: {
  tab: TabKey;
  mapData: NonNullable<ReturnType<typeof useNavigation>["mapData"]>;
  onEdit: (item: Record<string, unknown>) => void;
  onDelete: (id: string) => void;
}) {
  const thCls =
    "text-left px-4 py-3 text-[12px] font-medium text-[#5d6b72] bg-[#ecf0f2] border-b border-[rgba(31,48,56,0.13)]";
  const tdCls =
    "px-4 py-3 text-[13px] text-[#1f3038] border-b border-[rgba(31,48,56,0.08)]";

  const items = mapData[tab] as Array<Record<string, unknown> & { id: string }>;

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr>
          <th className={thCls}>ID / Info Utama</th>
          <th className={thCls}>Detail</th>
          <th className={`${thCls} text-right`}>Aksi</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id} className="hover:bg-[#f7f9fa]">
            <td className={tdCls}>
              <div className="flex items-center gap-3">
                {tab === "qrLocations" && (
                  <div className="p-1 bg-[#f7f9fa] border border-[rgba(31,48,56,0.12)] rounded-[6px]">
                    <QRCodeSVG
                      value={String(item.qrCode || item.id)}
                      size={36}
                      fgColor="#1f3038"
                    />
                  </div>
                )}
                <div>
                  <p className="font-semibold text-[#1f3038]">
                    {String(
                      item.name ||
                        item.label ||
                        item.locationName ||
                        `${item.fromNodeId} → ${item.toNodeId}`
                    )}
                  </p>
                  <p className="font-mono text-[11px] text-[#5d6b72]">
                    {String(item.qrCode || item.id)}
                  </p>
                </div>
              </div>
            </td>
            <td className={`${tdCls} text-[#5d6b72]`}>
              {tab === "buildings" && String(item.code)}
              {tab === "floors" &&
                `Lantai ${item.floorNumber} • Elevasi Y: ${item.elevation}m`}
              {tab === "rooms" &&
                `Lantai ${item.floorNumber} • ${item.category} • Node: ${item.nodeId}`}
              {tab === "facilities" &&
                `Lantai ${item.floorNumber} • ${item.type} • Kursi Roda: ${
                  item.isWheelchairAccessible ? "Ya" : "Tidak"
                }`}
              {tab === "nodes" &&
                `Lantai ${item.floorNumber} • (${item.x}, ${item.y}, ${item.z})`}
              {tab === "edges" &&
                `${item.edgeType} • ${item.distance}m • Kursi Roda: ${
                  item.isWheelchairAccessible ? "Ya" : "Tidak"
                }`}
              {tab === "qrLocations" &&
                `Lantai ${item.floorNumber} • (${item.x}, ${item.y}, ${item.z}) • Node: ${item.nodeId}`}
            </td>
            <td className={`${tdCls} text-right whitespace-nowrap`}>
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-[#ecf0f2] text-[#1f3038] hover:bg-[#dce3e7] mr-1.5 font-medium transition"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-white border border-[rgba(200,62,77,0.3)] text-[#c83e4d] hover:bg-[#fdf2f3] font-medium transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function AdminPetaPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-[15px] text-[#5d6b72]">
          Memuat Manajemen Peta...
        </div>
      }
    >
      <AdminMapContent />
    </Suspense>
  );
}

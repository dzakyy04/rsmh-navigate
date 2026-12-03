import fs from "fs/promises";
import path from "path";
import { INITIAL_HOSPITAL_DATA } from "@/lib/seed-data";
import { HospitalMapData, SearchableLocation } from "@/types/navigation";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "hospital-map.json");

export async function getMapData(): Promise<HospitalMapData> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as HospitalMapData;
  } catch {
    await saveMapData(INITIAL_HOSPITAL_DATA);
    return INITIAL_HOSPITAL_DATA;
  }
}

export async function saveMapData(data: HospitalMapData): Promise<HospitalMapData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const updated: HospitalMapData = {
    ...data,
    lastUpdated: new Date().toISOString(),
  };
  await fs.writeFile(DATA_FILE, JSON.stringify(updated, null, 2), "utf-8");
  return updated;
}

export async function resetMapData(): Promise<HospitalMapData> {
  return saveMapData(INITIAL_HOSPITAL_DATA);
}

const ROOM_CATEGORY_LABELS: Record<string, string> = {
  poliklinik: "Poliklinik",
  laboratorium: "Laboratorium",
  radiologi: "Radiologi",
  farmasi: "Farmasi",
  lobby: "Lobby",
  pendaftaran: "Pendaftaran",
  kasir: "Kasir",
  ruangan: "Ruangan Pelayanan",
};

const FACILITY_TYPE_LABELS: Record<string, string> = {
  lift: "Lift",
  tangga: "Tangga",
  toilet: "Toilet",
  pintu_masuk: "Pintu Masuk",
  informasi: "Informasi",
  tunggu: "Ruang Tunggu",
};

export function getSearchableLocations(
  data: HospitalMapData,
  query?: string
): SearchableLocation[] {
  const buildingMap = new Map(data.buildings.map((b) => [b.id, b.name]));
  const floorMap = new Map(data.floors.map((f) => [f.id, f.name]));

  const results: SearchableLocation[] = [];

  for (const room of data.rooms) {
    results.push({
      id: room.id,
      kind: "room",
      name: room.name,
      code: room.code,
      grupLokasi: room.grupLokasi,
      tpoFarmasi: room.tpoFarmasi,
      categoryLabel: room.grupLokasi
        ? `${ROOM_CATEGORY_LABELS[room.category] || "Ruangan"} (${room.grupLokasi})`
        : ROOM_CATEGORY_LABELS[room.category] || "Ruangan",
      buildingId: room.buildingId,
      buildingName: buildingMap.get(room.buildingId) || "Instalasi Rawat Jalan",
      floorId: room.floorId,
      floorNumber: room.floorNumber,
      floorName: floorMap.get(room.floorId) || `Lantai ${room.floorNumber}`,
      nodeId: room.nodeId,
      position: room.position,
      description: room.description,
    });
  }

  for (const fac of data.facilities) {
    results.push({
      id: fac.id,
      kind: "facility",
      name: fac.name,
      categoryLabel: FACILITY_TYPE_LABELS[fac.type] || "Fasilitas",
      buildingId: fac.buildingId,
      buildingName: buildingMap.get(fac.buildingId) || "Gedung Utama",
      floorId: fac.floorId,
      floorNumber: fac.floorNumber,
      floorName: floorMap.get(fac.floorId) || `Lantai ${fac.floorNumber}`,
      nodeId: fac.nodeId,
      position: fac.position,
    });
  }

  if (!query || !query.trim()) {
    return results;
  }

  const q = query.trim().toLowerCase();
  return results.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      (item.code && item.code.toLowerCase().includes(q)) ||
      (item.grupLokasi && item.grupLokasi.toLowerCase().includes(q)) ||
      item.categoryLabel.toLowerCase().includes(q) ||
      `lantai ${item.floorNumber}`.includes(q) ||
      item.buildingName.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q))
  );
}

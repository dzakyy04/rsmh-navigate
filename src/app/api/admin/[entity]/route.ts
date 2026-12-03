import { NextRequest, NextResponse } from "next/server";
import { getMapData, saveMapData } from "@/lib/map-store";
import { HospitalMapData } from "@/types/navigation";

type EntityKey =
  | "buildings"
  | "floors"
  | "rooms"
  | "facilities"
  | "nodes"
  | "edges"
  | "qrLocations";

const ENTITY_MAP: Record<string, EntityKey> = {
  buildings: "buildings",
  floors: "floors",
  rooms: "rooms",
  facilities: "facilities",
  nodes: "nodes",
  edges: "edges",
  qr: "qrLocations",
  qrLocations: "qrLocations",
};

function resolveEntity(raw: string): EntityKey | null {
  return ENTITY_MAP[raw] || null;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ entity: string }> }
) {
  const { entity } = await context.params;
  const key = resolveEntity(entity);
  if (!key) {
    return NextResponse.json(
      { error: `Entitas '${entity}' tidak dikenali.` },
      { status: 404 }
    );
  }

  const data = await getMapData();
  return NextResponse.json({ items: data[key] });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ entity: string }> }
) {
  const { entity } = await context.params;
  const key = resolveEntity(entity);
  if (!key) {
    return NextResponse.json(
      { error: `Entitas '${entity}' tidak dikenali.` },
      { status: 404 }
    );
  }

  const payload = await request.json();
  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }

  const data = await getMapData();
  const id =
    payload.id && String(payload.id).trim()
      ? String(payload.id).trim()
      : `${key.slice(0, 3)}-${Date.now()}`;

  const newItem = { ...payload, id };
  const list = data[key] as Array<{ id: string }>;

  if (list.some((item) => item.id === id)) {
    return NextResponse.json(
      { error: `Item dengan ID '${id}' sudah ada.` },
      { status: 409 }
    );
  }

  const updated: HospitalMapData = {
    ...data,
    [key]: [...list, newItem],
  };

  await saveMapData(updated);
  return NextResponse.json({ item: newItem }, { status: 201 });
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ entity: string }> }
) {
  const { entity } = await context.params;
  const key = resolveEntity(entity);
  if (!key) {
    return NextResponse.json(
      { error: `Entitas '${entity}' tidak dikenali.` },
      { status: 404 }
    );
  }

  const payload = await request.json();
  if (!payload || !payload.id) {
    return NextResponse.json(
      { error: "ID item wajib disertakan untuk pembaruan." },
      { status: 400 }
    );
  }

  const data = await getMapData();
  const list = data[key] as Array<{ id: string }>;
  const idx = list.findIndex((item) => item.id === payload.id);

  if (idx === -1) {
    return NextResponse.json(
      { error: `Item dengan ID '${payload.id}' tidak ditemukan.` },
      { status: 404 }
    );
  }

  const updatedList = [...list];
  updatedList[idx] = { ...updatedList[idx], ...payload };

  const updated: HospitalMapData = {
    ...data,
    [key]: updatedList,
  };

  await saveMapData(updated);
  return NextResponse.json({ item: updatedList[idx] });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ entity: string }> }
) {
  const { entity } = await context.params;
  const key = resolveEntity(entity);
  if (!key) {
    return NextResponse.json(
      { error: `Entitas '${entity}' tidak dikenali.` },
      { status: 404 }
    );
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Parameter query 'id' wajib disertakan." },
      { status: 400 }
    );
  }

  const data = await getMapData();
  const list = data[key] as Array<{ id: string }>;
  const filtered = list.filter((item) => item.id !== id);

  if (filtered.length === list.length) {
    return NextResponse.json(
      { error: `Item dengan ID '${id}' tidak ditemukan.` },
      { status: 404 }
    );
  }

  const updated: HospitalMapData = {
    ...data,
    [key]: filtered,
  };

  await saveMapData(updated);
  return NextResponse.json({ deletedId: id });
}

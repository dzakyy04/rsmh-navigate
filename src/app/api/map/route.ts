import { NextResponse } from "next/server";
import { getMapData } from "@/lib/map-store";

export async function GET() {
  try {
    const data = await getMapData();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Gagal memuat data peta:", error);
    return NextResponse.json(
      { error: "Gagal memuat data peta rumah sakit." },
      { status: 500 }
    );
  }
}

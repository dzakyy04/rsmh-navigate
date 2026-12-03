import { NextRequest, NextResponse } from "next/server";
import { getMapData, getSearchableLocations } from "@/lib/map-store";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") || "";
    const data = await getMapData();
    const results = getSearchableLocations(data, q);
    return NextResponse.json({ results });
  } catch (error) {
    console.error("Gagal mencari lokasi:", error);
    return NextResponse.json(
      { error: "Gagal melakukan pencarian lokasi." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { resetMapData } from "@/lib/map-store";

export async function POST() {
  try {
    const data = await resetMapData();
    return NextResponse.json({
      message: "Data peta berhasil dikembalikan ke data simulasi awal.",
      data,
    });
  } catch (error) {
    console.error("Gagal mereset data peta:", error);
    return NextResponse.json(
      { error: "Gagal mereset data peta." },
      { status: 500 }
    );
  }
}

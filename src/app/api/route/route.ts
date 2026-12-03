import { NextRequest, NextResponse } from "next/server";
import { findShortestPathDijkstra } from "@/lib/dijkstra";
import { getMapData } from "@/lib/map-store";
import { AccessibilityMode } from "@/types/navigation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { startNodeId, endNodeId, accessibilityMode = "normal" } = body as {
      startNodeId?: string;
      endNodeId?: string;
      accessibilityMode?: AccessibilityMode;
    };

    if (!startNodeId || !endNodeId) {
      return NextResponse.json(
        { error: "startNodeId dan endNodeId wajib diisi." },
        { status: 400 }
      );
    }

    const data = await getMapData();
    const result = findShortestPathDijkstra(
      data.nodes,
      data.edges,
      startNodeId,
      endNodeId,
      accessibilityMode
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Gagal menghitung rute:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghitung rute." },
      { status: 500 }
    );
  }
}

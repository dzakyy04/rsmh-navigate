import {
  AccessibilityMode,
  NavigationEdge,
  NavigationNode,
  NavigationStep,
  RouteResult,
} from "@/types/navigation";

function isEdgeAllowed(
  edge: NavigationEdge,
  mode: AccessibilityMode
): boolean {
  if (mode === "wheelchair") {
    return edge.isWheelchairAccessible && !edge.hasStairs;
  }
  if (mode === "no_stairs") {
    return !edge.hasStairs && edge.edgeType !== "stairs";
  }
  return true;
}

type AdjacencyEntry = {
  toNodeId: string;
  edge: NavigationEdge;
};

function computeTurnDirection(
  prev: NavigationNode,
  curr: NavigationNode,
  next: NavigationNode
): "straight" | "left" | "right" {
  const v1x = curr.x - prev.x;
  const v1z = curr.z - prev.z;
  const v2x = next.x - curr.x;
  const v2z = next.z - curr.z;

  const len1 = Math.hypot(v1x, v1z);
  const len2 = Math.hypot(v2x, v2z);
  if (len1 < 0.01 || len2 < 0.01) return "straight";

  // Pada sistem koordinat Three.js (X kanan, Z ke arah pengguna/selatan):
  // Cross product Y = v1z * v2x - v1x * v2z
  const cross = v1z * v2x - v1x * v2z;
  const dot = v1x * v2x + v1z * v2z;
  const angle = Math.atan2(cross, dot); // radian (-PI .. PI)
  const deg = (angle * 180) / Math.PI;

  if (Math.abs(deg) < 35) return "straight";
  return deg > 0 ? "left" : "right";
}

function generateNavigationSteps(
  pathNodes: NavigationNode[],
  edgesUsed: NavigationEdge[]
): NavigationStep[] {
  if (pathNodes.length === 0) return [];

  const steps: NavigationStep[] = [];
  const startNode = pathNodes[0];

  steps.push({
    stepNumber: 1,
    instruction: `Mulai perjalanan dari ${startNode.label} (Lantai ${startNode.floorNumber}).`,
    direction: "start",
    floorNumber: startNode.floorNumber,
    nodeId: startNode.id,
    distanceMeters: 0,
    estimatedSeconds: 0,
  });

  if (pathNodes.length === 1) {
    steps.push({
      stepNumber: 2,
      instruction: `Anda sudah berada di lokasi tujuan: ${startNode.label}.`,
      direction: "arrive",
      floorNumber: startNode.floorNumber,
      nodeId: startNode.id,
      distanceMeters: 0,
      estimatedSeconds: 0,
    });
    return steps;
  }

  let stepIdx = 2;
  let i = 0;

  while (i < edgesUsed.length) {
    const edge = edgesUsed[i];
    const fromNode = pathNodes[i];
    const toNode = pathNodes[i + 1];

    // Perpindahan antar lantai (gabungkan segmen lift/tangga yang berurutan)
    if (
      fromNode.floorNumber !== toNode.floorNumber &&
      (edge.edgeType === "lift" || edge.edgeType === "stairs")
    ) {
      const transitionType = edge.edgeType;
      let totalDist = edge.distance;
      let totalTime = edge.travelTimeSeconds;
      let finalIdx = i + 1;

      while (
        finalIdx < edgesUsed.length &&
        edgesUsed[finalIdx].edgeType === transitionType &&
        pathNodes[finalIdx].floorNumber !== pathNodes[finalIdx + 1].floorNumber
      ) {
        totalDist += edgesUsed[finalIdx].distance;
        totalTime += edgesUsed[finalIdx].travelTimeSeconds;
        finalIdx++;
      }

      const targetFloor = pathNodes[finalIdx].floorNumber;
      const goingUp = targetFloor > fromNode.floorNumber;
      const facilityName =
        transitionType === "lift" ? "Lift Pengunjung" : "Tangga Utama";

      steps.push({
        stepNumber: stepIdx++,
        instruction: `${goingUp ? "Naik" : "Turun"} ke Lantai ${targetFloor} menggunakan ${facilityName}.`,
        direction: goingUp ? "up" : "down",
        floorNumber: targetFloor,
        nodeId: pathNodes[finalIdx].id,
        distanceMeters: Number(totalDist.toFixed(1)),
        estimatedSeconds: totalTime,
        isFloorTransition: true,
        transitionType,
      });

      i = finalIdx;
      continue;
    }

    // Pergerakan di lantai yang sama
    let direction: "straight" | "left" | "right" = "straight";
    if (i > 0 && pathNodes[i - 1].floorNumber === fromNode.floorNumber) {
      direction = computeTurnDirection(pathNodes[i - 1], fromNode, toNode);
    }

    const isLastEdge = i === edgesUsed.length - 1;
    const distRounded = Number(edge.distance.toFixed(1));

    if (isLastEdge) {
      const dirText =
        direction === "left"
          ? "Belok kiri menuju"
          : direction === "right"
          ? "Belok kanan menuju"
          : "Berjalan lurus menuju";
      steps.push({
        stepNumber: stepIdx++,
        instruction: `${dirText} ${toNode.label} (${distRounded} m).`,
        direction,
        floorNumber: toNode.floorNumber,
        nodeId: toNode.id,
        distanceMeters: distRounded,
        estimatedSeconds: edge.travelTimeSeconds,
      });
    } else {
      const dirText =
        direction === "left"
          ? "Belok kiri"
          : direction === "right"
          ? "Belok kanan"
          : "Berjalan lurus";
      const suffix =
        edge.edgeType === "ramp"
          ? " melalui jalur landai (ramah kursi roda)"
          : edge.edgeType === "stairs"
          ? " melalui tangga"
          : "";
      steps.push({
        stepNumber: stepIdx++,
        instruction: `${dirText}${suffix} menuju ${toNode.label} (${distRounded} m).`,
        direction,
        floorNumber: toNode.floorNumber,
        nodeId: toNode.id,
        distanceMeters: distRounded,
        estimatedSeconds: edge.travelTimeSeconds,
      });
    }

    i++;
  }

  const endNode = pathNodes[pathNodes.length - 1];
  steps.push({
    stepNumber: stepIdx,
    instruction: `Anda telah tiba di tujuan: ${endNode.label} (Lantai ${endNode.floorNumber}).`,
    direction: "arrive",
    floorNumber: endNode.floorNumber,
    nodeId: endNode.id,
    distanceMeters: 0,
    estimatedSeconds: 0,
  });

  return steps;
}

export function findShortestPathDijkstra(
  nodes: NavigationNode[],
  edges: NavigationEdge[],
  startNodeId: string,
  endNodeId: string,
  accessibilityMode: AccessibilityMode = "normal"
): RouteResult {
  const nodeMap = new Map<string, NavigationNode>();
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  if (!nodeMap.has(startNodeId) || !nodeMap.has(endNodeId)) {
    return {
      found: false,
      message: "Titik awal atau titik tujuan tidak ditemukan pada graf navigasi.",
      accessibilityMode,
      totalDistance: 0,
      totalEstimatedSeconds: 0,
      pathNodeIds: [],
      pathNodes: [],
      edgesUsed: [],
      floorsVisited: [],
      steps: [],
    };
  }

  if (startNodeId === endNodeId) {
    const singleNode = nodeMap.get(startNodeId)!;
    return {
      found: true,
      accessibilityMode,
      totalDistance: 0,
      totalEstimatedSeconds: 0,
      pathNodeIds: [startNodeId],
      pathNodes: [singleNode],
      edgesUsed: [],
      floorsVisited: [singleNode.floorNumber],
      steps: generateNavigationSteps([singleNode], []),
    };
  }

  // Bangun adjacency list berdasarkan filter aksesibilitas
  const adjacency = new Map<string, AdjacencyEntry[]>();
  for (const node of nodes) {
    adjacency.set(node.id, []);
  }

  for (const edge of edges) {
    if (!isEdgeAllowed(edge, accessibilityMode)) continue;
    if (!nodeMap.has(edge.fromNodeId) || !nodeMap.has(edge.toNodeId)) continue;

    adjacency.get(edge.fromNodeId)!.push({ toNodeId: edge.toNodeId, edge });
    if (edge.bidirectional) {
      adjacency.get(edge.toNodeId)!.push({ toNodeId: edge.fromNodeId, edge });
    }
  }

  // Algoritma Dijkstra
  const distances = new Map<string, number>();
  const times = new Map<string, number>();
  const previousNode = new Map<string, string | null>();
  const previousEdge = new Map<string, NavigationEdge | null>();
  const unvisited = new Set<string>();

  for (const node of nodes) {
    distances.set(node.id, Infinity);
    times.set(node.id, Infinity);
    previousNode.set(node.id, null);
    previousEdge.set(node.id, null);
    unvisited.add(node.id);
  }

  distances.set(startNodeId, 0);
  times.set(startNodeId, 0);

  while (unvisited.size > 0) {
    // Pilih node dengan jarak terkecil
    let currentId: string | null = null;
    let smallestDist = Infinity;

    for (const id of unvisited) {
      const d = distances.get(id)!;
      if (d < smallestDist) {
        smallestDist = d;
        currentId = id;
      }
    }

    if (currentId === null || smallestDist === Infinity) {
      break;
    }

    if (currentId === endNodeId) {
      break;
    }

    unvisited.delete(currentId);

    const neighbors = adjacency.get(currentId) || [];
    for (const neighbor of neighbors) {
      if (!unvisited.has(neighbor.toNodeId)) continue;

      const altDistance =
        distances.get(currentId)! + neighbor.edge.distance;
      const altTime =
        times.get(currentId)! + neighbor.edge.travelTimeSeconds;

      const currentBestDist = distances.get(neighbor.toNodeId)!;
      if (
        altDistance < currentBestDist ||
        (altDistance === currentBestDist &&
          altTime < times.get(neighbor.toNodeId)!)
      ) {
        distances.set(neighbor.toNodeId, altDistance);
        times.set(neighbor.toNodeId, altTime);
        previousNode.set(neighbor.toNodeId, currentId);
        previousEdge.set(neighbor.toNodeId, neighbor.edge);
      }
    }
  }

  if (distances.get(endNodeId) === Infinity) {
    return {
      found: false,
      message:
        accessibilityMode === "normal"
          ? "Tidak ditemukan jalur yang menghubungkan lokasi awal ke tujuan."
          : "Tidak ditemukan jalur yang memenuhi kriteria aksesibilitas menuju tujuan ini.",
      accessibilityMode,
      totalDistance: 0,
      totalEstimatedSeconds: 0,
      pathNodeIds: [],
      pathNodes: [],
      edgesUsed: [],
      floorsVisited: [],
      steps: [],
    };
  }

  // Rekonstruksi rute
  const pathNodeIds: string[] = [];
  const edgesUsed: NavigationEdge[] = [];
  let cursor: string | null = endNodeId;

  while (cursor !== null) {
    pathNodeIds.unshift(cursor);
    const edge = previousEdge.get(cursor);
    if (edge) {
      edgesUsed.unshift(edge);
    }
    cursor = previousNode.get(cursor) ?? null;
  }

  const pathNodes = pathNodeIds.map((id) => nodeMap.get(id)!);
  const floorsVisited = Array.from(
    new Set(pathNodes.map((n) => n.floorNumber))
  );

  const totalDistance = Number((distances.get(endNodeId) ?? 0).toFixed(1));
  const totalEstimatedSeconds = times.get(endNodeId) ?? 0;

  return {
    found: true,
    accessibilityMode,
    totalDistance,
    totalEstimatedSeconds,
    pathNodeIds,
    pathNodes,
    edgesUsed,
    floorsVisited,
    steps: generateNavigationSteps(pathNodes, edgesUsed),
  };
}

export type Coordinates3D = {
  x: number;
  y: number;
  z: number;
};

export type Dimensions3D = {
  width: number;
  height: number;
  depth: number;
};

export type Building = {
  id: string;
  name: string;
  code: string;
  description: string;
  position: Coordinates3D;
  dimensions: Dimensions3D;
};

export type Floor = {
  id: string;
  buildingId: string;
  floorNumber: number;
  name: string;
  elevation: number; // Ketinggian fisik (Y) terpisah dari nomor lantai
  width: number;
  depth: number;
};

export type RoomCategory =
  | "poliklinik"
  | "laboratorium"
  | "radiologi"
  | "farmasi"
  | "lobby"
  | "pendaftaran"
  | "kasir"
  | "ruangan";

export type Room = {
  id: string;
  buildingId: string;
  floorId: string;
  floorNumber: number;
  name: string;
  code?: string;
  grupLokasi?: string;
  tpoFarmasi?: string;
  category: RoomCategory;
  description: string;
  position: Coordinates3D;
  size: Dimensions3D;
  color: string;
  nodeId: string;
};

export type FacilityType =
  | "lift"
  | "tangga"
  | "toilet"
  | "pintu_masuk"
  | "informasi"
  | "tunggu";

export type Facility = {
  id: string;
  buildingId: string;
  floorId: string;
  floorNumber: number;
  name: string;
  type: FacilityType;
  position: Coordinates3D;
  size: Dimensions3D;
  isWheelchairAccessible: boolean;
  nodeId: string;
};

export type NodeType =
  | "corridor"
  | "room_entrance"
  | "lobby"
  | "lift"
  | "stairs"
  | "qr_point"
  | "intersection";

export type NavigationNode = {
  id: string;
  buildingId: string;
  floorId: string;
  floorNumber: number;
  label: string;
  type: NodeType;
  x: number;
  y: number;
  z: number;
};

export type EdgeType = "corridor" | "lift" | "stairs" | "ramp";

export type NavigationEdge = {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  distance: number; // dalam meter
  travelTimeSeconds: number;
  edgeType: EdgeType;
  isWheelchairAccessible: boolean;
  hasStairs: boolean;
  bidirectional: boolean;
};

export type QRLocation = {
  id: string;
  qrCode: string;
  locationName: string;
  buildingId: string;
  floorId: string;
  floorNumber: number;
  x: number;
  y: number;
  z: number;
  nodeId: string;
};

export type HospitalMapData = {
  isSimulation: boolean;
  simulationLabel: string;
  lastUpdated: string;
  buildings: Building[];
  floors: Floor[];
  rooms: Room[];
  facilities: Facility[];
  nodes: NavigationNode[];
  edges: NavigationEdge[];
  qrLocations: QRLocation[];
};

export type AccessibilityMode = "normal" | "wheelchair" | "no_stairs";

export type NavigationStep = {
  stepNumber: number;
  instruction: string;
  direction:
    | "start"
    | "straight"
    | "left"
    | "right"
    | "up"
    | "down"
    | "arrive";
  floorNumber: number;
  nodeId: string;
  distanceMeters: number;
  estimatedSeconds: number;
  isFloorTransition?: boolean;
  transitionType?: "lift" | "stairs";
};

export type RouteResult = {
  found: boolean;
  message?: string;
  accessibilityMode: AccessibilityMode;
  totalDistance: number;
  totalEstimatedSeconds: number;
  pathNodeIds: string[];
  pathNodes: NavigationNode[];
  edgesUsed: NavigationEdge[];
  floorsVisited: number[];
  steps: NavigationStep[];
};

export type SearchableLocation = {
  id: string;
  kind: "room" | "facility" | "qr";
  name: string;
  code?: string;
  grupLokasi?: string;
  tpoFarmasi?: string;
  categoryLabel: string;
  buildingId: string;
  buildingName: string;
  floorId: string;
  floorNumber: number;
  floorName: string;
  nodeId: string;
  position: Coordinates3D;
  description?: string;
};

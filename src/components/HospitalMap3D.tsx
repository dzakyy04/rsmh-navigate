"use client";

import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Line, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import {
  Facility,
  Floor,
  HospitalMapData,
  NavigationNode,
  Room,
  RouteResult,
} from "@/types/navigation";
import { Layers, RotateCcw, Tag, Eye, Play, Pause, Compass } from "lucide-react";

type HospitalMap3DProps = {
  mapData: HospitalMapData;
  selectedFloor: number | "all";
  onSelectFloor: (floor: number | "all") => void;
  routeResult: RouteResult | null;
  startNodeId: string | null;
  endNodeId: string | null;
  onSelectNodeAsStart?: (nodeId: string, label: string) => void;
  onSelectNodeAsEnd?: (nodeId: string, label: string) => void;
  heightClass?: string;
};

function AnimatedRouteFlow({
  points,
}: {
  points: [number, number, number][];
}) {
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);

  const curve = useMemo(() => {
    if (points.length < 2) return null;
    const vecs = points.map((p) => new THREE.Vector3(p[0], p[1] + 0.45, p[2]));
    return new THREE.CatmullRomCurve3(vecs, false, "catmullrom", 0.08);
  }, [points]);

  useFrame(({ clock }) => {
    if (!curve) return;
    const baseT = clock.getElapsedTime() * 0.18;
    pulseRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const t = (baseT + idx * 0.25) % 1;
      const pos = curve.getPointAt(t);
      mesh.position.copy(pos);
    });
  });

  if (!curve) return null;

  return (
    <group>
      {[0, 1, 2, 3].map((idx) => (
        <mesh
          key={`pulse-${idx}`}
          ref={(el) => {
            pulseRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.42, 16, 16]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0d7480"
            emissiveIntensity={1.8}
          />
        </mesh>
      ))}
    </group>
  );
}

function PulsingMarker({
  position,
  color,
  label,
}: {
  position: [number, number, number];
  color: string;
  label: string;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const orbRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const s = 1 + Math.sin(t * 3.5) * 0.24;
      ringRef.current.scale.set(s, s, 1);
    }
    if (orbRef.current) {
      orbRef.current.position.y = 1.45 + Math.sin(t * 2.5) * 0.18;
    }
  });

  return (
    <group position={[position[0], position[1] + 0.15, position[2]]}>
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.05, 0]}
      >
        <ringGeometry args={[0.75, 1.15, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={orbRef} position={[0, 1.45, 0]}>
        <sphereGeometry args={[0.52, 20, 20]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.7}
        />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 1.4, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <Html position={[0, 2.55, 0]} center distanceFactor={30}>
        <div
          className="px-2.5 py-1 rounded-[6px] text-[11px] font-semibold text-white shadow-lg whitespace-nowrap pointer-events-none border border-white/40"
          style={{ backgroundColor: color }}
        >
          {label}
        </div>
      </Html>
    </group>
  );
}

function FloorSlab({
  floor,
  isFocused,
  isDimmed,
}: {
  floor: Floor;
  isFocused: boolean;
  isDimmed: boolean;
}) {
  const opacity = isDimmed ? 0.22 : 0.96;
  return (
    <group position={[0, floor.elevation - 0.18, 0]}>
      {/* Pelat Gedung Poli (Sisi Kanan, Pusat X = 28, Z = 4) */}
      <RoundedBox
        position={[28, 0, 4]}
        args={[floor.width, 0.35, floor.depth]}
        radius={0.12}
        smoothness={2}
        receiveShadow
      >
        <meshStandardMaterial
          color={isFocused ? "#f7f9fa" : "#e2e8ec"}
          transparent={isDimmed}
          opacity={opacity}
          roughness={0.85}
        />
      </RoundedBox>

      {/* Hall Pintu Masuk, 4 APM & Admisi Rajal + Koridor Lurus ke Poli + Belok Kiri ke Kantin & Taman (Lantai 1) */}
      {floor.floorNumber === 1 && (
        <group>
          <RoundedBox
            position={[-29, 0, 0]}
            args={[32, 0.35, 50]}
            radius={0.12}
            smoothness={2}
            receiveShadow
          >
            <meshStandardMaterial
              color={isFocused ? "#f7f9fa" : "#e2e8ec"}
              transparent={isDimmed}
              opacity={opacity}
              roughness={0.85}
            />
          </RoundedBox>
          {/* Bangku Ruang Tunggu di Hall Kiri */}
          {!isDimmed &&
            [-6, 0, 6].map((bz, idx) => (
              <group key={`bench-${idx}`} position={[-35, 0.4, bz]}>
                <mesh>
                  <boxGeometry args={[3.2, 0.22, 1.0]} />
                  <meshStandardMaterial color="#0d7480" />
                </mesh>
                <mesh position={[0, 0.3, -0.4]}>
                  <boxGeometry args={[3.2, 0.45, 0.16]} />
                  <meshStandardMaterial color="#1f3038" />
                </mesh>
              </group>
            ))}

          {/* Koridor Lurus dari Hall ke Pintu Masuk Gedung Poli (Z = -12) */}
          <RoundedBox
            position={[-6, 0, -12]}
            args={[18, 0.35, 6]}
            radius={0.08}
            smoothness={2}
          >
            <meshStandardMaterial
              color="#dce6ea"
              transparent={isDimmed}
              opacity={opacity}
            />
          </RoundedBox>
          {/* Cabang Belok Kiri (-Z) menuju Kantin & Taman */}
          <RoundedBox
            position={[2, 0, -21]}
            args={[6, 0.35, 14]}
            radius={0.08}
            smoothness={2}
          >
            <meshStandardMaterial
              color="#dce6ea"
              transparent={isDimmed}
              opacity={opacity}
            />
          </RoundedBox>
          {/* Taman (Di belokan kiri di sebelah Kantin, Z = -29) */}
          <RoundedBox
            position={[22, 0.05, -29]}
            args={[30, 0.3, 12]}
            radius={0.12}
            smoothness={2}
          >
            <meshStandardMaterial
              color="#86efac"
              transparent={isDimmed}
              opacity={isDimmed ? 0.15 : 0.9}
            />
          </RoundedBox>
          {!isDimmed && (
            <>
              {[12, 19, 26, 33].map((tx, idx) => (
                <group
                  key={`tree-${idx}`}
                  position={[tx, 0.2, idx % 2 === 0 ? -27 : -31]}
                >
                  <mesh position={[0, 0.6, 0]}>
                    <cylinderGeometry args={[0.25, 0.3, 1.2, 8]} />
                    <meshStandardMaterial color="#78350f" />
                  </mesh>
                  <mesh position={[0, 1.7, 0]}>
                    <sphereGeometry args={[1.0, 12, 12]} />
                    <meshStandardMaterial color="#15803d" />
                  </mesh>
                </group>
              ))}
              <Html position={[22, 2.8, -29]} center distanceFactor={34}>
                <div className="px-2.5 py-0.5 rounded-[4px] bg-[#15803d] text-white text-[10px] font-semibold whitespace-nowrap pointer-events-none">
                  Taman
                </div>
              </Html>
              <Html position={[-29, 4.2, -23]} center distanceFactor={38}>
                <div className="px-2.5 py-0.5 rounded-[4px] bg-[#1f3038] text-[#f7f9fa] text-[10px] font-semibold whitespace-nowrap pointer-events-none">
                  Hall Pintu Masuk & Admisi Rajal
                </div>
              </Html>
            </>
          )}
        </group>
      )}

      {!isDimmed && (
        <group position={[28, 0.19, 4]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[3.4, 42]} />
            <meshBasicMaterial color="#dce6ea" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 12]}>
            <planeGeometry args={[28, 2.8]} />
            <meshBasicMaterial color="#dce6ea" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -16]}>
            <planeGeometry args={[28, 2.8]} />
            <meshBasicMaterial color="#dce6ea" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-12, 0.005, 0]}>
            <planeGeometry args={[2.6, 40]} />
            <meshBasicMaterial color="#dce6ea" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12, 0.005, 0]}>
            <planeGeometry args={[2.6, 40]} />
            <meshBasicMaterial color="#dce6ea" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-19, 0.005, -16]}>
            <planeGeometry args={[14, 3.6]} />
            <meshBasicMaterial color="#dce6ea" />
          </mesh>
        </group>
      )}
      <Html
        position={[28 - floor.width / 2 + 2.5, 0.4, 4 + floor.depth / 2 - 1.5]}
        distanceFactor={34}
      >
        <div className="px-2 py-0.5 rounded-[4px] bg-[#1f3038] text-[#f7f9fa] text-[10px] font-medium whitespace-nowrap pointer-events-none">
          Gedung Poli • Lantai {floor.floorNumber}
        </div>
      </Html>
    </group>
  );
}

function RoomMesh({
  room,
  isDimmed,
  isSelected,
  isDestination,
  showLabel,
  onClick,
}: {
  room: Room;
  isDimmed: boolean;
  isSelected: boolean;
  isDestination: boolean;
  showLabel: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  const mainColor = isDestination
    ? "#c83e4d"
    : isSelected || hovered
    ? "#0d7480"
    : room.color;
  const opacity = isDimmed ? 0.12 : hovered || isSelected ? 0.96 : 0.88;
  const { width: w, height: h, depth: d } = room.size;
  const doorOffsetX =
    room.category === "poliklinik"
      ? room.position.x < 28
        ? w / 2 + 0.02
        : -w / 2 - 0.02
      : 0;
  const doorOffsetZ = room.category === "poliklinik" ? 0 : d / 2 + 0.02;

  return (
    <group
      position={[room.position.x, room.position.y, room.position.z]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Plinth / Alas Ruangan */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[w + 0.25, 0.16, d + 0.25]} />
        <meshStandardMaterial
          color="#cbd5e1"
          transparent={isDimmed}
          opacity={isDimmed ? 0.12 : 0.95}
        />
      </mesh>

      {/* Badan Dinding Utama */}
      <RoundedBox
        args={[w, h - 0.35, d]}
        radius={0.1}
        smoothness={2}
        position={[0, (h - 0.35) / 2 + 0.16, 0]}
      >
        <meshStandardMaterial
          color={mainColor}
          transparent
          opacity={opacity}
          roughness={0.42}
        />
      </RoundedBox>

      {/* Lis Atap */}
      <mesh position={[0, h - 0.1, 0]}>
        <boxGeometry args={[w + 0.2, 0.18, d + 0.2]} />
        <meshStandardMaterial
          color="#1f3038"
          transparent={isDimmed}
          opacity={isDimmed ? 0.12 : 0.92}
        />
      </mesh>

      {/* Pintu Masuk menghadap koridor */}
      {!isDimmed && (
        <mesh position={[doorOffsetX, 0.95, doorOffsetZ]}>
          <boxGeometry
            args={
              room.category === "poliklinik"
                ? [0.12, 1.6, 0.9]
                : [1.2, 1.7, 0.12]
            }
          />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      )}

      {room.category === "farmasi" && !isDimmed && (
        <group position={[0, h + 0.35, 0]}>
          <mesh>
            <boxGeometry args={[0.9, 0.25, 0.2]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.25, 0.9, 0.2]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
        </group>
      )}

      {showLabel &&
        (!room.code || hovered || isSelected || isDestination) &&
        !isDimmed && (
          <Html position={[0, h + 0.65, 0]} center distanceFactor={28}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClick();
              }}
              className={`px-2 py-0.5 rounded-[6px] text-[10px] font-medium whitespace-nowrap border transition ${
                isDestination
                  ? "bg-[#c83e4d] text-white border-[#c83e4d]"
                  : isSelected
                  ? "bg-[#0d7480] text-white border-[#0d7480]"
                  : "bg-white text-[#1f3038] border-[rgba(31,48,56,0.2)] hover:border-[#0d7480]"
              }`}
            >
              {room.code ? `${room.code} • ${room.name}` : room.name}
            </button>
          </Html>
        )}
    </group>
  );
}

function FacilityMesh({
  facility,
  isDimmed,
  showLabel,
  onClick,
}: {
  facility: Facility;
  isDimmed: boolean;
  showLabel: boolean;
  onClick: () => void;
}) {
  const { width: w, height: h, depth: d } = facility.size;
  const op = isDimmed ? 0.14 : 0.95;

  return (
    <group
      position={[facility.position.x, facility.position.y, facility.position.z]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* TANGGA BERTINGKAT */}
      {facility.type === "tangga" && (
        <group>
          {Array.from({ length: 8 }).map((_, idx) => {
            const stepH = (h / 8) * (idx + 1);
            const stepD = d / 8;
            const zPos = d / 2 - stepD * idx - stepD / 2;
            return (
              <mesh key={`step-${idx}`} position={[0, stepH / 2, zPos]}>
                <boxGeometry args={[w - 0.3, stepH, stepD + 0.05]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? "#d97706" : "#b45309"}
                  transparent={isDimmed}
                  opacity={op}
                />
              </mesh>
            );
          })}
          <mesh
            position={[-w / 2 + 0.1, h / 2 + 0.4, 0]}
            rotation={[Math.atan2(h, d), 0, 0]}
          >
            <boxGeometry args={[0.12, 0.12, Math.hypot(h, d)]} />
            <meshStandardMaterial
              color="#1f3038"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
          <mesh
            position={[w / 2 - 0.1, h / 2 + 0.4, 0]}
            rotation={[Math.atan2(h, d), 0, 0]}
          >
            <boxGeometry args={[0.12, 0.12, Math.hypot(h, d)]} />
            <meshStandardMaterial
              color="#1f3038"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
        </group>
      )}

      {/* LIFT KACA + PINTU GANDA */}
      {facility.type === "lift" && (
        <group>
          <mesh position={[0, h / 2, 0]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial
              color="#0d7480"
              transparent
              opacity={isDimmed ? 0.12 : 0.35}
            />
          </mesh>
          {[
            [-w / 2 + 0.1, -d / 2 + 0.1],
            [w / 2 - 0.1, -d / 2 + 0.1],
            [-w / 2 + 0.1, d / 2 - 0.1],
            [w / 2 - 0.1, d / 2 - 0.1],
          ].map(([px, pz], i) => (
            <mesh key={`pillar-${i}`} position={[px, h / 2, pz]}>
              <boxGeometry args={[0.2, h, 0.2]} />
              <meshStandardMaterial
                color="#1f3038"
                transparent={isDimmed}
                opacity={op}
              />
            </mesh>
          ))}
          <mesh position={[w / 2 + 0.02, h * 0.4, -0.45]}>
            <boxGeometry args={[0.08, h * 0.75, 0.8]} />
            <meshStandardMaterial
              color="#cbd5e1"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
          <mesh position={[w / 2 + 0.02, h * 0.4, 0.45]}>
            <boxGeometry args={[0.08, h * 0.75, 0.8]} />
            <meshStandardMaterial
              color="#cbd5e1"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
          <mesh position={[0, h + 0.12, 0]}>
            <boxGeometry args={[w + 0.2, 0.24, d + 0.2]} />
            <meshStandardMaterial
              color="#1f3038"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
        </group>
      )}

      {/* TOILET */}
      {facility.type === "toilet" && (
        <group>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[w, 0.16, d]} />
            <meshStandardMaterial
              color="#cbd5e1"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
          <mesh position={[-w / 4 - 0.05, h / 2, 0]}>
            <boxGeometry args={[w / 2 - 0.2, h - 0.2, d - 0.2]} />
            <meshStandardMaterial
              color="#5d6b72"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
          <mesh position={[w / 4 + 0.05, h / 2, 0]}>
            <boxGeometry args={[w / 2 - 0.2, h - 0.2, d - 0.2]} />
            <meshStandardMaterial
              color="#475569"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
          <mesh position={[0, h, 0]}>
            <boxGeometry args={[w + 0.15, 0.2, d + 0.15]} />
            <meshStandardMaterial
              color="#1f3038"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
        </group>
      )}

      {/* KIOSK APM */}
      {facility.type === "informasi" && (
        <group>
          <mesh position={[0, h * 0.38, 0]}>
            <boxGeometry args={[w * 0.55, h * 0.76, d * 0.55]} />
            <meshStandardMaterial
              color="#1f3038"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
          <mesh position={[0, h * 0.78, 0.2]} rotation={[-0.35, 0, 0]}>
            <boxGeometry args={[w * 0.75, h * 0.4, 0.16]} />
            <meshStandardMaterial
              color="#0d7480"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
        </group>
      )}

      {/* PINTU MASUK RAJAL */}
      {facility.type === "pintu_masuk" && (
        <group>
          <mesh position={[-w / 2 + 0.3, h / 2, 0]}>
            <boxGeometry args={[0.6, h, d]} />
            <meshStandardMaterial
              color="#0d7480"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
          <mesh position={[w / 2 - 0.3, h / 2, 0]}>
            <boxGeometry args={[0.6, h, d]} />
            <meshStandardMaterial
              color="#0d7480"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
          <mesh position={[0, h - 0.25, 0]}>
            <boxGeometry args={[w, 0.5, d + 0.4]} />
            <meshStandardMaterial
              color="#1f3038"
              transparent={isDimmed}
              opacity={op}
            />
          </mesh>
        </group>
      )}

      {showLabel && !isDimmed && (
        <Html position={[0, h + 0.55, 0]} center distanceFactor={30}>
          <span className="px-1.5 py-0.5 rounded-[4px] bg-[#1f3038] text-[#f7f9fa] text-[9px] font-medium whitespace-nowrap pointer-events-none">
            {facility.type === "lift"
              ? "Lift"
              : facility.type === "tangga"
              ? "Tangga"
              : facility.type === "toilet"
              ? "Toilet"
              : facility.type === "informasi"
              ? "APM"
              : facility.name}
          </span>
        </Html>
      )}
    </group>
  );
}

export default function HospitalMap3D({
  mapData,
  selectedFloor,
  onSelectFloor,
  routeResult,
  startNodeId,
  endNodeId,
  onSelectNodeAsStart,
  onSelectNodeAsEnd,
  heightClass = "h-[460px] md:h-[580px]",
}: HospitalMap3DProps) {
  const [showLabels, setShowLabels] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [topDownView, setTopDownView] = useState(false);
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const [pickedItem, setPickedItem] = useState<{
    name: string;
    floorNumber: number;
    nodeId: string;
    description?: string;
  } | null>(null);

  const nodeMap = useMemo(() => {
    const map = new Map<string, NavigationNode>();
    mapData.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [mapData.nodes]);

  const startNode = startNodeId ? nodeMap.get(startNodeId) ?? null : null;
  const endNode = endNodeId ? nodeMap.get(endNodeId) ?? null : null;

  const routePoints = useMemo<[number, number, number][]>(() => {
    if (!routeResult?.found || routeResult.pathNodes.length < 2) return [];
    return routeResult.pathNodes.map((n) => [n.x, n.y + 0.38, n.z]);
  }, [routeResult]);

  const targetY = useMemo(() => {
    if (selectedFloor === "all") return 8;
    const flr = mapData.floors.find((f) => f.floorNumber === selectedFloor);
    return flr ? flr.elevation : 0;
  }, [selectedFloor, mapData.floors]);

  const cameraPosition: [number, number, number] = topDownView
    ? [6, targetY + 95, 2]
    : selectedFloor === "all"
    ? [48, 52, 68]
    : [6, targetY + 54, 58];

  return (
    <div
      className={`relative w-full ${heightClass} rounded-[12px] overflow-hidden border border-[rgba(31,48,56,0.16)] bg-[#e4ecef]`}
    >
      {/* Kontrol Lantai */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1 bg-white px-2 py-1.5 rounded-[8px] border border-[rgba(31,48,56,0.16)]">
        <span className="flex items-center gap-1 text-[12px] font-medium text-[#5d6b72] px-1">
          <Layers className="w-3.5 h-3.5 text-[#0d7480]" />
          Lantai:
        </span>
        <button
          type="button"
          onClick={() => onSelectFloor("all")}
          className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition ${
            selectedFloor === "all"
              ? "bg-[#1f3038] text-[#f7f9fa]"
              : "bg-[#f7f9fa] text-[#1f3038] hover:bg-[#ecf0f2]"
          }`}
        >
          Semua
        </button>
        {mapData.floors
          .slice()
          .sort((a, b) => a.floorNumber - b.floorNumber)
          .map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onSelectFloor(f.floorNumber)}
              className={`px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition ${
                selectedFloor === f.floorNumber
                  ? "bg-[#1f3038] text-[#f7f9fa]"
                  : "bg-[#f7f9fa] text-[#1f3038] hover:bg-[#ecf0f2]"
              }`}
            >
              L{f.floorNumber}
            </button>
          ))}
      </div>

      {/* Kontrol Tampilan & Mode Presentasi */}
      <div className="absolute top-3 right-3 z-10 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium border transition ${
            autoRotate
              ? "bg-[#0d7480] text-white border-[#0d7480]"
              : "bg-white text-[#1f3038] border-[rgba(31,48,56,0.16)]"
          }`}
          title="Mode Presentasi: Putar peta otomatis"
        >
          {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">Auto-Orbit</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTopDownView((v) => !v);
            setCameraResetKey((k) => k + 1);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium border transition ${
            topDownView
              ? "bg-[#1f3038] text-[#f7f9fa] border-[#1f3038]"
              : "bg-white text-[#1f3038] border-[rgba(31,48,56,0.16)]"
          }`}
          title="Tampak Atas (Denah 2D/3D)"
        >
          <Compass className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Tampak Atas</span>
        </button>
        <button
          type="button"
          onClick={() => setShowLabels((v) => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium border transition ${
            showLabels
              ? "bg-[#1f3038] text-[#f7f9fa] border-[#1f3038]"
              : "bg-white text-[#1f3038] border-[rgba(31,48,56,0.16)]"
          }`}
          title="Tampilkan atau sembunyikan nama ruangan"
        >
          <Tag className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Label</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTopDownView(false);
            setAutoRotate(false);
            setCameraResetKey((k) => k + 1);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-medium bg-white text-[#1f3038] border border-[rgba(31,48,56,0.16)] hover:bg-[#f7f9fa] transition"
          title="Reset sudut pandang kamera"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Legenda */}
      <div className="absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-3 bg-white px-3 py-1.5 rounded-[8px] border border-[rgba(31,48,56,0.16)] text-[12px] text-[#1f3038]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#15803d] inline-block" />
          Lokasi Anda
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#c83e4d] inline-block" />
          Tujuan
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-1 rounded bg-[#0d7480] inline-block" />
          Jalur Rute
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-[#d97706] inline-block" />
          Tangga
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-[#0d7480] inline-block" />
          Lift
        </span>
      </div>

      {/* Popup Pilihan Ruangan */}
      {pickedItem && (
        <div className="absolute bottom-14 right-3 left-3 sm:left-auto sm:w-80 z-20 bg-white rounded-[12px] border border-[rgba(31,48,56,0.2)] p-4 shadow-lg">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[12px] font-medium text-[#0d7480]">
                Lantai {pickedItem.floorNumber}
              </p>
              <h4 className="text-[15px] font-semibold text-[#1f3038]">
                {pickedItem.name}
              </h4>
              {pickedItem.description && (
                <p className="text-[13px] text-[#5d6b72] mt-1">
                  {pickedItem.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPickedItem(null)}
              className="text-xs text-[#5d6b72] hover:text-[#1f3038] px-1.5 py-0.5"
            >
              ✕
            </button>
          </div>
          <div className="mt-3 flex gap-2">
            {onSelectNodeAsStart && (
              <button
                type="button"
                onClick={() => {
                  onSelectNodeAsStart(
                    pickedItem.nodeId,
                    `${pickedItem.name} (Lantai ${pickedItem.floorNumber})`
                  );
                  setPickedItem(null);
                }}
                className="btn-secondary flex-1 !min-h-[38px] !text-[12px]"
              >
                Lokasi Awal
              </button>
            )}
            {onSelectNodeAsEnd && (
              <button
                type="button"
                onClick={() => {
                  onSelectNodeAsEnd(
                    pickedItem.nodeId,
                    `${pickedItem.name} (Lantai ${pickedItem.floorNumber})`
                  );
                  setPickedItem(null);
                }}
                className="btn-primary flex-1 !min-h-[38px] !text-[12px]"
              >
                Jadikan Tujuan
              </button>
            )}
          </div>
        </div>
      )}

      {/* Petunjuk Interaksi */}
      <div className="hidden md:flex items-center gap-1.5 absolute bottom-3 right-3 z-10 bg-white px-2.5 py-1 rounded-[6px] text-[12px] text-[#5d6b72] border border-[rgba(31,48,56,0.14)]">
        <Eye className="w-3.5 h-3.5" />
        Seret untuk putar • Scroll untuk zoom • Klik kanan untuk geser
      </div>

      <Canvas
        key={`${selectedFloor}-${cameraResetKey}`}
        shadows
        camera={{ position: cameraPosition, fov: 45 }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[24, 42, 24]} intensity={0.95} castShadow />
        <directionalLight position={[-20, 25, -15]} intensity={0.35} />

        {/* Plaza Dasar Lingkungan Rumah Sakit */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6, -0.42, 0]}>
          <planeGeometry args={[180, 140]} />
          <meshStandardMaterial color="#dce4e8" roughness={0.95} />
        </mesh>

        <OrbitControls
          target={[6, targetY, 0]}
          enableDamping
          dampingFactor={0.08}
          autoRotate={autoRotate}
          autoRotateSpeed={0.85}
          minDistance={12}
          maxDistance={150}
          maxPolarAngle={Math.PI / 2 - 0.05}
        />

        {mapData.floors.map((floor) => {
          const isFocused =
            selectedFloor === "all" || selectedFloor === floor.floorNumber;
          const isDimmed =
            selectedFloor !== "all" && selectedFloor !== floor.floorNumber;
          return (
            <FloorSlab
              key={floor.id}
              floor={floor}
              isFocused={isFocused}
              isDimmed={isDimmed}
            />
          );
        })}

        {mapData.rooms.map((room) => {
          const isDimmed =
            selectedFloor !== "all" && selectedFloor !== room.floorNumber;
          return (
            <RoomMesh
              key={room.id}
              room={room}
              isDimmed={isDimmed}
              isSelected={pickedItem?.nodeId === room.nodeId}
              isDestination={endNodeId === room.nodeId}
              showLabel={showLabels}
              onClick={() =>
                setPickedItem({
                  name: room.name,
                  floorNumber: room.floorNumber,
                  nodeId: room.nodeId,
                  description: room.description,
                })
              }
            />
          );
        })}

        {mapData.facilities.map((fac) => {
          const isDimmed =
            selectedFloor !== "all" && selectedFloor !== fac.floorNumber;
          return (
            <FacilityMesh
              key={fac.id}
              facility={fac}
              isDimmed={isDimmed}
              showLabel={showLabels}
              onClick={() =>
                setPickedItem({
                  name: fac.name,
                  floorNumber: fac.floorNumber,
                  nodeId: fac.nodeId,
                })
              }
            />
          );
        })}

        {routePoints.length >= 2 && (
          <>
            <Line
              points={routePoints}
              color="#0d7480"
              lineWidth={6}
              dashed={false}
            />
            <AnimatedRouteFlow points={routePoints} />
            {routeResult?.pathNodes.map((node) => (
              <mesh
                key={`path-dot-${node.id}`}
                position={[node.x, node.y + 0.38, node.z]}
              >
                <sphereGeometry args={[0.24, 12, 12]} />
                <meshStandardMaterial color="#0d7480" />
              </mesh>
            ))}
          </>
        )}

        {startNode && (
          <PulsingMarker
            position={[startNode.x, startNode.y, startNode.z]}
            color="#15803d"
            label="Lokasi Anda"
          />
        )}

        {endNode && (
          <PulsingMarker
            position={[endNode.x, endNode.y, endNode.z]}
            color="#c83e4d"
            label="Tujuan"
          />
        )}
      </Canvas>
    </div>
  );
}

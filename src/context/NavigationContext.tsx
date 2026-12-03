"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  AccessibilityMode,
  HospitalMapData,
  RouteResult,
} from "@/types/navigation";

type NavigationContextValue = {
  mapData: HospitalMapData | null;
  isLoadingMap: boolean;
  refreshMapData: () => Promise<void>;

  startNodeId: string | null;
  startLabel: string | null;
  startSource: "qr" | "manual" | null;
  setStartLocation: (
    nodeId: string,
    label: string,
    source: "qr" | "manual"
  ) => void;

  endNodeId: string | null;
  endLabel: string | null;
  setEndLocation: (nodeId: string, label: string) => void;

  accessibilityMode: AccessibilityMode;
  setAccessibilityMode: (mode: AccessibilityMode) => void;

  selectedFloor: number | "all";
  setSelectedFloor: (floor: number | "all") => void;

  routeResult: RouteResult | null;
  isCalculatingRoute: boolean;
  calculateRoute: (
    overrideStart?: string,
    overrideEnd?: string,
    overrideMode?: AccessibilityMode
  ) => Promise<RouteResult | null>;
  clearRoute: () => void;
};

const NavigationContext = createContext<NavigationContextValue | undefined>(
  undefined
);

export function NavigationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mapData, setMapData] = useState<HospitalMapData | null>(null);
  const [isLoadingMap, setIsLoadingMap] = useState(true);

  const [startNodeId, setStartNodeId] = useState<string | null>(
    "n-l1-pintu-masuk"
  );
  const [startLabel, setStartLabel] = useState<string | null>(
    "Pintu Masuk Rajal (Lantai 1)"
  );
  const [startSource, setStartSource] = useState<"qr" | "manual" | null>(
    "manual"
  );

  const [endNodeId, setEndNodeId] = useState<string | null>(null);
  const [endLabel, setEndLabel] = useState<string | null>(null);

  const [accessibilityMode, setAccessibilityModeState] =
    useState<AccessibilityMode>("normal");
  const [selectedFloor, setSelectedFloor] = useState<number | "all">(1);

  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);

  const refreshMapData = useCallback(async () => {
    setIsLoadingMap(true);
    try {
      const res = await fetch("/api/map", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as HospitalMapData;
        setMapData(data);
      }
    } catch (err) {
      console.error("Gagal mengambil data peta:", err);
    } finally {
      setIsLoadingMap(false);
    }
  }, []);

  useEffect(() => {
    refreshMapData();
  }, [refreshMapData]);

  const calculateRoute = useCallback(
    async (
      overrideStart?: string,
      overrideEnd?: string,
      overrideMode?: AccessibilityMode
    ): Promise<RouteResult | null> => {
      const sId = overrideStart ?? startNodeId;
      const eId = overrideEnd ?? endNodeId;
      const mode = overrideMode ?? accessibilityMode;

      if (!sId || !eId) {
        setRouteResult(null);
        return null;
      }

      setIsCalculatingRoute(true);
      try {
        const res = await fetch("/api/route", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            startNodeId: sId,
            endNodeId: eId,
            accessibilityMode: mode,
          }),
        });
        if (res.ok) {
          const result = (await res.json()) as RouteResult;
          setRouteResult(result);
          if (result.found && result.floorsVisited.length > 1) {
            setSelectedFloor("all");
          } else if (result.found && result.floorsVisited.length === 1) {
            setSelectedFloor(result.floorsVisited[0]);
          }
          return result;
        }
      } catch (err) {
        console.error("Gagal menghitung rute:", err);
      } finally {
        setIsCalculatingRoute(false);
      }
      return null;
    },
    [startNodeId, endNodeId, accessibilityMode]
  );

  const setStartLocation = useCallback(
    (nodeId: string, label: string, source: "qr" | "manual") => {
      setStartNodeId(nodeId);
      setStartLabel(label);
      setStartSource(source);
      if (endNodeId) {
        calculateRoute(nodeId, endNodeId, accessibilityMode);
      }
    },
    [endNodeId, accessibilityMode, calculateRoute]
  );

  const setEndLocation = useCallback(
    (nodeId: string, label: string) => {
      setEndNodeId(nodeId);
      setEndLabel(label);
      if (startNodeId) {
        calculateRoute(startNodeId, nodeId, accessibilityMode);
      }
    },
    [startNodeId, accessibilityMode, calculateRoute]
  );

  const setAccessibilityMode = useCallback(
    (mode: AccessibilityMode) => {
      setAccessibilityModeState(mode);
      if (startNodeId && endNodeId) {
        calculateRoute(startNodeId, endNodeId, mode);
      }
    },
    [startNodeId, endNodeId, calculateRoute]
  );

  const clearRoute = useCallback(() => {
    setEndNodeId(null);
    setEndLabel(null);
    setRouteResult(null);
  }, []);

  return (
    <NavigationContext.Provider
      value={{
        mapData,
        isLoadingMap,
        refreshMapData,
        startNodeId,
        startLabel,
        startSource,
        setStartLocation,
        endNodeId,
        endLabel,
        setEndLocation,
        accessibilityMode,
        setAccessibilityMode,
        selectedFloor,
        setSelectedFloor,
        routeResult,
        isCalculatingRoute,
        calculateRoute,
        clearRoute,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error("useNavigation harus digunakan di dalam NavigationProvider");
  }
  return ctx;
}

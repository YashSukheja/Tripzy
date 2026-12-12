import { distanceKm } from "../geo";
import { fetchJson } from "../http";
import type { Coordinates, Leg, ToolResult } from "../types";

/** Roads are longer than a straight line, and hill and town traffic is slow. */
const ROAD_FACTOR = 1.4;
const AVERAGE_KMH = 35;

export function estimateLeg(from: Coordinates, to: Coordinates): Leg {
  const km = distanceKm(from, to) * ROAD_FACTOR;
  return { km, minutes: (km / AVERAGE_KMH) * 60, estimated: true };
}

type OsrmRoute = { routes?: { legs: { distance: number; duration: number }[] }[] };

/** Driving distance and time between consecutive stops. Falls back to a labelled estimate. */
export async function getRoute(stops: Coordinates[]): Promise<ToolResult<Leg[]>> {
  if (stops.length < 2) return { ok: true, source: "OSRM", data: [] };

  const path = stops.map((stop) => `${stop.lon},${stop.lat}`).join(";");
  try {
    const { routes } = await fetchJson<OsrmRoute>(
      `https://router.project-osrm.org/route/v1/driving/${path}?overview=false`,
    );
    const legs = routes?.[0]?.legs;
    if (!legs) throw new Error("no route");
    return {
      ok: true,
      source: "OSRM",
      data: legs.map((leg) => ({ km: leg.distance / 1000, minutes: leg.duration / 60, estimated: false })),
    };
  } catch {
    return {
      ok: true,
      source: "Estimate",
      note: "The route service is unavailable, so travel times are estimated from distance.",
      data: stops.slice(1).map((stop, i) => estimateLeg(stops[i], stop)),
    };
  }
}

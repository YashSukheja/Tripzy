import { distanceKm } from "../geo";
import { fetchJson, reasonFrom } from "../http";
import type { Coordinates, Place, PlaceKind, ToolResult } from "../types";

const SEARCH: Record<PlaceKind, { radiusKm: number; tags: string[] }> = {
  stay: { radiusKm: 8, tags: ["tourism:hotel", "tourism:hostel", "tourism:guest_house"] },
  food: { radiusKm: 8, tags: ["amenity:restaurant", "amenity:cafe"] },
  sight: {
    radiusKm: 25,
    tags: [
      "tourism:attraction",
      "tourism:viewpoint",
      "tourism:museum",
      "historic:fort",
      "natural:beach",
      "natural:peak",
      "waterway:waterfall",
    ],
  },
};

/** In India "hotel" is also used for eateries, and the map data carries some of those over. */
const EATERY_NAME = /\b(restaurant|refreshments?|caf[eé]|dhaba|bhojnalay|canteen|snacks|bar)\b/i;

/** Labels rather than names, so nobody could look them up or book them. */
const GENERIC_NAME = /^(home ?stay|hotel|hostel|guest ?house|resort|lodge|restaurant|caf[eé]|viewpoint|temple|beach)s?$/i;

export type PhotonPlace = {
  properties: {
    osm_type: string;
    osm_id: number;
    osm_value: string;
    name?: string;
    locality?: string;
    district?: string;
    city?: string;
  };
  geometry: { coordinates: [number, number] };
};

const OSM_TYPE: Record<string, string> = { N: "node", W: "way", R: "relation" };

/** Keeps named, distinct places of the right kind, nearest first. */
export function toPlaces(kind: PlaceKind, near: Coordinates, found: PhotonPlace[]): Place[] {
  const seen = new Set<string>();
  const places: Place[] = [];

  for (const { properties, geometry } of found) {
    const name = properties.name?.trim();
    if (!name || GENERIC_NAME.test(name) || (kind === "stay" && EATERY_NAME.test(name))) continue;

    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const [lon, lat] = geometry.coordinates;
    places.push({
      id: `${properties.osm_type}${properties.osm_id}`,
      kind,
      type: properties.osm_value.replace(/_/g, " "),
      name,
      area: properties.locality ?? properties.district ?? properties.city ?? "",
      mapUrl: `https://www.openstreetmap.org/${OSM_TYPE[properties.osm_type] ?? "node"}/${properties.osm_id}`,
      lat,
      lon,
    });
  }
  return places.sort((a, b) => distanceKm(near, a) - distanceKm(near, b));
}

/** Finds real hotels, places to eat or sights around a point. */
export async function findPlaces(
  kind: PlaceKind,
  near: Coordinates,
  limit = 20,
): Promise<ToolResult<Place[]>> {
  const { radiusKm, tags } = SEARCH[kind];
  const params = new URLSearchParams({
    lat: String(near.lat),
    lon: String(near.lon),
    radius: String(radiusKm),
    limit: "50",
    lang: "en",
  });
  for (const tag of tags) params.append("osm_tag", tag);

  try {
    const { features } = await fetchJson<{ features: PhotonPlace[] }>(
      `https://photon.komoot.io/reverse?${params}`,
    );
    const places = toPlaces(kind, near, features).slice(0, limit);
    if (places.length === 0) {
      return { ok: false, reason: `The map has no ${kind} listed within ${radiusKm} km.` };
    }
    return { ok: true, source: "OpenStreetMap", data: places };
  } catch (error) {
    return { ok: false, reason: `Could not search the map for ${kind}: ${reasonFrom(error)}.` };
  }
}

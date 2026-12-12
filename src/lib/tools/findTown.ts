import { fetchJson, reasonFrom } from "../http";
import type { ToolResult, Town } from "../types";

type PhotonTown = {
  properties: { name?: string; state?: string; country?: string; countrycode?: string; type?: string };
  geometry: { coordinates: [number, number] };
};

/** Finds a town, region or village. Indian matches come first; places abroad still work. */
export async function findTown(name: string): Promise<ToolResult<Town>> {
  const query = name.trim();
  if (!query) return { ok: false, reason: "No place name was given." };

  const params = new URLSearchParams({ q: query, limit: "10", lat: "21", lon: "78", zoom: "4", lang: "en" });
  for (const layer of ["city", "district", "county", "state", "locality"]) params.append("layer", layer);

  try {
    const { features } = await fetchJson<{ features: PhotonTown[] }>(
      `https://photon.komoot.io/api/?${params}`,
    );
    const match = features.find((f) => f.properties.countrycode === "IN") ?? features[0];
    if (!match) return { ok: false, reason: `No place called "${query}" was found. Check the spelling.` };

    const [lon, lat] = match.geometry.coordinates;
    const { name: found, state, country, type } = match.properties;
    return {
      ok: true,
      source: "OpenStreetMap",
      data: {
        name: found ?? query,
        region: state ?? "",
        country: country ?? "",
        isWholeState: type === "state",
        lat,
        lon,
      },
      note: type === "state" ? `${found} is a whole state. Choose a town in it before searching for hotels.` : undefined,
    };
  } catch (error) {
    return { ok: false, reason: `Could not look up "${query}": ${reasonFrom(error)}.` };
  }
}

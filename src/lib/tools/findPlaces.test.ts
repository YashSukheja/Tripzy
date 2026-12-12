import { expect, it } from "vitest";
import { toPlaces, type PhotonPlace } from "./findPlaces";

const found = (osm_id: number, name: string | undefined, lat: number): PhotonPlace => ({
  properties: { osm_type: "N", osm_id, osm_value: "hotel", name, city: "Lonavala" },
  geometry: { coordinates: [73.4, lat] },
});

it("keeps named hotels, removes eateries, labels and repeats, and sorts by distance", () => {
  const places = toPlaces("stay", { lat: 18.75, lon: 73.4 }, [
    found(1, "Far Hotel", 18.8),
    found(2, "Udipi Refreshment", 18.75),
    found(3, undefined, 18.75),
    found(6, "Homestay", 18.75),
    found(4, "Near Hotel", 18.751),
    found(5, "near hotel", 18.76),
  ]);
  expect(places.map((p) => p.name)).toEqual(["Near Hotel", "Far Hotel"]);
  expect(places[0]).toMatchObject({ id: "N4", mapUrl: "https://www.openstreetmap.org/node/4" });
});

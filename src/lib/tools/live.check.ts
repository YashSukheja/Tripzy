import { expect, it } from "vitest";
import { findPlaces } from "./findPlaces";
import { findTown } from "./findTown";
import { getRoute } from "./getRoute";
import { getWeather } from "./getWeather";

// Calls the real services. Run with: npm run check:live
const TOWNS = ["Lonavala", "Alibaug", "Calangute", "Manali", "Hampi", "Munnar", "Bir", "Mahabaleshwar"];

it("recognises Goa as a whole state", { timeout: 30_000 }, async () => {
  expect(await findTown("Goa")).toMatchObject({ ok: true, data: { isWholeState: true, country: "India" } });
});

it.each(TOWNS)("finds real data for %s", { timeout: 90_000 }, async (name) => {
  const town = await findTown(name);
  if (!town.ok) throw new Error(town.reason);

  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const stays = await findPlaces("stay", town.data);
  const food = await findPlaces("food", town.data);
  const sights = await findPlaces("sight", town.data);
  const weather = await getWeather(town.data, [tomorrow]);
  const route = await getRoute([town.data, ...(sights.ok ? sights.data.slice(0, 2) : [])]);

  const names = (r: typeof stays) => (r.ok ? `${r.data.length} (${r.data.slice(0, 4).map((p) => p.name).join(", ")})` : r.reason);
  console.log(
    [
      `${town.data.name}, ${town.data.region}, ${town.data.country}`,
      `  stays:  ${names(stays)}`,
      `  food:   ${names(food)}`,
      `  sights: ${names(sights)}`,
      `  weather: ${weather.ok ? JSON.stringify(weather.data[0]) : weather.reason}`,
      `  route: ${route.ok ? `${route.source} ${route.data.map((l) => `${l.km.toFixed(1)} km/${Math.round(l.minutes)} min`).join(", ")}` : route.reason}`,
    ].join("\n"),
  );
  expect(town.data.country).toBe("India");
  expect(stays.ok && stays.data.length).toBeGreaterThanOrEqual(5);
});

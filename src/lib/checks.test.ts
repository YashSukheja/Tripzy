import { describe, expect, it } from "vitest";
import { checkBudget, checkPlaces, checkRain, checkTravelTime, totalCost } from "./checks";
import type { Place, TripPlan } from "./types";

const place = (id: string, kind: Place["kind"], lat: number, lon: number): Place => ({
  id, kind, lat, lon, type: kind, name: id, area: "", mapUrl: "",
});
const hotel = place("hotel", "stay", 18.75, 73.4);
const fort = place("fort", "sight", 18.71, 73.48);
const museum = place("museum", "sight", 18.76, 73.41);
const known = [hotel, fort, museum];

const plan = (changes: Partial<TripPlan> = {}): TripPlan => ({
  people: 6,
  stayId: "hotel",
  costs: [
    { label: "Rooms", amount: 2000, basis: "whole_group", quantity: 3 },
    { label: "Meals", amount: 250, basis: "per_person", quantity: 4 },
  ],
  days: [
    {
      date: "2026-12-19",
      activities: [
        { placeId: "fort", title: "Fort walk", start: "09:00", minutes: 120, outdoor: true },
        { placeId: "museum", title: "Museum", start: "13:00", minutes: 60, outdoor: false },
      ],
    },
  ],
  ...changes,
});

describe("checkBudget", () => {
  it("adds group and per-person costs", () => {
    expect(totalCost(plan())).toBe(12_000);
  });
  it("passes when the cost equals the budget", () => {
    expect(checkBudget(plan(), 2000)).toEqual([]);
  });
  it("says how far over the budget the plan is", () => {
    expect(checkBudget(plan(), 1500)[0]).toMatchObject({ kind: "budget", message: expect.stringContaining("₹500 over") });
  });
  it.each([0, -1, 2.5, NaN])("rejects %s people", (people) => {
    expect(checkBudget(plan({ people }), 5000)[0].kind).toBe("invalid");
  });
  it.each([-1, NaN])("rejects a price of %s", (amount) => {
    const costs = [{ label: "Bus", amount, basis: "per_person" as const, quantity: 1 }];
    expect(checkBudget(plan({ costs }), 5000)[0].kind).toBe("invalid");
  });
  it("does not accept a plan without costs as being in budget", () => {
    expect(checkBudget(plan({ costs: [] }), 5000)[0].kind).toBe("invalid");
  });
});

describe("checkRain", () => {
  const day = { date: "2026-12-19", minC: 15, maxC: 27, rainMm: 0 };
  it("flags only outdoor activities on a wet day", () => {
    const issues = checkRain(plan(), [{ ...day, rainChance: 80 }]);
    expect(issues).toHaveLength(1);
    expect(issues[0].message).toContain("Fort walk");
  });
  it("passes on a dry day or when there is no forecast", () => {
    expect(checkRain(plan(), [{ ...day, rainChance: 10 }])).toEqual([]);
    expect(checkRain(plan(), [])).toEqual([]);
  });
});

describe("checkPlaces", () => {
  it("accepts places that came from the map", () => {
    expect(checkPlaces(plan(), known)).toEqual([]);
  });
  it("catches an invented hotel and a restaurant used as a hotel", () => {
    expect(checkPlaces(plan({ stayId: "grand-fake" }), known)).toHaveLength(1);
    expect(checkPlaces(plan({ stayId: "museum" }), known)).toHaveLength(1);
  });
  it("catches an invented stop", () => {
    expect(checkPlaces(plan(), [hotel, museum])[0].message).toContain("Fort walk");
  });
});

describe("checkTravelTime", () => {
  const withSecondStart = (start: string) => {
    const base = plan();
    base.days[0].activities[1].start = start;
    return base;
  };
  it("passes when there is time to get there", () => {
    expect(checkTravelTime(plan(), known)).toEqual([]);
  });
  it("flags a stop the group can't reach in time", () => {
    const leg = () => ({ km: 20, minutes: 45, estimated: false });
    const issues = checkTravelTime(withSecondStart("11:30"), known, leg);
    expect(issues[0].message).toContain("before 11:45");
  });
  it("flags invalid times and very late finishes", () => {
    expect(checkTravelTime(withSecondStart("25:00"), known)[0].kind).toBe("invalid");
    expect(checkTravelTime(withSecondStart("22:30"), known)[0].message).toContain("after 11 pm");
  });
});

import { estimateLeg } from "./tools/getRoute";
import type { Cost, DayWeather, Issue, Leg, Place, TripPlan } from "./types";

const RAIN_CHANCE_LIMIT = 60;
const RAIN_MM_LIMIT = 10;
const LATEST_FINISH = 23 * 60;

const rupees = (amount: number) => `₹${Math.round(amount).toLocaleString("en-IN")}`;

function toMinutes(time: string): number | null {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function toClock(minutes: number): string {
  const whole = Math.ceil(minutes);
  return `${String(Math.floor(whole / 60) % 24).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}

export function costForGroup(cost: Cost, people: number): number {
  return cost.amount * cost.quantity * (cost.basis === "per_person" ? people : 1);
}

export function totalCost(plan: TripPlan): number {
  return plan.costs.reduce((sum, cost) => sum + costForGroup(cost, plan.people), 0);
}

export function checkBudget(plan: TripPlan, budgetPerPerson: number): Issue[] {
  if (!Number.isInteger(plan.people) || plan.people < 1) {
    return [{ kind: "invalid", message: "The number of people must be a whole number above zero." }];
  }
  const badCost = plan.costs.find((c) => !(c.amount >= 0) || !(c.quantity >= 0));
  if (badCost) return [{ kind: "invalid", message: `"${badCost.label}" has an invalid price.` }];
  if (plan.costs.length === 0) return [{ kind: "invalid", message: "The plan has no costs to check." }];

  const each = totalCost(plan) / plan.people;
  if (each <= budgetPerPerson) return [];
  return [
    {
      kind: "budget",
      message: `It costs ${rupees(each)} each, which is ${rupees(each - budgetPerPerson)} over the ${rupees(budgetPerPerson)} budget.`,
    },
  ];
}

export function checkRain(plan: TripPlan, weather: DayWeather[]): Issue[] {
  return plan.days.flatMap((day, dayIndex) => {
    const forecast = weather.find((w) => w.date === day.date);
    if (!forecast) return [];
    const wet = forecast.rainChance >= RAIN_CHANCE_LIMIT || forecast.rainMm >= RAIN_MM_LIMIT;
    if (!wet) return [];
    return day.activities
      .filter((activity) => activity.outdoor)
      .map((activity) => ({
        kind: "rain" as const,
        dayIndex,
        message: `${activity.title} is outdoors, but day ${dayIndex + 1} has a ${forecast.rainChance}% chance of rain.`,
      }));
  });
}

/** Catches places the model made up: every id must come from a tool result. */
export function checkPlaces(plan: TripPlan, known: Place[]): Issue[] {
  const ids = new Set(known.map((place) => place.id));
  const issues: Issue[] = plan.days.flatMap((day, dayIndex) =>
    day.activities
      .filter((activity) => !ids.has(activity.placeId))
      .map((activity) => ({
        kind: "unknown_place" as const,
        dayIndex,
        message: `"${activity.title}" doesn't match any place found on the map.`,
      })),
  );
  const stay = known.find((place) => place.id === plan.stayId);
  if (plan.stayId && stay?.kind !== "stay") {
    issues.push({ kind: "unknown_place", message: "The chosen stay doesn't match any hotel found on the map." });
  }
  return issues;
}

export type LegLookup = (from: Place, to: Place) => Leg;

/** Makes sure the group can finish one stop and reach the next before it starts. */
export function checkTravelTime(
  plan: TripPlan,
  known: Place[],
  legBetween: LegLookup = estimateLeg,
): Issue[] {
  const byId = new Map(known.map((place) => [place.id, place]));

  return plan.days.flatMap((day, dayIndex) => {
    const issues: Issue[] = [];
    day.activities.forEach((activity, i) => {
      const start = toMinutes(activity.start);
      if (start === null || !(activity.minutes > 0)) {
        issues.push({ kind: "invalid", dayIndex, message: `${activity.title} has an invalid time.` });
        return;
      }
      const end = start + activity.minutes;
      if (end > LATEST_FINISH) {
        issues.push({ kind: "travel_time", dayIndex, message: `${activity.title} would finish after 11 pm.` });
      }

      const next = day.activities[i + 1];
      const nextStart = next ? toMinutes(next.start) : null;
      const from = byId.get(activity.placeId);
      const to = next && byId.get(next.placeId);
      if (nextStart === null || !from || !to) return;

      const arrival = end + legBetween(from, to).minutes;
      if (arrival > nextStart) {
        issues.push({
          kind: "travel_time",
          dayIndex,
          message: `${next.title} starts at ${next.start}, but the group can't get there before ${toClock(arrival)}.`,
        });
      }
    });
    return issues;
  });
}

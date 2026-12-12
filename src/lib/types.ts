export type Coordinates = { lat: number; lon: number };

/** Every tool returns this, so a failure is always explicit and explainable. */
export type ToolResult<T> =
  | { ok: true; data: T; source: string; note?: string }
  | { ok: false; reason: string };

export type Town = Coordinates & {
  name: string;
  region: string;
  country: string;
  /** True for a whole state such as Goa, where the agent must pick a town to stay in. */
  isWholeState: boolean;
};

export type PlaceKind = "stay" | "food" | "sight";

export type Place = Coordinates & {
  /** OpenStreetMap id. Plans refer to places by this id, so a made-up place is detectable. */
  id: string;
  kind: PlaceKind;
  type: string;
  name: string;
  area: string;
  mapUrl: string;
};

export type DayWeather = {
  date: string;
  minC: number;
  maxC: number;
  rainChance: number;
  rainMm: number;
};

export type Leg = { km: number; minutes: number; estimated: boolean };

export type SearchHit = { title: string; url: string; snippet: string };

export type Activity = {
  placeId: string;
  title: string;
  /** 24-hour "HH:MM" */
  start: string;
  minutes: number;
  outdoor: boolean;
};

export type TripDay = { date: string; activities: Activity[] };

export type Cost = {
  label: string;
  amount: number;
  basis: "per_person" | "whole_group";
  /** Nights, rooms or meals: how many times the amount is paid. */
  quantity: number;
  /** Where the price came from. Missing means it is the agent's estimate. */
  sourceUrl?: string;
};

export type TripPlan = { people: number; stayId?: string; days: TripDay[]; costs: Cost[] };

export type Issue = {
  kind: "budget" | "rain" | "travel_time" | "unknown_place" | "invalid";
  message: string;
  dayIndex?: number;
};

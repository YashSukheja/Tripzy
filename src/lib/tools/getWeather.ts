import { fetchJson, reasonFrom } from "../http";
import type { Coordinates, DayWeather, ToolResult } from "../types";

type Forecast = {
  daily: {
    time: string[];
    temperature_2m_min: (number | null)[];
    temperature_2m_max: (number | null)[];
    precipitation_probability_max: (number | null)[];
    precipitation_sum: (number | null)[];
  };
};

/** Daily forecast for the given dates (YYYY-MM-DD). Forecasts only reach about 16 days ahead. */
export async function getWeather(at: Coordinates, dates: string[]): Promise<ToolResult<DayWeather[]>> {
  const params = new URLSearchParams({
    latitude: String(at.lat),
    longitude: String(at.lon),
    daily: "temperature_2m_min,temperature_2m_max,precipitation_probability_max,precipitation_sum",
    timezone: "auto",
    forecast_days: "16",
  });

  try {
    const { daily } = await fetchJson<Forecast>(`https://api.open-meteo.com/v1/forecast?${params}`);
    const days: DayWeather[] = [];
    daily.time.forEach((date, i) => {
      const minC = daily.temperature_2m_min[i];
      const maxC = daily.temperature_2m_max[i];
      const rainChance = daily.precipitation_probability_max[i];
      if (!dates.includes(date) || minC == null || maxC == null || rainChance == null) return;
      days.push({ date, minC, maxC, rainChance, rainMm: daily.precipitation_sum[i] ?? 0 });
    });

    if (days.length === 0) {
      return { ok: false, reason: "These dates are outside the 16-day forecast, so rain can't be checked yet." };
    }
    const missing = dates.length - days.length;
    return {
      ok: true,
      source: "Open-Meteo",
      data: days,
      note: missing > 0 ? `${missing} of the dates have no forecast yet.` : undefined,
    };
  } catch (error) {
    return { ok: false, reason: `Could not get the forecast: ${reasonFrom(error)}.` };
  }
}

const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";

const WEATHER_CODES = {
  0: { label: "Clear sky", icon: "☀️" },
  1: { label: "Mainly clear", icon: "🌤️" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Fog", icon: "🌫️" },
  48: { label: "Depositing rime fog", icon: "🌫️" },
  51: { label: "Light drizzle", icon: "🌦️" },
  53: { label: "Moderate drizzle", icon: "🌦️" },
  55: { label: "Dense drizzle", icon: "🌧️" },
  56: { label: "Light freezing drizzle", icon: "🌧️" },
  57: { label: "Dense freezing drizzle", icon: "🌧️" },
  61: { label: "Slight rain", icon: "🌦️" },
  63: { label: "Moderate rain", icon: "🌧️" },
  65: { label: "Heavy rain", icon: "🌧️" },
  66: { label: "Light freezing rain", icon: "🌧️" },
  67: { label: "Heavy freezing rain", icon: "🌧️" },
  71: { label: "Slight snow", icon: "🌨️" },
  73: { label: "Moderate snow", icon: "🌨️" },
  75: { label: "Heavy snow", icon: "❄️" },
  77: { label: "Snow grains", icon: "🌨️" },
  80: { label: "Slight rain showers", icon: "🌦️" },
  81: { label: "Moderate rain showers", icon: "🌧️" },
  82: { label: "Violent rain showers", icon: "⛈️" },
  85: { label: "Slight snow showers", icon: "🌨️" },
  86: { label: "Heavy snow showers", icon: "❄️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
  96: { label: "Thunderstorm with slight hail", icon: "⛈️" },
  99: { label: "Thunderstorm with heavy hail", icon: "⛈️" },
};

export function describeWeatherCode(code) {
  return WEATHER_CODES[code] ?? { label: "Unknown conditions", icon: "🌡️" };
}

export function getWeatherCoordinates(country) {
  const valid = (pair) =>
    Array.isArray(pair) &&
    pair.length === 2 &&
    pair.every((n) => typeof n === "number" && Number.isFinite(n));

  const capitalLatLng = country?.capitalInfo?.latlng;
  if (valid(capitalLatLng)) {
    return { lat: capitalLatLng[0], lon: capitalLatLng[1], isCapital: true };
  }
  if (valid(country?.latlng)) {
    return { lat: country.latlng[0], lon: country.latlng[1], isCapital: false };
  }
  return null;
}

export async function fetchCurrentWeather(lat, lon, { signal } = {}) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "weather_code",
      "wind_speed_10m",
      "is_day",
    ].join(","),
    timezone: "auto",
  });

  let res;
  try {
    res = await fetch(`${OPEN_METEO_URL}?${params}`, { signal });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Could not reach the weather service. Check your connection.");
  }

  if (!res.ok) {
    let reason = "";
    try {
      const body = await res.json();
      reason = body?.reason ? `: ${body.reason}` : "";
    } catch {
    }
    throw new Error(`Weather service error (${res.status})${reason}`);
  }

  const data = await res.json();
  const c = data?.current;
  if (!c || typeof c.temperature_2m !== "number") {
    throw new Error("Weather data is unavailable for this location.");
  }

  const units = data.current_units ?? {};
  return {
    temperatureC: c.temperature_2m,
    feelsLikeC: c.apparent_temperature ?? null,
    humidity: c.relative_humidity_2m ?? null,
    windSpeed: c.wind_speed_10m ?? null,
    windUnit: units.wind_speed_10m ?? "km/h",
    weatherCode: c.weather_code,
    isDay: c.is_day === 1,
    time: c.time ?? null,
    timezone: data.timezone ?? null,
    ...describeWeatherCode(c.weather_code),
  };
}

export const cToF = (c) => (c * 9) / 5 + 32;

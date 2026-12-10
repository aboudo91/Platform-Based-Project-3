import React, { useCallback, useEffect, useState } from "react";
import { cToF, fetchCurrentWeather, getWeatherCoordinates } from "../services/weather.js";

export default function WeatherCard({ country }) {
  const coords = getWeatherCoordinates(country);
  const capital = country?.capital?.[0];
  const placeName = coords?.isCapital && capital ? capital : country?.name?.common;

  const [status, setStatus] = useState("loading");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [useFahrenheit, setUseFahrenheit] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    if (!coords) return;
    const controller = new AbortController();
    setStatus("loading");
    setError("");

    fetchCurrentWeather(coords.lat, coords.lon, { signal: controller.signal })
      .then((data) => {
        setWeather(data);
        setStatus("success");
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Something went wrong loading the weather.");
        setStatus("error");
      });

    return () => controller.abort();
  }, [coords?.lat, coords?.lon, reloadKey]);

  if (!coords) {
    return (
      <section className="weather-card weather-card--muted" aria-live="polite">
        <h2>Current Weather</h2>
        <p>Weather isn't available because this country has no location data.</p>
      </section>
    );
  }

  const fmt = (c) =>
    c == null ? "—" : `${Math.round(useFahrenheit ? cToF(c) : c)}°${useFahrenheit ? "F" : "C"}`;

  return (
    <section className="weather-card" aria-live="polite" aria-busy={status === "loading"}>
      <div className="weather-card__header">
        <h2>Current Weather{placeName ? ` in ${placeName}` : ""}</h2>
        {status === "success" && (
          <button
            type="button"
            className="weather-card__unit-toggle"
            onClick={() => setUseFahrenheit((f) => !f)}
            aria-label={`Show temperature in ${useFahrenheit ? "Celsius" : "Fahrenheit"}`}
          >
            °{useFahrenheit ? "C" : "F"}
          </button>
        )}
      </div>

      {!coords.isCapital && (
        <p className="weather-card__note">
          Capital coordinates unavailable — showing weather near the country's center.
        </p>
      )}

      {status === "loading" && <p className="weather-card__loading">Loading weather…</p>}

      {status === "error" && (
        <div className="weather-card__error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {status === "success" && weather && (
        <div className="weather-card__body">
          <div className="weather-card__main">
            <span className="weather-card__icon" aria-hidden="true">
              {weather.icon}
            </span>
            <div>
              <p className="weather-card__temp">{fmt(weather.temperatureC)}</p>
              <p className="weather-card__label">{weather.label}</p>
            </div>
          </div>
          <dl className="weather-card__stats">
            <div>
              <dt>Feels like</dt>
              <dd>{fmt(weather.feelsLikeC)}</dd>
            </div>
            <div>
              <dt>Humidity</dt>
              <dd>{weather.humidity == null ? "—" : `${weather.humidity}%`}</dd>
            </div>
            <div>
              <dt>Wind</dt>
              <dd>
                {weather.windSpeed == null
                  ? "—"
                  : `${Math.round(weather.windSpeed)} ${weather.windUnit}`}
              </dd>
            </div>
          </dl>
          {weather.time && (
            <p className="weather-card__updated">
              Local time of reading: {weather.time.replace("T", " ")}
              {weather.timezone ? ` (${weather.timezone})` : ""}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

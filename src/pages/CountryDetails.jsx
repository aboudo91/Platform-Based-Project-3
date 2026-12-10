import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import WeatherCard from "../components/WeatherCard.jsx";
import { getCountries } from "../services/countries.js";
import {
    addCountry,
    removeCountry,
    isCountrySaved
} from "../services/savedCountries.js";
import "./CountryDetails.css";

const NOT_AVAILABLE = "Not available";

function formatList(values) {
    return values?.length ? values.join(", ") : NOT_AVAILABLE;
}

function formatNumber(value, unit = "") {
    return typeof value === "number" && Number.isFinite(value)
        ? value.toLocaleString() + unit
        : NOT_AVAILABLE;
}

function formatCurrencies(currencies) {
    return formatList(
        Object.entries(currencies || {}).map(([code, currency]) => {
            const name = currency?.name || code;
            const symbol = currency?.symbol ? ` ${currency.symbol}` : "";
            return `${name} (${code}${symbol ? "," + symbol : ""})`;
        })
    );
}

const sameCode = (country, code) =>
    country?.cca3?.toUpperCase() === String(code).toUpperCase();

export default function CountryDetails() {
    const { code } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const passed = sameCode(location.state?.country, code)
        ? location.state.country
        : null;

    const [country, setCountry] = useState(passed);
    const [loading, setLoading] = useState(!passed);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    const [saved, setSaved] = useState(() =>
        isCountrySaved(code.toUpperCase())
    );

    useEffect(() => {
        setSaved(isCountrySaved(code.toUpperCase()));
    }, [code]);

    function handleSaveCountry() {
        if (isCountrySaved(country.cca3)) {
            removeCountry(country.cca3);
            setSaved(false);
        } else {
            addCountry(country);
            setSaved(true);
        }
    }

    useEffect(() => {
        if (passed) {
            setCountry(passed);
            setLoading(false);
            setError("");
            return;
        }

        let active = true;

        setCountry(null);
        setLoading(true);
        setError("");

        getCountries()
            .then((countries) => {
                if (!active) return;

                const match = countries.find((c) => sameCode(c, code));

                if (match) {
                    setCountry(match);
                } else {
                    setError(`No country found with the code "${code}".`);
                }
            })
            .catch(() => {
                if (active) {
                    setError(
                        "Could not load country information. Please try again."
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [code, attempt]);

    function goBack() {
        if (location.key !== "default") {
            navigate(-1);
        } else {
            navigate("/");
        }
    }

    if (loading) {
        return (
            <main className="explorer">
                <p role="status">Loading country...</p>
            </main>
        );
    }

    if (error || !country) {
        return (
            <main className="explorer">
                <p className="error-message" role="alert">
                    {error || "Country not found."}
                </p>

                <div className="details-actions">
                    <button
                        className="reset-button"
                        onClick={() => setAttempt(attempt + 1)}
                    >
                        Try again
                    </button>

                    <Link to="/">Back to Explorer</Link>
                </div>
            </main>
        );
    }

    const name = country.name?.common || code;
    const officialName = country.name?.official;
    const flag = country.flags?.svg || country.flags?.png;

    return (
        <main className="explorer country-details">
            <button className="back-button" onClick={goBack}>
                ← Back
            </button>

            <button
                className="save-country-button"
                onClick={handleSaveCountry}
            >
                {saved ? "★ Saved — Remove" : "☆ Save Country"}
            </button>

            <section className="details-header">
                {flag && (
                    <img
                        className="details-flag"
                        src={flag}
                        alt={country.flags?.alt || `Flag of ${name}`}
                    />
                )}

                <div>
                    <h1>{name}</h1>

                    {officialName && officialName !== name && (
                        <p className="details-official">
                            {officialName}
                        </p>
                    )}
                </div>
            </section>

            <div className="details-grid">
                <section className="details-card">
                    <h2>Country Information</h2>

                    <dl className="details-list">
                        <div>
                            <dt>Capital</dt>
                            <dd>{formatList(country.capital)}</dd>
                        </div>

                        <div>
                            <dt>Population</dt>
                            <dd>{formatNumber(country.population)}</dd>
                        </div>

                        <div>
                            <dt>Continent</dt>
                            <dd>{formatList(country.continents)}</dd>
                        </div>

                        <div>
                            <dt>Area</dt>
                            <dd>{formatNumber(country.area, " km²")}</dd>
                        </div>

                        <div>
                            <dt>Languages</dt>
                            <dd>
                                {formatList(
                                    Object.values(country.languages || {})
                                )}
                            </dd>
                        </div>

                        <div>
                            <dt>Currency</dt>
                            <dd>{formatCurrencies(country.currencies)}</dd>
                        </div>
                    </dl>
                </section>

                <WeatherCard country={country} />
            </div>
        </main>
    );
}
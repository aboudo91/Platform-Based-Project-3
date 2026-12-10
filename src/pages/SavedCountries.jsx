import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
    getSavedCountries,
    removeCountry
} from "../services/savedCountries.js";
import "./SavedCountries.css";

function SavedCountries() {
    const [countries, setCountries] = useState(getSavedCountries);

    function handleRemove(code) {
        removeCountry(code);
        setCountries(getSavedCountries());
    }

    return (
        <div className="saved-page">
            <div className="saved-header">
                <span className="saved-label">
                    YOUR TRAVEL COLLECTION
                </span>

                <h1>Saved Countries</h1>
                <p>Your next adventure starts here.</p>

                <div className="saved-counter">
                    {countries.length} saved{" "}
                    {countries.length === 1 ? "country" : "countries"}
                </div>
            </div>

            {countries.length === 0 && (
                <div className="saved-empty">
                    <span>🌍</span>
                    <h2>No saved countries yet</h2>
                    <p>Start exploring the world to build your collection.</p>

                    <Link className="explore-button" to="/">
                        Explore Countries
                    </Link>
                </div>
            )}

            <div className="saved-grid">
                {countries.map(country => (
                    <div className="saved-card" key={country.code}>
                        <div className="flag-container">
                            {country.flag && (
                                <img
                                    className="country-flag-image"
                                    src={country.flag}
                                    alt={`Flag of ${country.name}`}
                                />
                            )}
                        </div>

                        <div className="country-info">
                            <h2>{country.name}</h2>
                            <p>Capital: {country.capital}</p>
                            <p>
                                Continent: {country.continent || "Not available"}
                            </p>
                            <p>
                                Population:{" "}
                                {country.population?.toLocaleString() || "Not available"}
                            </p>
                        </div>

                        <div className="card-footer">
                            <Link
                                className="view-country-button"
                                to={`/country/${country.code}`}
                            >
                                View Country
                            </Link>

                            <button
                                className="remove-button"
                                onClick={() => handleRemove(country.code)}
                            >
                                Remove Country
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <p className="saved-footer">
                Explore the world. One country at a time.
            </p>
        </div>
    );
}

export default SavedCountries;
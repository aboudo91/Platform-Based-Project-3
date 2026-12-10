import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCountries } from "../services/countries.js";

const continents = [
  "Africa",
  "Antarctica",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America"
];

export default function CountryExplorer() {
  const [countries, setCountries] = useState([]);
  const [search, setSearch] = useState("");
  const [continent, setContinent] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getCountries()
      .then((data) => setCountries(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredCountries = countries.filter((country) => {
    const matchesSearch = country.name.common
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesContinent =
      continent === "All" ||
      country.continents?.includes(continent);

    return matchesSearch && matchesContinent;
  });

  return (
    <main className="explorer">
      <section className="explorer-heading">
        <h1>Explore the World</h1>
        <p>Discover countries and learn more about them.</p>
      </section>

      <div className="explorer-filters">
        <input
          type="search"
          placeholder="Search for a country..."
          aria-label="Search for a country"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Filter by continent"
          value={continent}
          onChange={(e) => setContinent(e.target.value)}
        >
          <option value="All">All Continents</option>

          {continents.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button
          className="reset-button"
          onClick={() => {
            setSearch("");
            setContinent("All");
          }}
        >
          Reset Filters
        </button>
      </div>

      {loading && <p>Loading countries...</p>}

      {error && (
        <p className="error-message" role="alert">
          {error} Please refresh and try again.
        </p>
      )}

      {!loading && !error && (
        <>
          <p className="results-count">
            Showing {filteredCountries.length} of {countries.length} countries
          </p>

          {filteredCountries.length === 0 && (
            <p>No countries match your search.</p>
          )}

          <div className="country-grid">
            {filteredCountries.map((country) => (
              <Link
                key={country.cca3}
                to={`/country/${country.cca3}`}
                state={{ country }}
                className="country-card"
              >
                <img
                  src={country.flags.svg || country.flags.png}
                  alt={`Flag of ${country.name.common}`}
                  loading="lazy"
                />

                <div className="country-card-content">
                  <h2>{country.name.common}</h2>
                  <p>{country.continents?.join(", ")}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

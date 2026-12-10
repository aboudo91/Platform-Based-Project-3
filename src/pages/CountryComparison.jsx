import React, { useEffect, useState } from "react";
import { getCountries } from "../services/countries.js";

function formatNumber(value, unit = "") {
  return typeof value === "number" && Number.isFinite(value)
    ? value.toLocaleString() + unit
    : "Not available";
}

function formatList(values) {
  return values?.length ? values.join(", ") : "Not available";
}

function formatCurrencies(currencies) {
  return formatList(Object.entries(currencies || {}).map(([code, currency]) =>
    currency.name ? currency.name + " (" + code + ")" : code
  ));
}

export default function CountryComparison() {
  const [countries, setCountries] = useState([]);
  const [firstCode, setFirstCode] = useState("");
  const [secondCode, setSecondCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    getCountries()
      .then(data => {
        if (!active) return;
        setCountries(data);
        if (!data.length) setError("No countries were returned. Please try again.");
      })
      .catch(() => {
        if (active) setError("Could not load countries. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [attempt]);

  const first = countries.find(country => country.cca3 === firstCode);
  const second = countries.find(country => country.cca3 === secondCode);
  const rows = [
    ["Capital", country => formatList(country.capital)],
    ["Population", country => formatNumber(country.population)],
    ["Area", country => formatNumber(country.area, " km²")],
    ["Currency", country => formatCurrencies(country.currencies)],
    ["Continent", country => formatList(country.continents)],
    ["Languages", country => formatList(Object.values(country.languages || {}))]
  ];

  function countrySelect(label, value, change, otherCode) {
    return (
      <label style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, minWidth: 0 }}>
        <strong>{label}</strong>
        <select value={value} onChange={event => change(event.target.value)} style={{ width: "100%", minWidth: 0 }}>
          <option value="">Select a country</option>
          {countries.map(country => (
            <option key={country.cca3} value={country.cca3} disabled={country.cca3 === otherCode}>
              {country.name.common}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <main className="explorer">
      <div className="explorer-heading">
        <h1>Compare Countries</h1>
        <p>Choose two countries to compare their information side by side.</p>
      </div>
      {loading ? <p role="status">Loading countries...</p> : error ? (
        <div>
          <p className="error-message" role="alert">{error}</p>
          <button className="reset-button" onClick={() => setAttempt(attempt + 1)}>Try again</button>
        </div>
      ) : (
        <>
          <div className="explorer-filters" style={{ alignItems: "flex-end" }}>
            {countrySelect("First country", firstCode, setFirstCode, secondCode)}
            {countrySelect("Second country", secondCode, setSecondCode, firstCode)}
            <button className="reset-button" onClick={() => { setFirstCode(""); setSecondCode(""); }}>Reset</button>
          </div>
          {first && second ? (
            <div style={{ background: "white", borderRadius: 12, padding: 12, boxShadow: "0 3px 10px rgba(0,0,0,0.08)" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed", overflowWrap: "anywhere" }}>
                <thead>
                  <tr>
                    <th scope="col" style={{ width: "26%", textAlign: "left", padding: 10 }}>Information</th>
                    {[first, second].map(country => (
                      <th scope="col" key={country.cca3} style={{ padding: 10, verticalAlign: "bottom" }}>
                        {country.flags?.png && <img src={country.flags.png} alt={"Flag of " + country.name.common} style={{ width: "100%", maxWidth: 180, height: 90, objectFit: "contain" }} />}
                        <div>{country.name.common}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([label, format], index) => (
                    <tr key={label} style={{ background: index % 2 === 0 ? "#f4f6f9" : "white", borderTop: "1px solid #e2e8f0" }}>
                      <th scope="row" style={{ textAlign: "left", padding: 12 }}>{label}</th>
                      <td style={{ textAlign: "center", padding: 12 }}>{format(first)}</td>
                      <td style={{ textAlign: "center", padding: 12 }}>{format(second)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="results-count">Select two different countries to start comparing.</p>}
        </>
      )}
    </main>
  );
}

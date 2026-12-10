export function getSavedCountries() {
    const saved = localStorage.getItem("savedCountries");
    return saved ? JSON.parse(saved) : [];
}

export function addCountry(country) {
    const countries = getSavedCountries();

    const savedCountry = {
        code: country.cca3,
        name: country.name.common,
        capital: country.capital?.join(", ") || "Not available",
        flag: country.flags?.svg || country.flags?.png,
        population: country.population,
        continent: country.continents?.join(", ")
    };

    if (!countries.some(c => c.code === savedCountry.code)) {
        countries.push(savedCountry);

        localStorage.setItem(
            "savedCountries",
            JSON.stringify(countries)
        );
    }
}

export function removeCountry(code) {
    const countries = getSavedCountries();
    const updated = countries.filter(c => c.code !== code);

    localStorage.setItem(
        "savedCountries",
        JSON.stringify(updated)
    );
}

export function isCountrySaved(code) {
    return getSavedCountries().some(c => c.code === code);
}
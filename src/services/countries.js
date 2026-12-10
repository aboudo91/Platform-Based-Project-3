const API_URL = "https://pw-d20261017a29.plainwork-apps.workers.dev/v3.1";

export async function getCountries() {
  const fields = [
    "name",
    "flags",
    "cca3",
    "continents",
    "capital",
    "population",
    "area",
    "currencies",
    "languages",
    "capitalInfo"
  ].join(",");

  const response = await fetch(
    `${API_URL}/all?fields=${fields}`
  );

  if (!response.ok) {
    throw new Error("Failed to load countries.");
  }

  const countries = await response.json();

  if (!Array.isArray(countries)) {
    throw new Error("Invalid country data.");
  }

  return countries.sort((a, b) =>
    a.name.common.localeCompare(b.name.common)
  );
}

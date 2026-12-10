# Country comparison - Noah Pletcher

## Contribution
The Compare page lets users choose two different countries from the REST Countries API and see their flags, capitals, populations, areas in square kilometers, currencies, continents, and languages in a side-by-side table. It uses the existing getCountries service and connects to the /compare route in App.jsx. The page also supports resetting selections, retrying failed requests, and displaying a fallback for missing data.

## Demo steps
1. Open the Compare tab.
2. Choose Canada and Japan (or any two different countries).
3. Compare the information in the two columns.
4. Change either choice to see the table update automatically, then click Reset.

## Challenges and AI assistance
I used ChatGPT as a coding assistant to implement the comparison component, reuse the shared country data service, handle missing fields and API failures, and integrate the page with the existing React Router navigation. A challenge was formatting fields that can contain multiple values, such as currencies and languages, without displaying undefined information. The formatting functions, shared API behavior with mocked responses, and route integration were checked locally. A full React build and live API/UI test still need to be performed on a machine with npm and network access. This note can be included in the team's final summary and demo discussion.

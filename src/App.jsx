import React from "react";
import {
  Routes,
  Route,
  NavLink,
  Link,
  useParams
} from "react-router-dom";
import CountryExplorer from "./pages/CountryExplorer.jsx";
import CountryComparison from "./pages/CountryComparison.jsx";

function ComingSoon({ title }) {
  return (
    <main className="explorer">
      <h1>{title}</h1>
      <p>This page is currently under development.</p>
      <Link to="/">Back to Explorer</Link>
    </main>
  );
}

function CountryDetailsPlaceholder() {
  const { code } = useParams();

  return (
    <ComingSoon title={`Country Details: ${code}`} />
  );
}

export default function App() {
  return (
    <>
      <header className="navbar">
        <Link to="/" className="brand">
          Country Explorer
        </Link>

        <nav>
          <NavLink to="/" end>Explore</NavLink>
          <NavLink to="/compare">Compare</NavLink>
          <NavLink to="/saved">Saved Countries</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<CountryExplorer />} />

        <Route
          path="/country/:code"
          element={<CountryDetailsPlaceholder />}
        />

        <Route
          path="/compare"
                  element={<CountryComparison />}
        />

        <Route
          path="/saved"
          element={<ComingSoon title="Saved Countries" />}
        />

        <Route
          path="*"
          element={<ComingSoon title="Page Not Found" />}
        />
      </Routes>
    </>
  );
}


import { useState } from "react";
import { findRoute } from "../utils/routeFinder";

export default function RouteTest() {
  const [from, setFrom] = useState("Rajiv Chowk");
  const [to, setTo] = useState("New Delhi");
  const [result, setResult] = useState(null);

  function handleSearch() {
    setResult(findRoute(from, to));
  }

  return (
    <div style={{ padding: 24 }}>
      <h2>Metro Route Tester</h2>

      <input
        value={from}
        onChange={(e) => setFrom(e.target.value)}
        placeholder="Starting station"
      />

      <input
        value={to}
        onChange={(e) => setTo(e.target.value)}
        placeholder="Destination station"
      />

      <button onClick={handleSearch}>
        Find Route
      </button>

      {result && (
        <div style={{ marginTop: 20 }}>
          <h3>{result.message}</h3>

          {result.found && (
            <>
              <p>Stations: {result.stationCount}</p>
              <p>Transfers: {result.transfers}</p>

              {result.path.map((item, index) => (
                <p key={index}>
                  {index + 1}. {item.station} — {item.lineName}
                  {item.connectionType === "walkway" &&
                    " (Walkway transfer)"}
                </p>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}

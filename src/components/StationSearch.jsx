
import { useState } from "react";

function StationSearch({ stations, placeholder, onSelect }) {
  const [search, setSearch] = useState("");

  const filteredStations = stations.filter((station) =>
    station.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative w-full">
      <input
        type="text"
        placeholder={placeholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-4 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
      />

      {search && (
        <div className="absolute z-10 w-full mt-2 bg-white border rounded-xl shadow-lg max-h-60 overflow-y-auto">
          {filteredStations.length > 0 ? (
            filteredStations.map((station) => (
              <button
                key={station.id}
                type="button"
                onClick={() => {
                  onSelect(station);
                  setSearch(station.name);
                }}
                className="block w-full text-left p-3 hover:bg-blue-50"
              >
                <span className="font-medium">{station.name}</span>
                <span className="block text-sm text-gray-500">
                  {station.lines.join(", ")}
                </span>
              </button>
            ))
          ) : (
            <p className="p-3 text-gray-500">No stations found.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default StationSearch;



import { metroLines } from "./metroLines";

const stationMap = new Map();

metroLines.forEach((line) => {
  line.stations.forEach((stationName) => {
    if (!stationMap.has(stationName)) {
      stationMap.set(stationName, {
        id: stationMap.size + 1,
        name: stationName,
        lines: [line.name],
        interchange: false,
      });
    } else {
      const station = stationMap.get(stationName);

      if (!station.lines.includes(line.name)) {
        station.lines.push(line.name);
      }

      station.interchange = true;
    }
  });
});

export const stations = Array.from(stationMap.values());

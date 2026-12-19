const estimatedFareBands = [
  { maxStations: 2, fare: 11 },
  { maxStations: 5, fare: 21 },
  { maxStations: 12, fare: 32 },
  { maxStations: 21, fare: 43 },
  { maxStations: 32, fare: 54 },
];

export function estimateFare(stationCount) {
  if (stationCount <= 1) return 0;

  return estimatedFareBands.find((band) => stationCount <= band.maxStations)?.fare ?? 64;
}

import { findRoute } from "../utils/routeFinder";
import { estimateFare } from "../utils/fareCalculator";
import { metroLines } from "./metroLines";

const stationAliases = {
  "Connaught Place": "Rajiv Chowk",
  "Delhi Airport": "Airport (T-3)",
  Airport: "Airport (T-3)",
  "Huda City Centre": "Millennium City Centre Gurugram",
  INA: "Dilli Haat - INA",
  "Rohini Sector 18": "Rohini Sector 18, 19",
};

const requestedRoutes = [
  ["Burari", "Rajiv Chowk"],
  ["Burari", "New Delhi"],
  ["Burari", "Kashmere Gate"],
  ["Burari", "Huda City Centre"],
  ["Burari", "Noida City Centre"],
  ["Burari", "Delhi Airport"],
  ["Burari", "Anand Vihar"],
  ["Burari", "Connaught Place"],
  ["Rajiv Chowk", "Noida City Centre"],
  ["Rajiv Chowk", "Huda City Centre"],
  ["Rajiv Chowk", "Dwarka Sector 21"],
  ["Rajiv Chowk", "Kashmere Gate"],
  ["Rajiv Chowk", "Anand Vihar"],
  ["New Delhi", "Airport"],
  ["New Delhi", "Noida City Centre"],
  ["New Delhi", "Huda City Centre"],
  ["Kashmere Gate", "Noida City Centre"],
  ["Kashmere Gate", "Huda City Centre"],
  ["Kashmere Gate", "Airport"],
  ["Kashmere Gate", "Dwarka Sector 21"],
  ["Noida City Centre", "Huda City Centre"],
  ["Noida Sector 62", "Rajiv Chowk"],
  ["Noida Sector 18", "New Delhi"],
  ["Huda City Centre", "Airport"],
  ["Escorts Mujesar", "Rajiv Chowk"],
  ["Vaishali", "Rajiv Chowk"],
  ["Vaishali", "New Delhi"],
  ["Noida Electronic City", "Rajiv Chowk"],
  ["Chandni Chowk", "Rajiv Chowk"],
  ["Lajpat Nagar", "Rajiv Chowk"],
  ["Hauz Khas", "Rajiv Chowk"],
  ["Saket", "Rajiv Chowk"],
  ["INA", "Rajiv Chowk"],
  ["Vishwavidyalaya", "Rajiv Chowk"],
  ["Azadpur", "Rajiv Chowk"],
  ["Rohini Sector 18", "Rajiv Chowk"],
  ["Janakpuri West", "Rajiv Chowk"],
  ["Dwarka Sector 21", "Airport"],
  ["Yamuna Bank", "Rajiv Chowk"],
  ["Akshardham", "Rajiv Chowk"],
];

export function slugifyStation(name) {
  return name
    .toLocaleLowerCase("en")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getCanonicalStation(name) {
  return stationAliases[name] || name;
}

function createRoutePage([from, to]) {
  const canonicalFrom = getCanonicalStation(from);
  const canonicalTo = getCanonicalStation(to);
  const journey = findRoute(canonicalFrom, canonicalTo);

  if (!journey.found) {
    throw new Error(`No metro route found for ${from} to ${to}: ${journey.message}`);
  }

  const slug = `${slugifyStation(from)}-to-${slugifyStation(to)}-metro-route`;
  const lines = [...new Set(journey.path.map((stop) => stop.lineId))]
    .map((lineId) => metroLines.find((line) => line.id === lineId))
    .filter(Boolean);
  const interchanges = journey.path
    .filter((stop, index) => index > 0 && stop.lineId !== journey.path[index - 1].lineId)
    .map((stop) => stop.station);

  return {
    from,
    to,
    canonicalFrom,
    canonicalTo,
    slug,
    path: `/${slug}`,
    journey,
    fare: estimateFare(journey.stationCount),
    lines,
    interchanges: [...new Set(interchanges)],
  };
}

export const routePages = requestedRoutes.map(createRoutePage);

const routeByPath = new Map(routePages.map((route) => [route.path, route]));

if (routeByPath.size !== routePages.length) {
  throw new Error("Route page slugs must be unique.");
}

export function getRelatedRoutes(route, limit = 4) {
  return routePages
    .filter((candidate) => candidate.path !== route.path)
    .map((candidate) => ({
      candidate,
      sharedEndpoints: Number(candidate.canonicalFrom === route.canonicalFrom)
        + Number(candidate.canonicalTo === route.canonicalTo)
        + Number(candidate.canonicalFrom === route.canonicalTo)
        + Number(candidate.canonicalTo === route.canonicalFrom),
    }))
    .sort((a, b) => b.sharedEndpoints - a.sharedEndpoints)
    .filter((item) => item.sharedEndpoints > 0)
    .slice(0, limit)
    .map((item) => item.candidate);
}

export function getRouteByPath(pathname) {
  return routeByPath.get(pathname.replace(/\/$/, "") || "/");
}

export function getReverseRoute(route) {
  return routeByPath.get(
    `/${slugifyStation(route.to)}-to-${slugifyStation(route.from)}-metro-route`
  );
}


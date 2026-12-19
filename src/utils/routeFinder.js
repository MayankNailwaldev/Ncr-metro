
import { metroLines } from "../data/metroLines";
import { interchanges } from "../data/interchanges";

// Create a unique ID for each station on each line.
const getNodeId = (lineId, station) =>
  `${lineId}::${station}`;

// Build the metro network graph.
function buildMetroGraph() {
  const graph = new Map();

  const lineMap = new Map(
    metroLines.map((line) => [line.id, line])
  );

  // Create a node for every station.
  metroLines.forEach((line) => {
    line.stations.forEach((station) => {
      const nodeId = getNodeId(line.id, station);

      if (!graph.has(nodeId)) {
        graph.set(nodeId, []);
      }
    });
  });

  // Connect consecutive stations.
  metroLines.forEach((line) => {
    for (let i = 0; i < line.stations.length - 1; i++) {
      const current = getNodeId(
        line.id,
        line.stations[i]
      );

      const next = getNodeId(
        line.id,
        line.stations[i + 1]
      );

      graph.get(current).push({
        node: next,
        type: "train",
      });

      graph.get(next).push({
        node: current,
        type: "train",
      });
    }
  });

  // Connect interchange stations.
  interchanges.forEach((connection) => {
    const from = getNodeId(
      connection.from.line,
      connection.from.station
    );

    const to = getNodeId(
      connection.to.line,
      connection.to.station
    );

    if (!graph.has(from) || !graph.has(to)) {
      return;
    }

    graph.get(from).push({
      node: to,
      type: connection.type,
      name: connection.name || "",
    });

    graph.get(to).push({
      node: from,
      type: connection.type,
      name: connection.name || "",
    });
  });

  return { graph, lineMap };
}

// Find the shortest route using BFS.
export function findRoute(startStation, endStation) {
  if (!startStation || !endStation) {
    return {
      found: false,
      message: "Please select both stations.",
    };
  }

  const { graph, lineMap } = buildMetroGraph();

  // Find starting station nodes.
  const startNodes = [];

  metroLines.forEach((line) => {
    if (line.stations.includes(startStation)) {
      startNodes.push(
        getNodeId(line.id, startStation)
      );
    }
  });

  // Find destination station nodes.
  const endNodes = new Set();

  metroLines.forEach((line) => {
    if (line.stations.includes(endStation)) {
      endNodes.add(
        getNodeId(line.id, endStation)
      );
    }
  });

  if (startNodes.length === 0) {
    return {
      found: false,
      message: `Starting station "${startStation}" was not found.`,
    };
  }

  if (endNodes.size === 0) {
    return {
      found: false,
      message: `Destination "${endStation}" was not found.`,
    };
  }

  if (startStation === endStation) {
    return {
      found: true,
      message: "You are already at your destination.",
      path: [],
      transfers: 0,
      stationCount: 1,
      estimatedMinutes: 0,
    };
  }

  // BFS initialization.
  const queue = [...startNodes];
  const visited = new Set(startNodes);
  const parent = new Map();

  let destinationNode = null;
  let head = 0;

  // Explore the metro network.
  while (head < queue.length) {
    const current = queue[head++];

    if (endNodes.has(current)) {
      destinationNode = current;
      break;
    }

    const neighbours = graph.get(current) || [];

    for (const edge of neighbours) {
      if (visited.has(edge.node)) {
        continue;
      }

      visited.add(edge.node);

      parent.set(edge.node, {
        previous: current,
        type: edge.type,
        name: edge.name || "",
      });

      queue.push(edge.node);
    }
  }

  if (!destinationNode) {
    return {
      found: false,
      message: "No route found between these stations.",
    };
  }

  // Reconstruct the route.
  const routeNodes = [];
  let current = destinationNode;

  while (current) {
    routeNodes.unshift(current);

    const previous = parent.get(current);
    current = previous ? previous.previous : null;
  }

  // Convert nodes into readable station information.
  const path = routeNodes.map((nodeId) => {
    const separator = nodeId.indexOf("::");
    const lineId = nodeId.slice(0, separator);
    const station = nodeId.slice(separator + 2);
    const line = lineMap.get(lineId);
    const previous = parent.get(nodeId);

    return {
      station,
      lineId,
      lineName: line?.name || lineId,
      connectionType: previous?.type || "start",
      connectionName: previous?.name || "",
    };
  });

  // Count transfers.
  let transfers = 0;

  for (let i = 1; i < path.length; i++) {
    if (path[i].lineId !== path[i - 1].lineId) {
      transfers++;
    }
  }

  const trainStops = path.filter(
    (item) => item.connectionType === "train"
  ).length;

  return {
    found: true,
    message: "Route found successfully!",
    path,
    transfers,
    stationCount: trainStops + 1,
    estimatedMinutes: trainStops * 3 + transfers * 5,
    startStation,
    endStation,
  };
}

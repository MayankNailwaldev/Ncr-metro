
import { metroLines } from "./metroLines";
import { interchanges } from "./interchanges";

const lineMap = new Map(
  metroLines.map((line) => [line.id, line])
);

const errors = [];

interchanges.forEach((connection, index) => {
  ["from", "to"].forEach((side) => {
    const endpoint = connection[side];

    if (!endpoint) {
      errors.push(`Connection ${index + 1}: Missing ${side}`);
      return;
    }

    const line = lineMap.get(endpoint.line);

    if (!line) {
      errors.push(
        `Connection ${index + 1}: Unknown line "${endpoint.line}"`
      );
      return;
    }

    if (!line.stations.includes(endpoint.station)) {
      errors.push(
        `Connection ${index + 1}: "${endpoint.station}" not found in ${line.name}`
      );
    }
  });
});

if (errors.length > 0) {
  console.error("Metro data validation failed:");
  errors.forEach((error) => console.error("❌", error));
} else {
  console.log("Metro interchange validation passed!");
}

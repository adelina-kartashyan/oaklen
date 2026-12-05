// Builds the tracking map from Natural Earth data (sane-topojson, 1:50m): a styled SVG of North
// America in Oaklen's palette (public/images/trk-map.svg) plus projected positions for pins, labels
// and the delivery route (src/data/trackMap.json). Run: node scripts/build-map.mjs
import fs from "node:fs";
import { createRequire } from "node:module";
import { geoMercator, geoPath, geoInterpolate, geoBounds } from "d3-geo";
import { feature, mesh } from "topojson-client";

const require = createRequire(import.meta.url);
const topo = require("sane-topojson/dist/north-america_50m.json");
const o = topo.objects;

const W = 1000;
const extent = { type: "MultiPoint", coordinates: [[-133, 70], [-58, 5]] };
const proj = geoMercator().fitWidth(W, extent);
const [[, y0], [, y1]] = geoPath(proj).bounds(extent);
proj.translate([proj.translate()[0], proj.translate()[1] - y0]);
const H = Math.round(y1 - y0);
proj.clipExtent([[-2, -2], [W + 2, H + 2]]);
const path = geoPath(proj).digits(1);

const land = feature(topo, o.land);
const lakes = feature(topo, o.lakes);
const countries = feature(topo, o.countries);
const usa = countries.features.find((f) => f.id === "USA");
const countryBorders = mesh(topo, o.countries, (a, b) => a !== b);
const subBorders = mesh(topo, o.subunits, (a, b) => a !== b);
const rivers = feature(topo, o.rivers);

const c = {
  water: "#ded7cc",
  land: "#f5f1ea",
  us: "#fdfbf7",
  coast: "#b5a691",
  country: "#94826d",
  state: "#cdbfac",
  river: "#dcd2c3",
};
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="${c.water}"/>
<path d="${path(land)}" fill="${c.land}" stroke="${c.coast}" stroke-width="0.8" stroke-linejoin="round"/>
<path d="${path(usa)}" fill="${c.us}"/>
<path d="${path(rivers)}" fill="none" stroke="${c.river}" stroke-width="0.6"/>
<path d="${path(lakes)}" fill="${c.water}" stroke="${c.coast}" stroke-width="0.4"/>
<path d="${path(subBorders)}" fill="none" stroke="${c.state}" stroke-width="0.75" stroke-linejoin="round"/>
<path d="${path(countryBorders)}" fill="none" stroke="${c.country}" stroke-width="1.1" stroke-dasharray="3 2" stroke-linejoin="round"/>
</svg>`;
fs.writeFileSync("public/images/trk-map.svg", svg);

const at = (lon, lat) => {
  const [x, y] = proj([lon, lat]);
  return { x: +(x / W).toFixed(4), y: +(y / H).toFixed(4) };
};
const places = {
  sf: [-122.42, 37.77], la: [-118.24, 34.05], det: [-83.05, 42.33], nyc: [-74.0, 40.71], dal: [-96.8, 32.78],
};
const labels = [
  ["Canada", -106, 56, "country"], ["United States", -100.5, 37.4, "country"], ["Mexico", -102.5, 23.5, "country"],
  ["Hudson Bay", -86, 59, "water"], ["Gulf of Mexico", -90, 25.2, "water"], ["Pacific Ocean", -128, 32, "water"],
  ["Atlantic Ocean", -64, 33, "water"], ["Caribbean Sea", -75, 15.2, "water"],
  ["Seattle", -122.33, 47.61, "city"], ["San Francisco", -122.42, 37.77, "city"], ["Los Angeles", -118.24, 34.05, "city"],
  ["Phoenix", -112.07, 33.45, "city"], ["Denver", -104.99, 39.74, "city"],
  ["Dallas", -96.8, 32.78, "city"], ["Houston", -95.37, 29.76, "city"], ["Chicago", -87.63, 41.88, "city"],
  ["Detroit", -83.05, 42.33, "city"], ["Atlanta", -84.39, 33.75, "city"], ["Miami", -80.19, 25.76, "city"],
  ["New York", -74.0, 40.71, "city"], ["Toronto", -79.38, 43.65, "city"], ["Montréal", -73.57, 45.5, "city"],
  ["Vancouver", -123.12, 49.28, "city"], ["Calgary", -114.07, 51.05, "city"], ["Winnipeg", -97.14, 49.9, "city"],
  ["Minneapolis", -93.27, 44.98, "city"], ["Salt Lake City", -111.89, 40.76, "city"], ["Mexico City", -99.13, 19.43, "city"],
  ["Tucson", -110.97, 32.22, "small"], ["Albuquerque", -106.65, 35.08, "small"], ["El Paso", -106.49, 31.76, "small"],
  ["San Diego", -117.16, 32.72, "small"], ["Flagstaff", -111.65, 35.2, "small"], ["Kansas City", -94.58, 39.1, "small"],
  ["St. Louis", -90.2, 38.63, "small"], ["Nashville", -86.78, 36.16, "small"], ["Pittsburgh", -79.99, 40.44, "small"],
  ["Oklahoma City", -97.52, 35.47, "small"], ["Memphis", -90.05, 35.15, "small"], ["Columbus", -82.99, 39.96, "small"],
].map(([name, lon, lat, kind]) => ({ name, kind, ...at(lon, lat) }));

// NYC to Los Angeles along the great circle; the truck is 87% of the way.
const step = geoInterpolate(places.nyc, places.la);
const line = { type: "LineString", coordinates: Array.from({ length: 41 }, (_, i) => step(i / 40)) };
const route = geoPath(proj).digits(1)(line);
const p = proj(step(0.87));
const q = proj(step(0.88));
const pointer = { x: +(p[0] / W).toFixed(4), y: +(p[1] / H).toFixed(4), angle: +((Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI).toFixed(1) };

const data = {
  w: W, h: H,
  pins: Object.fromEntries(Object.entries(places).map(([k, v]) => [k, at(...v)])),
  labels, route, pointer,
};
fs.writeFileSync("src/data/trackMap.json", JSON.stringify(data));
console.log("map", W, H, (svg.length / 1024).toFixed(0) + " KB", pointer, geoBounds(extent));

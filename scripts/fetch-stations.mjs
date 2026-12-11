// Downloads every police station in Nepal from OpenStreetMap and writes
// assets/data/police-stations.json, which ships inside the app for offline use.
//   node scripts/fetch-stations.mjs [overpass-url]
// Data © OpenStreetMap contributors, ODbL. Credit is shown in the app.

import { writeFileSync } from 'node:fs';

const url = process.argv[2] ?? 'https://overpass-api.de/api/interpreter';
const query = `[out:json][timeout:180];
area["ISO3166-1"="NP"][admin_level=2]->.np;
(node["amenity"="police"](area.np);way["amenity"="police"](area.np);relation["amenity"="police"](area.np););
out center tags;`;

const res = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: `data=${encodeURIComponent(query)}`,
});
if (!res.ok) throw new Error(`Overpass returned ${res.status}: ${(await res.text()).slice(0, 200)}`);

const { elements } = await res.json();
const stations = elements
  .map((e) => {
    const lat = e.lat ?? e.center?.lat;
    const lon = e.lon ?? e.center?.lon;
    if (lat == null || lon == null) return null;
    const t = e.tags ?? {};
    const s = {
      id: `${e.type}/${e.id}`,
      name: t['name:en'] || t.name || t['name:ne'] || 'Police station',
      lat: +lat.toFixed(6),
      lon: +lon.toFixed(6),
    };
    const phone = t.phone || t['contact:phone'];
    if (phone) s.phone = phone;
    return s;
  })
  .filter(Boolean);

const out = new URL('../assets/data/police-stations.json', import.meta.url);
writeFileSync(out, JSON.stringify(stations));
console.log(`Wrote ${stations.length} stations to ${out.pathname}`);

import fs from 'node:fs'
import { feature } from 'topojson-client'
import { geoContains } from 'd3-geo'
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-110m.json', 'utf8'))
const land = feature(topo, topo.objects.land)
const out = []
const step = 1.8
for (let lat = -58; lat <= 82; lat += step) {
  const lonStep = step / Math.max(0.25, Math.cos((lat * Math.PI) / 180))
  for (let lon = -180; lon < 180; lon += lonStep) {
    if (geoContains(land, [lon, lat])) out.push(Math.round(lat * 10), Math.round(lon * 10))
  }
}
const body = `// Generated from Natural Earth 110m land (world-atlas, public domain) by tools/gen-land.mjs.
// Pairs of [latitude * 10, longitude * 10] for dots on land, about ${step}° apart.
export const LAND_DOTS = new Int16Array([${out.join(',')}])
`
fs.writeFileSync(process.argv[2], body)
console.log('dots', out.length / 2, 'bytes', body.length)

import * as THREE from 'three';
import {
  EGYPT_CITIES,
  EGYPT_MAINLAND,
  EGYPT_SINAI,
  NILE_MAIN,
  NILE_ROSETTA,
  NILE_DAMIETTA,
  createRng,
  distToPolyline,
  getEgyptElevation,
  isInsideEgypt,
  projectEgypt,
} from './egyptData';

export interface EgyptMapBuffers {
  geometry: THREE.BufferGeometry;
  count: number;
  outlineMain: THREE.BufferGeometry;
  outlineSinai: THREE.BufferGeometry;
  nileGeo: THREE.BufferGeometry;
}

function buildSmoothLineGeometry(
  pts: ReadonlyArray<[number, number]>,
  close = false,
  yLift = 0.04,
  subdivisions = 6
): THREE.BufferGeometry {
  const vecs = pts.map(([lon, lat]) => {
    const [x, z] = projectEgypt(lon, lat);
    const y = getEgyptElevation(lon, lat) + yLift;
    return new THREE.Vector3(x, y, z);
  });
  const curve = new THREE.CatmullRomCurve3(vecs, close, 'catmullrom', 0.35);
  const sampled = curve.getPoints(pts.length * subdivisions);
  return new THREE.BufferGeometry().setFromPoints(sampled);
}

function buildSmoothCurve2D(
  pts: ReadonlyArray<[number, number]>,
  samples: number
): Array<[number, number]> {
  const vecs = pts.map(([lon, lat]) => new THREE.Vector3(lon, lat, 0));
  const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.45);
  return curve.getPoints(samples).map((v) => [v.x, v.y]);
}

function sampleAlongPolyline(
  line: ReadonlyArray<[number, number]>,
  t: number
): [number, number] {
  const segCount = line.length - 1;
  const scaled = Math.max(0, Math.min(0.99999, t)) * segCount;
  const idx = Math.floor(scaled);
  const localT = scaled - idx;
  const [x1, y1] = line[idx];
  const [x2, y2] = line[idx + 1];
  return [x1 + (x2 - x1) * localT, y1 + (y2 - y1) * localT];
}

// Normalize Z coordinate from north (-Z ≈ -4.5) to south (+Z ≈ +4.7) -> 0..1 scan progress
function computeScanPos(z: number): number {
  return Math.max(0, Math.min(1, (z + 4.7) / 9.5));
}

export function buildEgyptParticleMap(totalCount: number): EgyptMapBuffers {
  const rng = createRng(20261228);

  const positions = new Float32Array(totalCount * 3);
  const mergeTargets = new Float32Array(totalCount * 3);
  const roles = new Float32Array(totalCount); // 0=land, 1=border, 2=nile, 3=duplicate pair, 4=hero cluster
  const seeds = new Float32Array(totalCount);
  const sizes = new Float32Array(totalCount);
  const scanPos = new Float32Array(totalCount);

  const borderTarget = Math.floor(totalCount * 0.16);
  const nileTarget = Math.floor(totalCount * 0.13);
  const dupTarget = Math.floor(totalCount * 0.08);
  const heroTarget = Math.floor(totalCount * 0.025);
  const landTarget = totalCount - borderTarget - nileTarget - dupTarget - heroTarget;

  let cursor = 0;

  const writePoint = (
    x: number,
    y: number,
    z: number,
    role: number,
    size: number,
    tx = x,
    ty = y,
    tz = z
  ) => {
    const i3 = cursor * 3;
    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;
    mergeTargets[i3] = tx;
    mergeTargets[i3 + 1] = ty;
    mergeTargets[i3 + 2] = tz;
    roles[cursor] = role;
    seeds[cursor] = rng();
    sizes[cursor] = size;
    scanPos[cursor] = computeScanPos(z);
    cursor++;
  };

  // 1. Land terrain fill (rejection sampling inside real Egypt + Sinai polygons)
  let landPlaced = 0;
  let attempts = 0;
  const maxAttempts = landTarget * 8;
  while (landPlaced < landTarget && attempts < maxAttempts) {
    attempts++;
    const lon = 24.7 + rng() * 12.4;
    const lat = 21.95 + rng() * 9.75;
    if (!isInsideEgypt(lon, lat)) continue;
    const [x, z] = projectEgypt(lon, lat);
    const y = getEgyptElevation(lon, lat) + (rng() - 0.5) * 0.03;

    // Slight density boost in Nile Delta for realism
    const isDelta = lat > 30.05 && lon > 29.8 && lon < 32.15;
    const sz = isDelta ? 0.95 + rng() * 0.75 : 0.65 + rng() * 0.65;
    writePoint(x, y, z, isDelta ? 1.5 : 0.0, sz);
    landPlaced++;
  }

  // Fill any rare remaining land slot along Nile
  while (landPlaced < landTarget) {
    const [lon, lat] = sampleAlongPolyline(NILE_MAIN, rng());
    const jLon = lon + (rng() - 0.5) * 2.5;
    const jLat = lat + (rng() - 0.5) * 1.4;
    const [x, z] = projectEgypt(jLon, jLat);
    const y = getEgyptElevation(jLon, jLat);
    writePoint(x, y, z, 0.0, 0.7);
    landPlaced++;
  }

  // 2. Crisp coastal & border outline particles (mainland + Sinai)
  for (let i = 0; i < borderTarget; i++) {
    const poly = i % 5 === 0 ? EGYPT_SINAI : EGYPT_MAINLAND;
    const [lon, lat] = sampleAlongPolyline([...poly, poly[0]], rng());
    const jLon = lon + (rng() - 0.5) * 0.07;
    const jLat = lat + (rng() - 0.5) * 0.07;
    const [x, z] = projectEgypt(jLon, jLat);
    const y = getEgyptElevation(jLon, jLat) + 0.05;
    writePoint(x, y, z, 1.0, 0.95 + rng() * 0.85);
  }

  // 3. Luminous Nile River & Delta branches (smoothly curved via Catmull-Rom!)
  const smoothNile = buildSmoothCurve2D(NILE_MAIN, 140);
  const smoothRosetta = buildSmoothCurve2D(NILE_ROSETTA, 40);
  const smoothDamietta = buildSmoothCurve2D(NILE_DAMIETTA, 40);
  for (let i = 0; i < nileTarget; i++) {
    const pick = rng();
    const line = pick < 0.72 ? smoothNile : pick < 0.86 ? smoothRosetta : smoothDamietta;
    const [lon, lat] = sampleAlongPolyline(line, rng());
    const spread = lat > 30.0 ? 0.20 : 0.11;
    const jLon = lon + (rng() - 0.5) * spread * (rng() < 0.5 ? 0.35 : 0.9);
    const jLat = lat + (rng() - 0.5) * spread * 0.4;
    const [x, z] = projectEgypt(jLon, jLat);
    const dLine = distToPolyline(jLon, jLat, line);
    const y = getEgyptElevation(jLon, jLat) + 0.055 + Math.max(0, 0.035 - dLine * 0.12);
    writePoint(x, y, z, 2.0, 0.78 + rng() * 0.68);
  }

  // 4. Duplicate pairs scattered around Egyptian cities — attract & merge during Scan!
  const pairCount = Math.floor(dupTarget / 2);
  for (let p = 0; p < pairCount && cursor + 1 < totalCount; p++) {
    const city = EGYPT_CITIES[p % EGYPT_CITIES.length];
    const spread = city.id === 'cairo' ? 0.55 : 0.36;
    const cLon = city.lon + (rng() - 0.5) * spread;
    const cLat = city.lat + (rng() - 0.5) * spread;
    const [tx, tz] = projectEgypt(cLon, cLat);
    const ty = getEgyptElevation(cLon, cLat) + 0.12;

    const offsetAngle = rng() * Math.PI * 2;
    const offsetDist = 0.22 + rng() * 0.34;
    const dx = Math.cos(offsetAngle) * offsetDist;
    const dz = Math.sin(offsetAngle) * offsetDist;

    writePoint(tx + dx, ty + 0.05 + rng() * 0.14, tz + dz, 3.0, 1.55 + rng() * 0.7, tx, ty, tz);
    writePoint(tx - dx, ty + 0.05 + rng() * 0.14, tz - dz, 3.0, 1.55 + rng() * 0.7, tx, ty, tz);
  }

  // 5. Hero HOT cluster in Cairo — Maadi (ignites #F4B266!)
  const hero = EGYPT_CITIES[0];
  const [hx, hz] = projectEgypt(hero.lon, hero.lat);
  const hy = getEgyptElevation(hero.lon, hero.lat) + 0.10;
  while (cursor < totalCount) {
    const a = rng() * Math.PI * 2;
    const r = Math.pow(rng(), 0.75) * 0.28;
    const yOff = rng() * 0.22 * Math.exp(-r * 6.0);
    writePoint(
      hx + Math.cos(a) * r,
      hy + yOff,
      hz + Math.sin(a) * r,
      4.0,
      1.6 + rng() * 1.4,
      hx,
      hy + 0.06,
      hz
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aMergeTarget', new THREE.BufferAttribute(mergeTargets, 3));
  geometry.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aScanPos', new THREE.BufferAttribute(scanPos, 1));

  // Crisp silky-smooth silhouette line geometries
  const outlineMain = buildSmoothLineGeometry(EGYPT_MAINLAND, true, 0.035, 3);
  const outlineSinai = buildSmoothLineGeometry(EGYPT_SINAI, true, 0.035, 3);
  const nileGeo = buildSmoothLineGeometry(NILE_MAIN, false, 0.055, 8);

  return {
    geometry,
    count: totalCount,
    outlineMain,
    outlineSinai,
    nileGeo,
  };
}

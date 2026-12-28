/**
 * Accurate geographic geometry & city coordinates for Egypt ("خريطة الفرص").
 * Coordinates are real [longitude, latitude] projected into a centered 3D plane (XZ)
 * with subtle topographic relief (Y) — Sinai & Red Sea peaks rise above the Nile basin.
 */

export interface CityNode {
  id: string;
  nameAr: string;
  nameEn: string;
  lon: number;
  lat: number;
  weight: number; // controls pillar height & glow intensity
  isHero?: boolean;
}

// Real Egypt mainland outline (clockwise: Sallum → Med coast → Nile Delta → Suez → Red Sea → Halayeb → Sudan border → Libya border)
export const EGYPT_MAINLAND: ReadonlyArray<[number, number]> = [
  [25.15, 31.55],
  [25.85, 31.58],
  [26.55, 31.38],
  [27.25, 31.35],
  [28.10, 31.12],
  [28.95, 30.88],
  [29.55, 31.02],
  [29.92, 31.22], // Alexandria
  [30.36, 31.42], // Rosetta
  [30.98, 31.60], // Baltim tip
  [31.42, 31.54],
  [31.82, 31.52], // Damietta
  [32.28, 31.26], // Port Said
  [32.55, 30.95], // Canal north
  [32.45, 30.25], // Ismailia
  [32.56, 29.96], // Suez
  [32.68, 29.35],
  [32.88, 28.75],
  [33.15, 28.10],
  [33.58, 27.60],
  [33.85, 27.22], // Hurghada
  [34.12, 26.62],
  [34.30, 26.10], // Quseir
  [34.68, 25.45],
  [34.92, 24.95], // Marsa Alam
  [35.38, 24.20],
  [35.58, 23.68],
  [35.88, 23.15],
  [36.50, 22.42],
  [36.88, 22.02], // Halayeb south-east
  [34.00, 22.00], // Sudan border
  [31.35, 22.00], // Lake Nasser
  [28.50, 22.00],
  [25.00, 22.00], // SW corner (Uwainat)
  [25.00, 25.00], // Libya border
  [25.00, 27.50],
  [24.85, 29.20], // Siwa bulge
  [25.05, 30.50],
];

// Sinai Peninsula (separate land polygon across Gulf of Suez)
export const EGYPT_SINAI: ReadonlyArray<[number, number]> = [
  [32.58, 31.22],
  [33.25, 31.12],
  [33.82, 31.14], // Arish
  [34.25, 31.32], // Rafah
  [34.48, 30.55],
  [34.88, 29.50], // Taba / Aqaba
  [34.62, 28.90],
  [34.45, 28.32], // Dahab
  [34.25, 27.85], // Sharm El-Sheikh
  [33.90, 27.95], // Ras Mohammed
  [33.58, 28.42],
  [33.28, 28.95], // El-Tor
  [32.98, 29.42],
  [32.68, 29.88], // Suez east
  [32.52, 30.55],
];

// Nile River main course (Aswan → Luxor → Asyut → Beni Suef → Cairo → Rosetta & Damietta)
export const NILE_MAIN: ReadonlyArray<[number, number]> = [
  [32.89, 22.35],
  [32.78, 23.05],
  [32.88, 24.08], // Aswan
  [32.95, 24.65],
  [32.55, 25.25],
  [32.64, 25.70], // Luxor
  [32.72, 26.15], // Qena
  [31.88, 26.25],
  [31.69, 26.55], // Sohag
  [31.19, 27.18], // Asyut
  [30.76, 28.09], // Minya
  [31.10, 29.07], // Beni Suef
  [31.24, 30.04], // Cairo
];

export const NILE_ROSETTA: ReadonlyArray<[number, number]> = [
  [31.24, 30.04],
  [31.02, 30.48],
  [30.72, 30.92],
  [30.42, 31.38],
];

export const NILE_DAMIETTA: ReadonlyArray<[number, number]> = [
  [31.24, 30.04],
  [31.25, 30.48],
  [31.38, 31.04], // Mansoura
  [31.76, 31.48],
];

// Real Egyptian business hubs for vertical light pillars
export const EGYPT_CITIES: CityNode[] = [
  { id: 'cairo', nameAr: 'القاهرة — المعادي', nameEn: 'Cairo — Maadi', lon: 31.25, lat: 29.96, weight: 1.0, isHero: true },
  { id: 'giza', nameAr: 'الجيزة والشيخ زايد', nameEn: 'Giza & Zayed', lon: 30.98, lat: 30.03, weight: 0.72 },
  { id: 'alexandria', nameAr: 'الإسكندرية', nameEn: 'Alexandria', lon: 29.92, lat: 31.20, weight: 0.85 },
  { id: 'mansoura', nameAr: 'المنصورة', nameEn: 'Mansoura', lon: 31.38, lat: 31.04, weight: 0.56 },
  { id: 'tanta', nameAr: 'طنطا', nameEn: 'Tanta', lon: 31.00, lat: 30.79, weight: 0.50 },
  { id: 'portsaid', nameAr: 'بورسعيد', nameEn: 'Port Said', lon: 32.30, lat: 31.26, weight: 0.44 },
  { id: 'suez', nameAr: 'السويس', nameEn: 'Suez', lon: 32.55, lat: 29.97, weight: 0.46 },
  { id: 'zagazig', nameAr: 'الزقازيق', nameEn: 'Zagazig', lon: 31.50, lat: 30.59, weight: 0.45 },
  { id: 'asyut', nameAr: 'أسيوط', nameEn: 'Asyut', lon: 31.18, lat: 27.18, weight: 0.52 },
  { id: 'hurghada', nameAr: 'الغردقة', nameEn: 'Hurghada', lon: 33.81, lat: 27.26, weight: 0.58 },
  { id: 'sharm', nameAr: 'شرم الشيخ', nameEn: 'Sharm El-Sheikh', lon: 34.33, lat: 27.91, weight: 0.50 },
  { id: 'luxor', nameAr: 'الأقصر', nameEn: 'Luxor', lon: 32.64, lat: 25.69, weight: 0.44 },
  { id: 'aswan', nameAr: 'أسوان', nameEn: 'Aswan', lon: 32.90, lat: 24.09, weight: 0.42 },
];

// Projection bounds centered around Egypt (30.2E, 26.8N)
const CENTER_LON = 30.3;
const CENTER_LAT = 26.9;
const LON_SCALE = 0.86; // cos(27 deg) aspect correction
const LAT_SCALE = 0.96;

export function projectEgypt(lon: number, lat: number): [number, number] {
  const x = (lon - CENTER_LON) * LON_SCALE;
  const z = -(lat - CENTER_LAT) * LAT_SCALE; // north points to -Z in 3D scene
  return [x, z];
}

// Compute subtle topographic height (Red Sea hills & Sinai peaks elevated)
export function getEgyptElevation(lon: number, lat: number): number {
  let y = 0.05;
  // South Sinai mountains (Mount Catherine)
  const dSinai = Math.hypot((lon - 33.95) * 1.1, (lat - 28.55) * 1.2);
  y += Math.exp(-dSinai * dSinai * 0.9) * 0.52;

  // Red Sea mountain chain
  if (lon > 32.6 && lat < 29.3) {
    const ridgeDist = Math.abs(lon - (33.5 + (27.5 - lat) * 0.35));
    y += Math.exp(-ridgeDist * ridgeDist * 2.2) * 0.28;
  }

  // Slight lift in Western desert plateaus
  const dWest = Math.hypot((lon - 26.5) * 0.5, (lat - 24.2) * 0.6);
  y += Math.exp(-dWest * dWest * 0.5) * 0.14;

  // Subtle valley depression near Nile
  if (lat < 30.2) {
    const approxNileLon = 31.24 + (30.0 - lat) * 0.24;
    const dNile = Math.abs(lon - approxNileLon);
    y -= Math.exp(-dNile * dNile * 9.0) * 0.04;
  }

  // Gentle organic undulation
  y += Math.sin(lon * 1.7) * Math.cos(lat * 1.5) * 0.03;
  return y;
}

// Ray-casting point-in-polygon check
export function pointInPolygon(
  lon: number,
  lat: number,
  poly: ReadonlyArray<[number, number]>
): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isInsideEgypt(lon: number, lat: number): boolean {
  return pointInPolygon(lon, lat, EGYPT_MAINLAND) || pointInPolygon(lon, lat, EGYPT_SINAI);
}

// Minimum distance from point to a polyline (in degrees)
export function distToPolyline(
  lon: number,
  lat: number,
  line: ReadonlyArray<[number, number]>
): number {
  let minD = Infinity;
  for (let i = 0; i < line.length - 1; i++) {
    const [x1, y1] = line[i];
    const [x2, y2] = line[i + 1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const t = Math.max(0, Math.min(1, ((lon - x1) * dx + (lat - y1) * dy) / (dx * dx + dy * dy + 1e-12)));
    const px = x1 + t * dx;
    const py = y1 + t * dy;
    const d = Math.hypot(lon - px, lat - py);
    if (d < minD) minD = d;
  }
  return minD;
}

export function getHeroWorldPosition(): [number, number, number] {
  const hero = EGYPT_CITIES[0]; // Cairo — Maadi
  const [x, z] = projectEgypt(hero.lon, hero.lat);
  const y = getEgyptElevation(hero.lon, hero.lat) + 0.08;
  return [x, y, z];
}

// Deterministic PRNG
export function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

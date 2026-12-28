/**
 * Deterministic geometry builder for the Signal particle morph field.
 * Pre-computes all morph target attributes once on init so the GPU
 * vertex shader handles every frame with zero CPU array churn.
 */

export interface SignalAttributes {
  positions: Float32Array;
  noise: Float32Array;
  merge: Float32Array;
  ring: Float32Array;
  seeds: Float32Array;
  sizes: Float32Array;
  count: number;
}

// Mulberry32 deterministic PRNG (no Math.random flicker between renders)
function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSignalAttributes(count: number): SignalAttributes {
  const rng = createRng(42026);
  const positions = new Float32Array(count * 3); // Hero undulating torus-orb
  const noise = new Float32Array(count * 3);     // Scattered uncleaned data cloud
  const merge = new Float32Array(count * 3);     // Dual records merging into one
  const ring = new Float32Array(count * 3);      // Crisp 85-score ring
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);

  const majorR = 1.48;
  const minorR = 0.68;

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const seed = rng();
    seeds[i] = seed;

    // 1. HERO ORB — undulating woven torus (Vesper-inspired silhouette in pure teal)
    const isHalo = rng() < 0.08;
    if (isHalo) {
      const a = rng() * Math.PI * 2;
      const b = Math.acos(2 * rng() - 1);
      const hr = 2.8 + rng() * 2.4;
      positions[i3] = hr * Math.sin(b) * Math.cos(a);
      positions[i3 + 1] = hr * Math.cos(b) * 0.8;
      positions[i3 + 2] = hr * Math.sin(b) * Math.sin(a) - 1.2;
      sizes[i] = 0.45 + rng() * 0.5;
    } else {
      const u = rng() * Math.PI * 2;
      const v = rng() * Math.PI * 2;
      // Tighter sculptural torus weave + denser bright core
      const wave =
        Math.sin(u * 6.0 + v * 2.0) * 0.14 +
        Math.cos(u * 3.0 - v * 4.0) * 0.10;
      const r = minorR + wave;
      const x = (majorR + r * Math.cos(v)) * Math.cos(u);
      const y = (majorR + r * Math.cos(v)) * Math.sin(u);
      const z = r * Math.sin(v) * 1.25;

      // Tilt slightly for 3D sculptural depth
      const tilt = 0.34;
      positions[i3] = x;
      positions[i3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt);
      positions[i3 + 2] = y * Math.sin(tilt) + z * Math.cos(tilt);
      sizes[i] = 0.85 + rng() * 1.3;
    }

    // 2. NOISE — scattered duplicate cloud
    noise[i3] = (rng() - 0.5) * 9.5;
    noise[i3 + 1] = (rng() - 0.5) * 5.8;
    noise[i3 + 2] = (rng() - 0.5) * 4.2;

    // 3. MERGE — two offset clusters pulling toward center
    const cluster = i % 2 === 0 ? -1.8 : 1.8;
    const cu = rng() * Math.PI * 2;
    const cv = Math.acos(2 * rng() - 1);
    const cr = 0.45 + rng() * 0.75;
    merge[i3] = cluster + cr * Math.sin(cv) * Math.cos(cu);
    merge[i3 + 1] = cr * Math.cos(cv) * 0.9;
    merge[i3 + 2] = cr * Math.sin(cv) * Math.sin(cu);

    // 4. RING — focused 85% score arc (remaining 15% subtly recessed)
    const isArc = seed <= 0.85;
    const angle = isArc
      ? Math.PI * 0.5 - seed * Math.PI * 2
      : Math.PI * 0.5 - (0.85 + rng() * 0.15) * Math.PI * 2;
    const rr = isArc ? 1.82 + (rng() - 0.5) * 0.22 : 1.82 + (rng() - 0.5) * 0.08;
    ring[i3] = Math.cos(angle) * rr;
    ring[i3 + 1] = Math.sin(angle) * rr;
    ring[i3 + 2] = (rng() - 0.5) * (isArc ? 0.18 : 0.05);
  }

  return { positions, noise, merge, ring, seeds, sizes, count };
}

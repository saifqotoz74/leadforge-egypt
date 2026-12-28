/**
 * Custom HDR-ready GLSL shaders for "خريطة الفرص" (44k+ particles).
 * Emissive values > 1.0 trigger selective @react-three/postprocessing Bloom
 * strictly on the scan beam crest, Nile highlights, merged pairs, and #F4B266 HOT node.
 */

export const EGYPT_PARTICLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScanProgress; // 0..1 north->south sweep
  uniform float uMergeGlobal;  // 0..1 smooth reinforcement of merge
  uniform float uHeroIgnite;   // 0..1 #F4B266 ignition
  uniform float uFocusDim;     // 0..1 dims distant land when camera flies into Maadi

  attribute vec3 aMergeTarget;
  attribute float aRole;
  attribute float aSeed;
  attribute float aSize;
  attribute float aScanPos;

  varying float vRole;
  varying float vScanGlow;
  varying float vMerged;
  varying float vHot;
  varying float vDim;
  varying float vSeed;

  void main() {
    vRole = aRole;
    vSeed = aSeed;

    // 1. Scan wave hitting this latitude
    float distToScan = uScanProgress - aScanPos;
    float scanBand = exp(-distToScan * distToScan * 220.0) * smoothstep(0.02, 0.14, uScanProgress) * (1.0 - smoothstep(0.92, 1.02, uScanProgress));
    vScanGlow = scanBand;

    // 2. Duplicate pair attraction & merge when scan passes over
    float localMerge = smoothstep(-0.02, 0.16, distToScan);
    float mergeAmount = max(localMerge, uMergeGlobal);
    // Subtle magnetic arc lift while merging
    float isDup = step(2.5, aRole) * step(aRole, 3.5);
    vec3 pos = mix(position, aMergeTarget, mergeAmount * isDup);
    pos.y += sin(mergeAmount * 3.14159) * 0.22 * isDup;
    vMerged = mergeAmount * isDup;

    // 3. Subtle organic topographic breathing + hero cluster rising pulse
    float isHero = step(3.5, aRole);
    float breath = sin(uTime * 1.4 + aSeed * 6.2831) * 0.015;
    pos.y += breath;
    pos.y += scanBand * 0.14 * (0.4 + 0.6 * step(0.5, aRole));

    // Hero HOT cluster condenses slightly into a crisp beacon when ignited
    pos = mix(pos, aMergeTarget + vec3(0.0, 0.04 + sin(uTime * 2.8) * 0.02, 0.0), isHero * uHeroIgnite * 0.62);
    vHot = isHero * uHeroIgnite;

    // Dim distant land when camera dives into Maadi
    vDim = mix(1.0, isHero > 0.5 ? 1.0 : 0.26, uFocusDim * (1.0 - isHero));

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float depth = max(1.0, -mvPos.z);
    float roleBoost = 1.0 + step(0.5, aRole) * 0.35 + isHero * uHeroIgnite * 1.3 + scanBand * 0.85;
    float baseSize = 20.0 * aSize * roleBoost;
    gl_PointSize = clamp((baseSize * uPixelRatio) / depth, 1.25, 16.0);
  }
`;

export const EGYPT_PARTICLE_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform vec3 uColorDeep;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorLight;
  uniform vec3 uColorHot;

  varying float vRole;
  varying float vScanGlow;
  varying float vMerged;
  varying float vHot;
  varying float vDim;
  varying float vSeed;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float disc = pow(smoothstep(0.5, 0.04, d), 1.6);

    // Base color per geographic layer (pure Signal teal ramp)
    vec3 col = mix(uColorDeep, uColorPrimary, 0.35 + vSeed * 0.35);
    float alpha = 0.52;

    if (vRole > 0.7 && vRole < 1.3) {
      // Crisp Egypt coastline / borders
      col = mix(uColorPrimary, uColorLight, 0.55);
      alpha = 0.88;
    } else if (vRole >= 1.3 && vRole < 1.8) {
      // Delta density glow
      col = mix(uColorDeep, uColorPrimary, 0.78);
      alpha = 0.68;
    } else if (vRole >= 1.8 && vRole < 2.5) {
      // Luminous Nile River vein (crisp refined ribbon, never blown out!)
      col = mix(uColorPrimary, uColorLight, 0.72) * 1.12;
      alpha = 0.85;
    } else if (vRole >= 2.5 && vRole < 3.5) {
      // Duplicate pairs -> flash crisp light mint when merged
      col = mix(vec3(0.55, 0.72, 0.71), uColorLight * 1.55, vMerged);
      alpha = mix(0.65, 1.0, vMerged);
    }

    // Sweeping scan wave flash (triggers selective Bloom!)
    col = mix(col, uColorLight * 1.85, clamp(vScanGlow * 0.95, 0.0, 1.0));
    alpha = max(alpha, vScanGlow * 0.95);

    // Hero HOT ignition (#F4B266 with HDR emissive punch for Bloom)
    if (vHot > 0.01) {
      col = mix(col, uColorHot * 2.25, vHot);
      alpha = mix(alpha, 1.0, vHot);
    }

    gl_FragColor = vec4(col * vDim, alpha * disc);
  }
`;

export const PILLAR_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const PILLAR_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    // Crisp bright base fading softly to top
    float fade = pow(1.0 - vUv.y, 1.85) * smoothstep(0.0, 0.06, vUv.y);
    gl_FragColor = vec4(uColor * (1.2 + (1.0 - vUv.y) * 0.9), fade * uOpacity);
  }
`;

/**
 * Custom GLSL shaders for the Signal particle morph field.
 * Palette is strictly locked to Leads4dev v2 Signal tokens:
 *  - Deep:    #1D5857
 *  - Primary: #62C0BE
 *  - Light:   #CBF5F4
 *  - Warm HOT accent (rare highlights only): #F4B266
 * Zero purple, zero indigo, zero neon green.
 */

export const SIGNAL_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uMorphNoise;
  uniform float uMorphMerge;
  uniform float uMorphRing;
  uniform float uPointerStrength;

  attribute vec3 aNoise;
  attribute vec3 aMerge;
  attribute vec3 aRing;
  attribute float aSeed;
  attribute float aSize;

  varying float vSeed;
  varying float vDepth;
  varying float vEnergy;
  varying float vHot;

  void main() {
    vSeed = aSeed;

    // 1. Base orb position with subtle living breath
    vec3 orbPos = position;
    float breath = sin(uTime * 0.8 + aSeed * 6.2831) * 0.045;
    float swirl = uTime * 0.14;
    float cs = cos(swirl);
    float sn = sin(swirl);
    vec3 rotatedOrb = vec3(
      orbPos.x * cs - orbPos.z * sn,
      orbPos.y,
      orbPos.x * sn + orbPos.z * cs
    );
    rotatedOrb += normalize(orbPos + 0.0001) * breath;

    // Slight organic ripple across the torus weave
    float wave = sin(rotatedOrb.x * 2.2 + uTime * 0.9) * cos(rotatedOrb.y * 2.0 - uTime * 0.7) * 0.08;
    rotatedOrb.z += wave;

    // 2. Blend toward scroll-driven morph targets
    vec3 pos = rotatedOrb;
    pos = mix(pos, aNoise, uMorphNoise);
    pos = mix(pos, aMerge, uMorphMerge);
    pos = mix(pos, aRing, uMorphRing);

    // 3. Soft mouse repulsion / wake (world-projected approximation)
    vec2 pointerWorld = uPointer * vec2(3.6, 2.2);
    vec2 toPoint = pos.xy - pointerWorld;
    float dist = length(toPoint);
    float influence = exp(-dist * dist * 0.65) * uPointerStrength;
    pos.xy += normalize(toPoint + 0.0001) * influence * 0.42;
    pos.z += influence * 0.35;

    // Subtle parallax tilt toward cursor
    float tiltX = -uPointer.y * 0.16;
    float tiltY = uPointer.x * 0.22;
    float cy = cos(tiltY), sy = sin(tiltY);
    float cx = cos(tiltX), sx = sin(tiltX);
    pos.xz = mat2(cy, -sy, sy, cy) * pos.xz;
    pos.yz = mat2(cx, -sx, sx, cx) * pos.yz;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float distZ = max(1.2, -mvPosition.z);
    vDepth = clamp((pos.z + 2.2) / 4.4, 0.0, 1.0);
    vEnergy = influence;
    // Rare warm sparks strictly echoing the HOT opportunity signal (#F4B266)
    vHot = smoothstep(0.955, 0.995, aSeed) * (0.6 + 0.4 * sin(uTime * 1.4 + aSeed * 18.0));

    float baseSize = mix(13.5, 22.0, vDepth) * aSize;
    gl_PointSize = clamp((baseSize * uPixelRatio) / distZ, 1.2, 8.5);
  }
`;

export const SIGNAL_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform vec3 uColorDeep;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorLight;
  uniform vec3 uColorHot;

  varying float vSeed;
  varying float vDepth;
  varying float vEnergy;
  varying float vHot;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft glowing disc falloff
    float core = smoothstep(0.5, 0.04, d);
    float alpha = pow(core, 1.5) * mix(0.38, 0.96, vDepth);

    // Pure Signal teal gradient across depth + pointer wake highlight
    vec3 col = mix(uColorDeep, uColorPrimary, smoothstep(0.08, 0.65, vDepth + vSeed * 0.25));
    col = mix(col, uColorLight, clamp(vDepth * 0.42 + vEnergy * 0.75, 0.0, 1.0));
    // Sparse warm HOT accents only (#F4B266)
    col = mix(col, uColorHot, clamp(vHot * 0.85, 0.0, 0.85));

    gl_FragColor = vec4(col, alpha);
  }
`;

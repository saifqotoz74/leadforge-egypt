'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, DepthOfField, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import {
  EGYPT_CITIES,
  getEgyptElevation,
  getHeroWorldPosition,
  projectEgypt,
} from './egyptData';
import { buildEgyptParticleMap } from './EgyptParticleMap';
import {
  EGYPT_PARTICLE_FRAGMENT,
  EGYPT_PARTICLE_VERTEX,
  PILLAR_FRAGMENT,
  PILLAR_VERTEX,
} from './egyptShaders';

export interface EgyptSceneProps {
  progressRef: React.MutableRefObject<number>; // 0..1 continuous story progress
  isMobile: boolean;
  isActive: boolean;
}

const SMOOTH = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

// 4 curved light beams launching from Hero node (Maadi) cleanly left toward the emerging Lead Card
const BEAM_OFFSETS: ReadonlyArray<{ target: [number, number, number]; color: string; start: number; end: number }> = [
  { target: [-1.75, 0.88, 0.08], color: '#F4B266', start: 0.70, end: 0.82 }, // +45
  { target: [-1.82, 0.60, 0.22], color: '#62C0BE', start: 0.75, end: 0.87 }, // +21
  { target: [-1.70, 0.34, 0.34], color: '#3F9E9C', start: 0.80, end: 0.92 }, // +14
  { target: [-1.52, 0.10, 0.44], color: '#CBF5F4', start: 0.85, end: 0.96 }, // +5
];

interface InnerWorldProps {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
}

const InnerEgyptWorld: React.FC<InnerWorldProps> = ({ progressRef, isMobile }) => {
  const { gl, camera, size } = useThree();
  const particleCount = isMobile ? 10000 : 44000;
  const heroPos = useMemo(() => getHeroWorldPosition(), []);

  const scanBeamRef = useRef<THREE.Mesh>(null);
  const scanLineRef = useRef<THREE.Mesh>(null);
  const heroBeaconRef = useRef<THREE.Mesh>(null);
  const heroHaloRef = useRef<THREE.Mesh>(null);
  const pulseRing1Ref = useRef<THREE.Mesh>(null);
  const pulseRing2Ref = useRef<THREE.Mesh>(null);
  const pillarsGroupRef = useRef<THREE.Group>(null);
  const beamMeshesRef = useRef<Array<THREE.Mesh | null>>([]);
  const pointerRef = useRef({ x: 0, y: 0 });
  const lookTargetRef = useRef(new THREE.Vector3(0, 0.1, -0.4));
  const desiredCamPos = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!window.innerWidth || !window.innerHeight) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Build 44k / 10k particle map once
  const mapBuffers = useMemo(() => buildEgyptParticleMap(particleCount), [particleCount]);

  // Build crisp outline & Nile line primitives (avoids SVG <line> JSX TS clash)
  const lineObjects = useMemo(() => {
    const borderMat = new THREE.LineBasicMaterial({
      color: '#62C0BE',
      transparent: true,
      opacity: 0.28,
    });
    const nileMat = new THREE.LineBasicMaterial({
      color: '#CBF5F4',
      transparent: true,
      opacity: 0.55,
    });
    return {
      mainLine: new THREE.Line(mapBuffers.outlineMain, borderMat),
      sinaiLine: new THREE.Line(mapBuffers.outlineSinai, borderMat),
      nileLine: new THREE.Line(mapBuffers.nileGeo, nileMat),
      borderMat,
      nileMat,
    };
  }, [mapBuffers]);

  const particleMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: EGYPT_PARTICLE_VERTEX,
      fragmentShader: EGYPT_PARTICLE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), isMobile ? 1.4 : 1.75) },
        uScanProgress: { value: 0 },
        uMergeGlobal: { value: 0 },
        uHeroIgnite: { value: 0 },
        uFocusDim: { value: 0 },
        uColorDeep: { value: new THREE.Color('#1D5857') },
        uColorPrimary: { value: new THREE.Color('#62C0BE') },
        uColorLight: { value: new THREE.Color('#CBF5F4') },
        uColorHot: { value: new THREE.Color('#F4B266') },
      },
    });
  }, [gl, isMobile]);

  // City light pillars (soft vertical glowing columns)
  const cityPillars = useMemo(() => {
    return EGYPT_CITIES.map((c) => {
      const [x, z] = projectEgypt(c.lon, c.lat);
      const y = getEgyptElevation(c.lon, c.lat);
      const height = c.isHero ? 1.65 : 0.45 + c.weight * 0.95;
      const mat = new THREE.ShaderMaterial({
        vertexShader: PILLAR_VERTEX,
        fragmentShader: PILLAR_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uColor: { value: new THREE.Color(c.isHero ? '#F4B266' : '#62C0BE') },
          uOpacity: { value: c.isHero ? 0.52 : 0.34 },
        },
      });
      return { ...c, x, y, z, height, mat };
    });
  }, []);

  // 4 curved light beams launching from Hero Maadi node
  const beams = useMemo(() => {
    const start = new THREE.Vector3(heroPos[0], heroPos[1] + 0.04, heroPos[2]);
    return BEAM_OFFSETS.map((b) => {
      const end = new THREE.Vector3(
        heroPos[0] + b.target[0],
        heroPos[1] + b.target[1],
        heroPos[2] + b.target[2]
      );
      const mid = new THREE.Vector3(
        start.x + b.target[0] * 0.42,
        start.y + b.target[1] * 0.85 + 0.35,
        start.z + b.target[2] * 0.35
      );
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const geo = new THREE.TubeGeometry(curve, 40, 0.024, 8, false);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(b.color).multiplyScalar(2.4),
        transparent: true,
        opacity: 0,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      return { geo, mat, start: b.start, end: b.end, totalIndices: geo.index ? geo.index.count : 0 };
    });
  }, [heroPos]);

  useEffect(() => {
    return () => {
      mapBuffers.geometry.dispose();
      mapBuffers.outlineMain.dispose();
      mapBuffers.outlineSinai.dispose();
      mapBuffers.nileGeo.dispose();
      particleMaterial.dispose();
      lineObjects.borderMat.dispose();
      lineObjects.nileMat.dispose();
      cityPillars.forEach((p) => p.mat.dispose());
      beams.forEach((b) => {
        b.geo.dispose();
        b.mat.dispose();
      });
    };
  }, [mapBuffers, particleMaterial, lineObjects, cityPillars, beams]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const p = Math.max(0, Math.min(1, progressRef.current));

    // Story timeline phases (0 -> 1)
    const scanP = SMOOTH(0.10, 0.56, p);
    const heroIgnite = SMOOTH(0.36, 0.58, p);
    const camFly = SMOOTH(0.46, 0.78, p);
    const focusDim = SMOOTH(0.50, 0.80, p);

    particleMaterial.uniforms.uTime.value = t;
    particleMaterial.uniforms.uScanProgress.value = scanP;
    particleMaterial.uniforms.uMergeGlobal.value = SMOOTH(0.42, 0.62, p);
    particleMaterial.uniforms.uHeroIgnite.value = heroIgnite;
    particleMaterial.uniforms.uFocusDim.value = focusDim;

    // Fade borders slightly as camera focuses closely on Maadi
    lineObjects.borderMat.opacity = THREE.MathUtils.lerp(0.32, 0.08, focusDim);
    lineObjects.nileMat.opacity = THREE.MathUtils.lerp(0.58, 0.22, focusDim);

    // Sweeping scan beam plane across Egypt (North -> South: -4.7 .. +4.8)
    const scanZ = -4.7 + scanP * 9.5;
    const scanAlpha = SMOOTH(0.08, 0.16, p) * (1 - SMOOTH(0.52, 0.62, p));
    if (scanBeamRef.current) {
      scanBeamRef.current.position.z = scanZ;
      scanBeamRef.current.visible = scanAlpha > 0.01;
      (scanBeamRef.current.material as THREE.MeshBasicMaterial).opacity = scanAlpha * 0.26;
    }
    if (scanLineRef.current) {
      scanLineRef.current.position.z = scanZ;
      scanLineRef.current.visible = scanAlpha > 0.01;
      (scanLineRef.current.material as THREE.MeshBasicMaterial).opacity = scanAlpha * 0.92;
    }

    // Hero beacon & pulse rings at Maadi
    if (heroBeaconRef.current) {
      const pulse = 1 + Math.sin(t * 3.2) * 0.16;
      const s = Math.max(0.001, heroIgnite * 1.15 * pulse);
      heroBeaconRef.current.scale.setScalar(s);
      heroBeaconRef.current.visible = heroIgnite > 0.02;
    }
    if (heroHaloRef.current) {
      heroHaloRef.current.scale.setScalar(Math.max(0.001, heroIgnite * (1.8 + Math.sin(t * 2.2) * 0.3)));
      (heroHaloRef.current.material as THREE.MeshBasicMaterial).opacity = heroIgnite * 0.28;
      heroHaloRef.current.visible = heroIgnite > 0.02;
    }
    if (pulseRing1Ref.current) {
      const phase1 = (t * 0.55) % 1;
      pulseRing1Ref.current.scale.setScalar(0.3 + phase1 * 3.0);
      (pulseRing1Ref.current.material as THREE.MeshBasicMaterial).opacity = heroIgnite * (1 - phase1) * 0.65;
      pulseRing1Ref.current.visible = heroIgnite > 0.05;
    }
    if (pulseRing2Ref.current) {
      const phase2 = ((t * 0.55) + 0.5) % 1;
      pulseRing2Ref.current.scale.setScalar(0.3 + phase2 * 3.0);
      (pulseRing2Ref.current.material as THREE.MeshBasicMaterial).opacity = heroIgnite * (1 - phase2) * 0.55;
      pulseRing2Ref.current.visible = heroIgnite > 0.05;
    }

    // Dim non-hero city pillars during zoom-in, boost hero pillar
    cityPillars.forEach((c) => {
      if (c.isHero) {
        c.mat.uniforms.uOpacity.value = 0.28 + heroIgnite * 0.68;
      } else {
        c.mat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.34, 0.07, focusDim);
      }
    });

    // Animate 4 curved light beams sequentially into the emerging score card
    beams.forEach((b, idx) => {
      const mesh = beamMeshesRef.current[idx];
      if (!mesh) return;
      const drawT = SMOOTH(b.start, b.end, p);
      b.geo.setDrawRange(0, Math.floor(b.totalIndices * drawT));
      b.mat.opacity = drawT * 0.92;
      mesh.visible = drawT > 0.01;
    });

    // Camera choreography:
    // Stage 0-1: Wide angled establishing view framing Egypt cleanly on the lower-left (open dark space for headline!)
    // Stage 2: Scan sweeps N->S while duplicates merge; gentle push toward Delta & Cairo
    // Stage 3-4: Hero #F4B266 ignites in Maadi -> camera dives down right beside it, beams launch toward card!
    const isDesktop = size.width >= 1024;
    const wideAngleX = (isDesktop ? 0.95 : -0.6) + Math.sin(p * Math.PI * 0.65) * 1.4 + pointerRef.current.x * 0.35;
    const wideAngleY = (isDesktop ? 5.9 : 6.4) - SMOOTH(0.1, 0.46, p) * 1.0 - pointerRef.current.y * 0.2;
    const wideAngleZ = (isDesktop ? 9.8 : 11.4) - SMOOTH(0.1, 0.46, p) * 1.8;

    const closeX = heroPos[0] + (isDesktop ? -0.68 : 0.0) + pointerRef.current.x * 0.12;
    const closeY = heroPos[1] + (isDesktop ? 1.32 : 1.95) - pointerRef.current.y * 0.08;
    const closeZ = heroPos[2] + (isDesktop ? 2.95 : 3.45);

    desiredCamPos.set(
      THREE.MathUtils.lerp(wideAngleX, closeX, camFly),
      THREE.MathUtils.lerp(wideAngleY, closeY, camFly),
      THREE.MathUtils.lerp(wideAngleZ, closeZ, camFly)
    );

    const wideLookX = isDesktop ? 1.35 : 0.3;
    const wideLookY = isDesktop ? 0.55 : 0.2;
    const wideLookZ = isDesktop ? -1.45 : -0.9;
    const closeLookX = heroPos[0] + (isDesktop ? -0.55 : 0.0);
    const closeLookY = heroPos[1] + 0.42;
    const closeLookZ = heroPos[2];

    desiredLook.set(
      THREE.MathUtils.lerp(wideLookX, closeLookX, camFly),
      THREE.MathUtils.lerp(wideLookY, closeLookY, camFly),
      THREE.MathUtils.lerp(wideLookZ, closeLookZ, camFly)
    );

    camera.position.lerp(desiredCamPos, Math.min(1, dt * 6.5));
    lookTargetRef.current.lerp(desiredLook, Math.min(1, dt * 6.8));
    camera.lookAt(lookTargetRef.current);
  });

  return (
    <>
      <color attach="background" args={['#061312']} />
      <fog attach="fog" args={['#061312', 11, 24]} />

      {/* Subtle ambient deep sea floor grid for geographic orientation */}
      <gridHelper
        args={[22, 22, '#0E2F2E', '#091A19']}
        position={[0, -0.02, 0]}
      />

      {/* Real Egypt outline + Nile River line */}
      <primitive object={lineObjects.mainLine} />
      <primitive object={lineObjects.sinaiLine} />
      <primitive object={lineObjects.nileLine} />

      {/* 44k (desktop) / 10k (mobile) GPU Particle Map */}
      <points geometry={mapBuffers.geometry} material={particleMaterial} frustumCulled={false} />

      {/* Sweeping Scan Beam */}
      <mesh ref={scanBeamRef} rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.16, -4.7]}>
        <planeGeometry args={[12.5, 1.1]} />
        <meshBasicMaterial
          color="#62C0BE"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={scanLineRef} position={[0.4, 0.18, -4.7]}>
        <boxGeometry args={[12.5, 0.025, 0.045]} />
        <meshBasicMaterial
          color={[1.0, 2.2, 2.2]}
          transparent
          opacity={0}
          toneMapped={false}
        />
      </mesh>

      {/* City Light Pillars */}
      <group ref={pillarsGroupRef}>
        {cityPillars.map((c) => (
          <group key={c.id} position={[c.x, c.y, c.z]}>
            <mesh position={[0, c.height / 2, 0]}>
              <cylinderGeometry args={[c.isHero ? 0.022 : 0.015, c.isHero ? 0.045 : 0.032, c.height, 12, 1, true]} />
              <primitive object={c.mat} attach="material" />
            </mesh>
            {/* Tiny base node dot */}
            <mesh position={[0, 0.03, 0]}>
              <sphereGeometry args={[c.isHero ? 0.045 : 0.032, 12, 12]} />
              <meshBasicMaterial
                color={c.isHero ? '#F4B266' : '#CBF5F4'}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Hero #F4B266 Ignited Node & Expanding Rings */}
      <group position={heroPos}>
        <mesh ref={heroBeaconRef}>
          <sphereGeometry args={[0.085, 24, 24]} />
          <meshBasicMaterial color={[2.4, 1.55, 0.72]} toneMapped={false} />
        </mesh>
        <mesh ref={heroHaloRef}>
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshBasicMaterial
            color="#F4B266"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={pulseRing1Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[0.15, 0.175, 48]} />
          <meshBasicMaterial
            color={[1.9, 1.25, 0.55]}
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={pulseRing2Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[0.15, 0.175, 48]} />
          <meshBasicMaterial
            color="#F4B266"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* 4 Curved 3D Light Beams launching from Hero Node to Lead Card */}
      <group>
        {beams.map((b, i) => (
          <mesh
            key={i}
            ref={(el) => {
              beamMeshesRef.current[i] = el;
            }}
            geometry={b.geo}
            material={b.mat}
          />
        ))}
      </group>

      {/* Selective Bloom + half-res subtle Desktop DepthOfField + Cinema Vignette */}
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.82}
          intensity={isMobile ? 0.48 : 0.65}
          radius={0.58}
        />
        {!isMobile ? (
          <DepthOfField
            focusDistance={0.075}
            focalLength={0.05}
            bokehScale={1.4}
            resolutionScale={0.5}
          />
        ) : (
          <></>
        )}
        <Vignette eskil={false} offset={0.28} darkness={0.55} />
      </EffectComposer>
    </>
  );
};

export function EgyptScene({ progressRef, isMobile, isActive }: EgyptSceneProps) {
  return (
    <Canvas
      dpr={[1, isMobile ? 1.4 : 1.5]}
      camera={{ position: [0.95, 5.9, 9.8], fov: 42, near: 0.1, far: 45 }}
      frameloop={isActive ? 'always' : 'demand'}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      style={{ width: '100%', height: '100%' }}
    >
      <InnerEgyptWorld progressRef={progressRef} isMobile={isMobile} />
    </Canvas>
  );
}

export default EgyptScene;

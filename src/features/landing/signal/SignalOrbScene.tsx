'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildSignalAttributes } from './SignalGeometry';
import { SIGNAL_VERTEX_SHADER, SIGNAL_FRAGMENT_SHADER } from './SignalShader';

export interface SignalMorphState {
  noise: number;
  merge: number;
  ring: number;
}

interface ParticleFieldProps {
  particleCount: number;
  isRtl: boolean;
  morphRef: React.MutableRefObject<SignalMorphState>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isActiveRef: React.MutableRefObject<boolean>;
}

const ParticleField: React.FC<ParticleFieldProps> = ({
  particleCount,
  isRtl,
  morphRef,
  pointerRef,
  isActiveRef,
}) => {
  const { gl, size } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const warmArcRef = useRef<THREE.Mesh>(null);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));

  const geometry = useMemo(() => {
    const attrs = buildSignalAttributes(particleCount);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(attrs.positions, 3));
    geo.setAttribute('aNoise', new THREE.BufferAttribute(attrs.noise, 3));
    geo.setAttribute('aMerge', new THREE.BufferAttribute(attrs.merge, 3));
    geo.setAttribute('aRing', new THREE.BufferAttribute(attrs.ring, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(attrs.seeds, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(attrs.sizes, 1));
    return geo;
  }, [particleCount]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: SIGNAL_VERTEX_SHADER,
      fragmentShader: SIGNAL_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.5) },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPointerStrength: { value: 1.0 },
        uMorphNoise: { value: 0 },
        uMorphMerge: { value: 0 },
        uMorphRing: { value: 0 },
        uColorDeep: { value: new THREE.Color('#1D5857') },
        uColorPrimary: { value: new THREE.Color('#62C0BE') },
        uColorLight: { value: new THREE.Color('#CBF5F4') },
        uColorHot: { value: new THREE.Color('#F4B266') },
      },
    });
  }, [gl]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  // Offset orb cleanly inside viewport away from headline (RTL-aware)
  const isDesktop = size.width >= 1024;
  const targetX = isDesktop ? (isRtl ? -1.85 : 1.85) : 0;
  const targetY = isDesktop ? 0.18 : 0.65;
  const targetScale = isDesktop ? 0.92 : 0.62;

  useFrame((state, delta) => {
    if (!isActiveRef.current) return;
    const dt = Math.min(delta, 0.05);

    material.uniforms.uTime.value = state.clock.getElapsedTime();
    material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 1.5);

    smoothPointer.current.x = THREE.MathUtils.lerp(
      smoothPointer.current.x,
      pointerRef.current.x,
      dt * 4.2
    );
    smoothPointer.current.y = THREE.MathUtils.lerp(
      smoothPointer.current.y,
      pointerRef.current.y,
      dt * 4.2
    );
    material.uniforms.uPointer.value.copy(smoothPointer.current);

    // Morph uniform damping (Phase 3 ScrollTrigger updates morphRef)
    material.uniforms.uMorphNoise.value = THREE.MathUtils.lerp(
      material.uniforms.uMorphNoise.value,
      morphRef.current.noise,
      dt * 6
    );
    material.uniforms.uMorphMerge.value = THREE.MathUtils.lerp(
      material.uniforms.uMorphMerge.value,
      morphRef.current.merge,
      dt * 6
    );
    material.uniforms.uMorphRing.value = THREE.MathUtils.lerp(
      material.uniforms.uMorphRing.value,
      morphRef.current.ring,
      dt * 6
    );

    if (groupRef.current) {
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        targetX,
        dt * 4
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetY,
        dt * 4
      );
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 4)
      );
    }

    // Subtle Solenne-inspired orbital glass ring turning gently toward cursor
    if (ringRef.current) {
      ringRef.current.rotation.x = THREE.MathUtils.lerp(
        ringRef.current.rotation.x,
        Math.PI * 0.42 + smoothPointer.current.y * 0.25,
        dt * 3
      );
      ringRef.current.rotation.y = THREE.MathUtils.lerp(
        ringRef.current.rotation.y,
        smoothPointer.current.x * 0.35 + state.clock.getElapsedTime() * 0.12,
        dt * 3
      );
    }

    if (warmArcRef.current) {
      warmArcRef.current.rotation.z = -state.clock.getElapsedTime() * 0.22;
      warmArcRef.current.rotation.x = Math.PI * 0.38 - smoothPointer.current.y * 0.2;
    }
  });

  return (
    <group ref={groupRef} position={[targetX, targetY, 0]} scale={targetScale}>
      <points geometry={geometry} material={material} frustumCulled={false} />

      {/* Delicate Solenne-inspired inner frosted core glow (teal, no Spline!) */}
      <mesh>
        <sphereGeometry args={[0.58, 32, 32]} />
        <meshBasicMaterial color="#1D5857" transparent opacity={0.14} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.24, 24, 24]} />
        <meshBasicMaterial color="#62C0BE" transparent opacity={0.22} />
      </mesh>

      {/* Delicate Solenne-inspired orbital ring (pure teal) */}
      <mesh ref={ringRef} rotation={[Math.PI * 0.42, 0, 0]}>
        <torusGeometry args={[2.32, 0.013, 16, 128]} />
        <meshBasicMaterial color="#62C0BE" transparent opacity={0.34} />
      </mesh>

      {/* Whisper-thin secondary warm HOT arc (#F4B266) */}
      <mesh ref={warmArcRef} rotation={[Math.PI * 0.38, 0.2, 0]}>
        <torusGeometry args={[2.02, 0.012, 12, 96, Math.PI * 0.42]} />
        <meshBasicMaterial color="#F4B266" transparent opacity={0.55} />
      </mesh>
    </group>
  );
};

export interface SignalOrbSceneProps {
  particleCount: number;
  isRtl: boolean;
  morphRef: React.MutableRefObject<SignalMorphState>;
  isActive: boolean;
}

export function SignalOrbScene({
  particleCount,
  isRtl,
  morphRef,
  isActive,
}: SignalOrbSceneProps) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 7.6], fov: 46, near: 0.1, far: 40 }}
      frameloop={isActive ? 'always' : 'demand'}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
        depth: false,
      }}
      style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
    >
      <ParticleField
        particleCount={particleCount}
        isRtl={isRtl}
        morphRef={morphRef}
        pointerRef={pointerRef}
        isActiveRef={isActiveRef}
      />
    </Canvas>
  );
}
export default SignalOrbScene;

import { Float, Stars } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useFrame } from '@react-three/fiber';
import React from 'react';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

function CameraRig({ started, letterOpen }) {
  const target = useMemo(() => new THREE.Vector3(0, 1.2, 0), []);

  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime;
    const radius = started ? 5.2 : 7.7;
    const height = letterOpen ? 2.9 : started ? 2.25 : 2.55;
    const speed = started ? 0.17 : 0.06;

    const desired = new THREE.Vector3(
      Math.sin(t * speed) * radius,
      height + Math.sin(t * 0.45) * 0.18,
      Math.cos(t * speed) * radius,
    );

    camera.position.lerp(desired, 0.025);
    camera.lookAt(target);
  });

  return null;
}

function Lights() {
  return (
    <>
      <color attach="background" args={['#160d18']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 3]} intensity={2.2} color="#ffe2a8" />
      <pointLight position={[-3, 2.2, 2]} intensity={4.5} color="#ff8fb8" />
      <pointLight position={[3, 1.2, -2]} intensity={2.5} color="#8ee7ff" />
      <fog attach="fog" args={['#160d18', 7, 16]} />
    </>
  );
}

function Petal({ color, index, started }) {
  const ref = useRef();
  const angle = (index / 8) * Math.PI * 2;

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const appear = started ? 1 : 0.22;
    const pulse = Math.sin(clock.elapsedTime * 1.6 + index) * 0.04;
    ref.current.scale.set(0.42 + pulse, 0.16 + pulse * 0.3, 0.08);
    ref.current.position.x = Math.cos(angle) * appear * 0.38;
    ref.current.position.z = Math.sin(angle) * appear * 0.38;
  });

  return (
    <mesh
      ref={ref}
      position={[Math.cos(angle) * 0.38, 1.15, Math.sin(angle) * 0.38]}
      rotation={[0.35, -angle, 0.2]}
    >
      <sphereGeometry args={[1, 24, 12]} />
      <meshStandardMaterial
        color={color}
        roughness={0.42}
        metalness={0.04}
        emissive={color}
        emissiveIntensity={0.08}
      />
    </mesh>
  );
}

function Flower({ position, scale = 1, color = '#ff7aa8', started, delay = 0 }) {
  const group = useRef();

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = Math.max(0, Math.min(1, (clock.elapsedTime - delay) / 1.6));
    const eased = t * t * (3 - 2 * t);
    const bloom = started ? eased : 0.16;

    group.current.scale.setScalar(scale * bloom);
    group.current.rotation.y = Math.sin(clock.elapsedTime * 0.7 + delay) * 0.08;
  });

  return (
    <group ref={group} position={position}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.035, 0.055, 1.12, 12]} />
        <meshStandardMaterial color="#62c36f" roughness={0.68} />
      </mesh>
      <mesh position={[0.16, 0.52, 0]} rotation={[0.3, 0, -0.85]}>
        <sphereGeometry args={[0.18, 16, 8]} />
        <meshStandardMaterial color="#5bbd68" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <sphereGeometry args={[0.16, 24, 16]} />
        <meshStandardMaterial color="#ffd166" emissive="#ffbd4a" emissiveIntensity={0.25} />
      </mesh>
      {Array.from({ length: 8 }).map((_, index) => (
        <Petal key={index} color={color} index={index} started={started} />
      ))}
    </group>
  );
}

function FlowerGarden({ started }) {
  const flowers = [
    { position: [-1.8, -1.1, 0.3], scale: 1.22, color: '#ff7aa8', delay: 0 },
    { position: [-0.7, -1.1, -0.45], scale: 0.98, color: '#ffd166', delay: 0.18 },
    { position: [0.45, -1.1, 0.15], scale: 1.36, color: '#ffb3c7', delay: 0.34 },
    { position: [1.45, -1.1, -0.25], scale: 1.06, color: '#f7f0ff', delay: 0.52 },
    { position: [2.15, -1.1, 0.65], scale: 0.82, color: '#ff8fab', delay: 0.72 },
    { position: [-2.35, -1.1, -0.7], scale: 0.88, color: '#f9dc5c', delay: 0.88 },
  ];

  return (
    <Float speed={1.3} rotationIntensity={0.08} floatIntensity={0.16}>
      <group>
        {flowers.map((flower) => (
          <Flower key={flower.position.join(',')} {...flower} started={started} />
        ))}
      </group>
    </Float>
  );
}

function MagicParticles({ started, letterOpen }) {
  const ref = useRef();
  const particleCount = 900;
  const positions = useMemo(() => {
    const data = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      data[i * 3] = (Math.random() - 0.5) * 9;
      data[i * 3 + 1] = Math.random() * 5 - 1.7;
      data[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return data;
  }, []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.elapsedTime * 0.035;
    ref.current.material.opacity = THREE.MathUtils.lerp(
      ref.current.material.opacity,
      started ? (letterOpen ? 0.85 : 0.58) : 0.18,
      0.025,
    );
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#ffe7a6"
        transparent
        opacity={0.22}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function FloatingWish({ started }) {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.7) * 0.22;
    ref.current.position.y = 1.5 + Math.sin(clock.elapsedTime * 0.9) * 0.12;
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, started ? 1 : 0.05, 0.04));
  });

  return (
    <group ref={ref} position={[0, 1.5, -0.65]}>
      <mesh>
        <boxGeometry args={[1.75, 1.08, 0.06]} />
        <meshStandardMaterial
          color="#fff3df"
          roughness={0.5}
          emissive="#ffb3c7"
          emissiveIntensity={0.08}
        />
      </mesh>
      <mesh position={[0, 0.16, 0.041]}>
        <boxGeometry args={[1.22, 0.06, 0.025]} />
        <meshStandardMaterial color="#dd6f8f" />
      </mesh>
      <mesh position={[0, -0.04, 0.041]}>
        <boxGeometry args={[1.38, 0.045, 0.025]} />
        <meshStandardMaterial color="#e9b7a4" />
      </mesh>
      <mesh position={[0, -0.22, 0.041]}>
        <boxGeometry args={[0.92, 0.045, 0.025]} />
        <meshStandardMaterial color="#e9b7a4" />
      </mesh>
    </group>
  );
}

function Ground() {
  return (
    <mesh position={[0, -1.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[5.2, 96]} />
      <meshStandardMaterial color="#241526" roughness={0.88} metalness={0.04} />
    </mesh>
  );
}

export function Scene({ uiState }) {
  return (
    <>
      <Lights />
      <CameraRig started={uiState.started} letterOpen={uiState.letterOpen} />
      <Stars radius={80} depth={32} count={1600} factor={4} saturation={0.4} fade speed={0.35} />
      <Ground />
      <FlowerGarden started={uiState.started} />
      <FloatingWish started={uiState.started} />
      <MagicParticles started={uiState.started} letterOpen={uiState.letterOpen} />
      <EffectComposer>
        <Bloom intensity={0.55} luminanceThreshold={0.25} luminanceSmoothing={0.4} />
        <Vignette eskil={false} offset={0.24} darkness={0.72} />
      </EffectComposer>
    </>
  );
}

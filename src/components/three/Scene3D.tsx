'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Float,
  Environment,
  MeshDistortMaterial,
  MeshWobbleMaterial,
  Sphere,
  Torus,
  Trail,
  Sparkles,
  MeshTransmissionMaterial,
  Icosahedron,
  Octahedron,
  Dodecahedron,
  useHelper,
} from '@react-three/drei';
import { Suspense, useRef, useMemo, useState } from 'react';
import * as THREE from 'three';

// Animated floating crystal
function Crystal({ position, scale = 1, color = "#a91d4a", speed = 1 }: {
  position: [number, number, number];
  scale?: number;
  color?: string;
  speed?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.3 * speed;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5 * speed;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * speed) * 0.3;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <Octahedron
        ref={meshRef}
        args={[0.5]}
        position={position}
        scale={scale}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 0.8 : 0.4}
          metalness={0.9}
          roughness={0.1}
          transparent
          opacity={0.9}
        />
      </Octahedron>
    </Float>
  );
}

// Glowing orb with pulsing effect
function GlowingOrb({ position, size = 1, color = "#800020" }: {
  position: [number, number, number];
  size?: number;
  color?: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      meshRef.current.scale.setScalar(size * scale);
    }
    if (glowRef.current) {
      const material = glowRef.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0} floatIntensity={2}>
      <group position={position}>
        {/* Core */}
        <Sphere ref={meshRef} args={[0.3, 32, 32]}>
          <MeshDistortMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.5}
            distort={0.3}
            speed={3}
            metalness={0.8}
            roughness={0.2}
          />
        </Sphere>
        {/* Glow */}
        <Sphere ref={glowRef} args={[0.5, 32, 32]}>
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.3}
            side={THREE.BackSide}
          />
        </Sphere>
      </group>
    </Float>
  );
}

// Animated torus knot
function AnimatedTorusKnot({ position, color = "#a91d4a" }: {
  position: [number, number, number];
  color?: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.3;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.3} floatIntensity={0.5}>
      <mesh ref={meshRef} position={position}>
        <torusKnotGeometry args={[0.6, 0.2, 128, 16]} />
        <MeshWobbleMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.2}
          metalness={0.7}
          roughness={0.3}
          factor={0.3}
          speed={2}
        />
      </mesh>
    </Float>
  );
}

// Particle ring
function ParticleRing({ radius = 3, count = 50, color = "#ffffff" }: {
  radius?: number;
  count?: number;
  color?: string;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const particles = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      items.push({
        position: [
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 0.5,
          Math.sin(angle) * radius
        ] as [number, number, number],
        scale: 0.03 + Math.random() * 0.05,
        speed: 0.5 + Math.random() * 1
      });
    }
    return items;
  }, [radius, count]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {particles.map((particle, i) => (
        <mesh key={i} position={particle.position}>
          <sphereGeometry args={[particle.scale, 8, 8]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

// 3D Data visualization bars
function DataVisualization({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const bars = useRef<THREE.Mesh[]>([]);
  const barData = [
    { height: 1.5, color: '#800020' },
    { height: 2.2, color: '#a91d4a' },
    { height: 1.8, color: '#c9265a' },
    { height: 2.8, color: '#800020' },
    { height: 1.4, color: '#a91d4a' },
    { height: 2.0, color: '#c9265a' },
    { height: 2.4, color: '#800020' },
  ];

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
    }
    bars.current.forEach((bar, i) => {
      if (bar) {
        const targetHeight = barData[i].height + Math.sin(state.clock.elapsedTime * 2 + i * 0.5) * 0.4;
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, targetHeight, 0.05);
        bar.position.y = bar.scale.y / 2;
      }
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {barData.map((bar, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) bars.current[i] = el; }}
          position={[i * 0.4 - (barData.length * 0.4) / 2, 0.75, 0]}
        >
          <boxGeometry args={[0.25, 1, 0.25]} />
          <meshStandardMaterial
            color={bar.color}
            emissive={bar.color}
            emissiveIntensity={0.2}
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
      ))}
      {/* Base platform */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[barData.length * 0.45, 0.1, 0.5]} />
        <meshStandardMaterial
          color="#ffffff"
          transparent
          opacity={0.2}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
    </group>
  );
}

// DNA Helix
function DNAHelix({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });

  const spheres = useMemo(() => {
    const items = [];
    for (let i = 0; i < 30; i++) {
      const t = i * 0.25;
      items.push({
        position1: [Math.cos(t) * 0.4, t * 0.15 - 1.5, Math.sin(t) * 0.4] as [number, number, number],
        position2: [Math.cos(t + Math.PI) * 0.4, t * 0.15 - 1.5, Math.sin(t + Math.PI) * 0.4] as [number, number, number],
        color: i % 2 === 0 ? '#800020' : '#a91d4a'
      });
    }
    return items;
  }, []);

  return (
    <group ref={groupRef} position={position}>
      {spheres.map((item, i) => (
        <group key={i}>
          <mesh position={item.position1}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial
              color={item.color}
              emissive={item.color}
              emissiveIntensity={0.4}
              metalness={0.8}
            />
          </mesh>
          <mesh position={item.position2}>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial
              color={item.color}
              emissive={item.color}
              emissiveIntensity={0.4}
              metalness={0.8}
            />
          </mesh>
          {/* Connecting line */}
          {i % 3 === 0 && (
            <mesh position={[0, item.position1[1], 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.8, 8]} />
              <meshStandardMaterial
                color="#ffffff"
                transparent
                opacity={0.3}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

// Orbiting satellite
function OrbitingSatellite({ radius = 4, speed = 1, color = "#a91d4a", size = 0.15 }: {
  radius?: number;
  speed?: number;
  color?: string;
  size?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime * speed;
      meshRef.current.position.x = Math.cos(t) * radius;
      meshRef.current.position.z = Math.sin(t) * radius;
      meshRef.current.position.y = Math.sin(t * 2) * 0.5;
      meshRef.current.rotation.x += 0.02;
      meshRef.current.rotation.y += 0.02;
    }
  });

  return (
    <Trail
      width={0.8}
      length={10}
      color={color}
      attenuation={(t) => t * t}
    >
      <Icosahedron ref={meshRef} args={[size]}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.8}
          metalness={0.9}
          roughness={0.1}
        />
      </Icosahedron>
    </Trail>
  );
}

// Floating book/document shape
function FloatingDocument({ position, rotation = [0, 0, 0] }: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.2;
      meshRef.current.rotation.y = rotation[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={1}>
      <group ref={meshRef} position={position} rotation={rotation as any}>
        {/* Document */}
        <mesh>
          <boxGeometry args={[0.4, 0.5, 0.02]} />
          <meshStandardMaterial
            color="#ffffff"
            metalness={0.3}
            roughness={0.7}
            transparent
            opacity={0.9}
          />
        </mesh>
        {/* Lines on document */}
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.15 - i * 0.1, 0.015]}>
            <boxGeometry args={[0.3, 0.02, 0.005]} />
            <meshStandardMaterial color="#800020" transparent opacity={0.5} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

// Main glass sphere
function GlassSphere({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.1;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.15;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.2} floatIntensity={0.5}>
      <Sphere ref={meshRef} args={[2, 64, 64]} position={position}>
        <MeshDistortMaterial
          color="#a91d4a"
          emissive="#800020"
          emissiveIntensity={0.15}
          distort={0.25}
          speed={1.5}
          metalness={0.9}
          roughness={0.1}
          transparent
          opacity={0.7}
        />
      </Sphere>
    </Float>
  );
}

// Wireframe sphere
function WireframeSphere({ position, radius = 3 }: {
  position: [number, number, number];
  radius?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.05;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <icosahedronGeometry args={[radius, 1]} />
      <meshBasicMaterial
        color="#a91d4a"
        wireframe
        transparent
        opacity={0.15}
      />
    </mesh>
  );
}

// Floating particles cluster
function ParticleCluster({ position, count = 20 }: {
  position: [number, number, number];
  count?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const particles = useMemo(() => {
    return Array.from({ length: count }, () => ({
      position: [
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      ] as [number, number, number],
      scale: 0.02 + Math.random() * 0.04,
      speed: 0.5 + Math.random() * 1,
      color: Math.random() > 0.5 ? '#800020' : '#ffffff'
    }));
  }, [count]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {particles.map((particle, i) => (
        <mesh key={i} position={particle.position}>
          <sphereGeometry args={[particle.scale, 8, 8]} />
          <meshStandardMaterial
            color={particle.color}
            emissive={particle.color}
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

function SceneContent() {
  const { viewport } = useThree();
  const scale = Math.min(viewport.width / 12, 1);

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={2} color="#ffffff" />
      <pointLight position={[-10, -10, -10]} intensity={1} color="#a91d4a" />
      <spotLight
        position={[0, 15, 5]}
        angle={0.4}
        penumbra={1}
        intensity={1.5}
        color="#ffffff"
        castShadow
      />
      <pointLight position={[5, 5, 5]} intensity={0.8} color="#800020" />
      <pointLight position={[-5, -5, -5]} intensity={0.5} color="#c9265a" />

      {/* Background wireframe */}
      <WireframeSphere position={[0, 0, -5]} radius={8} />

      {/* Main central sphere */}
      <GlassSphere position={[0, 0, -3]} />

      {/* Data visualization */}
      <DataVisualization position={[-4 * scale, -1, 1]} />

      {/* DNA Helix */}
      <DNAHelix position={[4 * scale, 0, 0]} />

      {/* Crystals */}
      <Crystal position={[-3 * scale, 2, -1]} scale={0.8} color="#800020" speed={0.8} />
      <Crystal position={[3.5 * scale, -1.5, 0]} scale={0.6} color="#a91d4a" speed={1.2} />
      <Crystal position={[-2 * scale, -2, 1]} scale={0.5} color="#c9265a" speed={1} />
      <Crystal position={[2 * scale, 2.5, -2]} scale={0.7} color="#800020" speed={0.9} />

      {/* Glowing orbs */}
      <GlowingOrb position={[-4.5 * scale, 1, -2]} size={0.8} color="#800020" />
      <GlowingOrb position={[4.5 * scale, -0.5, -1]} size={0.6} color="#a91d4a" />
      <GlowingOrb position={[0, 3, -2]} size={0.5} color="#c9265a" />

      {/* Torus knot */}
      <AnimatedTorusKnot position={[-3 * scale, -2.5, -2]} color="#a91d4a" />

      {/* Particle rings */}
      <ParticleRing radius={5} count={60} color="#ffffff" />
      <ParticleRing radius={3.5} count={40} color="#a91d4a" />

      {/* Orbiting satellites */}
      <OrbitingSatellite radius={5} speed={0.4} color="#800020" size={0.12} />
      <OrbitingSatellite radius={4} speed={0.6} color="#a91d4a" size={0.1} />
      <OrbitingSatellite radius={6} speed={0.25} color="#c9265a" size={0.08} />

      {/* Floating documents */}
      <FloatingDocument position={[5 * scale, 1.5, 0]} rotation={[0, -0.3, 0.1]} />
      <FloatingDocument position={[-5 * scale, -1, 1]} rotation={[0, 0.4, -0.1]} />
      <FloatingDocument position={[3 * scale, -2.5, 2]} rotation={[0.1, -0.2, 0]} />

      {/* Particle clusters */}
      <ParticleCluster position={[-2 * scale, 3, -1]} count={25} />
      <ParticleCluster position={[2 * scale, -3, 0]} count={20} />
      <ParticleCluster position={[0, 0, 3]} count={15} />

      {/* Sparkles throughout */}
      <Sparkles
        count={150}
        scale={15}
        size={3}
        speed={0.3}
        color="#ffffff"
        opacity={0.8}
      />
      <Sparkles
        count={80}
        scale={12}
        size={4}
        speed={0.4}
        color="#a91d4a"
        opacity={0.5}
      />
      <Sparkles
        count={50}
        scale={10}
        size={5}
        speed={0.2}
        color="#800020"
        opacity={0.4}
      />

      {/* Environment for reflections */}
      <Environment preset="night" />
    </>
  );
}

export default function Scene3D() {
  return (
    <div className="absolute inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 45 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}

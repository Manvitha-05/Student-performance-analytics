'use client';

import { Canvas } from '@react-three/fiber';
import { Float, Environment } from '@react-three/drei';
import { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function AnimatedGraph() {
  const groupRef = useRef<THREE.Group>(null);
  const barsRef = useRef<THREE.Mesh[]>([]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
    barsRef.current.forEach((bar, i) => {
      if (bar) {
        const baseHeight = 0.5 + (i * 0.3);
        bar.scale.y = baseHeight + Math.sin(state.clock.elapsedTime * 2 + i) * 0.2;
        bar.position.y = bar.scale.y / 2;
      }
    });
  });

  const colors = ['#800020', '#a91d4a', '#10b981', '#f59e0b', '#c9265a'];

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      {colors.map((color, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) barsRef.current[i] = el; }}
          position={[(i - 2) * 0.4, 0.5, 0]}
        >
          <boxGeometry args={[0.25, 1, 0.25]} />
          <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function FloatingIcon({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef} position={position}>
        <octahedronGeometry args={[0.3]} />
        <meshStandardMaterial
          color={color}
          metalness={0.8}
          roughness={0.2}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </mesh>
    </Float>
  );
}

function SceneContent() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={0.8} color="#ffffff" />
      <pointLight position={[-5, -5, 5]} intensity={0.4} color="#800020" />

      <AnimatedGraph />

      <FloatingIcon position={[-1.5, 0.8, 0.5]} color="#800020" />
      <FloatingIcon position={[1.5, 0.5, 0.3]} color="#a91d4a" />
      <FloatingIcon position={[0, 1.2, -0.5]} color="#c9265a" />

      <Environment preset="studio" />
    </>
  );
}

export default function DashboardScene() {
  return (
    <div className="w-full h-48">
      <Canvas
        camera={{ position: [0, 1, 4], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}

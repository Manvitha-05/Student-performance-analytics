'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Float,
  Environment,
  MeshDistortMaterial,
  Sphere,
  Trail,
  Sparkles,
  Icosahedron,
  Octahedron,
  Text3D,
  Center,
  PerspectiveCamera,
  OrbitControls,
} from '@react-three/drei';
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
  DepthOfField,
  Noise,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Suspense, useRef, useMemo } from 'react';
import * as THREE from 'three';

// Custom shader material for holographic effect
const HolographicMaterial = ({ color = "#a91d4a" }: { color?: string }) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: 1.5 },
    }),
    [color]
  );

  return (
    <shaderMaterial
      ref={materialRef}
      uniforms={uniforms}
      vertexShader={`
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;
        uniform float uTime;

        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;

          vec3 pos = position;
          pos += normal * sin(uTime * 2.0 + position.y * 3.0) * 0.05;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `}
      fragmentShader={`
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uIntensity;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;

        void main() {
          // Holographic stripes
          float stripes = sin(vPosition.y * 20.0 + uTime * 3.0) * 0.5 + 0.5;

          // Fresnel effect
          vec3 viewDirection = normalize(cameraPosition - vPosition);
          float fresnel = pow(1.0 - abs(dot(viewDirection, vNormal)), 2.5);

          // Color shifting
          vec3 color = uColor;
          color += vec3(sin(uTime + vUv.y * 3.0) * 0.3, cos(uTime + vUv.x * 3.0) * 0.3, sin(uTime * 0.5) * 0.3);

          // Combine effects
          vec3 finalColor = color * (stripes * 0.3 + 0.7) + fresnel * uIntensity;

          gl_FragColor = vec4(finalColor, 0.85 + fresnel * 0.15);
        }
      `}
      transparent
      side={THREE.DoubleSide}
    />
  );
};

// Animated holographic crystal
function HolographicCrystal({ position, scale = 1 }: {
  position: [number, number, number];
  scale?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.4;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.6;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.5) * 0.3;
    }
  });

  return (
    <Float speed={3} rotationIntensity={0.8} floatIntensity={2}>
      <Octahedron ref={meshRef} args={[0.6]} position={position} scale={scale}>
        <HolographicMaterial color="#a91d4a" />
      </Octahedron>
    </Float>
  );
}

// Pulsating energy sphere with custom shader
function EnergySphere({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color('#800020') },
      uColor2: { value: new THREE.Color('#a91d4a') },
      uColor3: { value: new THREE.Color('#ff1744') },
    }),
    []
  );

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={1.5}>
      <Sphere ref={meshRef} args={[1.8, 64, 64]} position={position}>
        <shaderMaterial
          ref={shaderRef}
          uniforms={uniforms}
          vertexShader={`
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vPosition;

            void main() {
              vUv = uv;
              vNormal = normalize(normalMatrix * normal);
              vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform float uTime;
            uniform vec3 uColor1;
            uniform vec3 uColor2;
            uniform vec3 uColor3;
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vPosition;

            float noise(vec3 p) {
              return fract(sin(dot(p, vec3(12.9898, 78.233, 45.543))) * 43758.5453);
            }

            void main() {
              // Create flowing energy patterns
              float pattern1 = sin(vPosition.x * 3.0 + uTime * 2.0) * 0.5 + 0.5;
              float pattern2 = sin(vPosition.y * 4.0 - uTime * 1.5) * 0.5 + 0.5;
              float pattern3 = sin(vPosition.z * 2.0 + uTime) * 0.5 + 0.5;

              // Combine patterns
              float combined = (pattern1 + pattern2 + pattern3) / 3.0;

              // Fresnel for glow
              vec3 viewDirection = normalize(cameraPosition - vPosition);
              float fresnel = pow(1.0 - abs(dot(viewDirection, vNormal)), 3.0);

              // Mix colors based on patterns
              vec3 color = mix(uColor1, uColor2, combined);
              color = mix(color, uColor3, pattern1 * 0.5);

              // Add glow
              color += fresnel * uColor3 * 2.0;

              // Pulsing opacity
              float opacity = 0.6 + sin(uTime * 2.0) * 0.2;

              gl_FragColor = vec4(color, opacity);
            }
          `}
          transparent
          side={THREE.DoubleSide}
        />
      </Sphere>
    </Float>
  );
}

// Advanced data visualization with animation
function AdvancedDataViz({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const bars = useRef<THREE.Mesh[]>([]);

  const barData = useMemo(() => [
    { height: 1.5, color: '#800020', speed: 1.0 },
    { height: 2.2, color: '#a91d4a', speed: 1.2 },
    { height: 1.8, color: '#c9265a', speed: 0.9 },
    { height: 2.8, color: '#800020', speed: 1.3 },
    { height: 1.4, color: '#a91d4a', speed: 1.1 },
    { height: 2.0, color: '#c9265a', speed: 0.8 },
    { height: 2.4, color: '#800020', speed: 1.4 },
    { height: 1.9, color: '#a91d4a', speed: 1.0 },
  ], []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.3;
    }

    bars.current.forEach((bar, i) => {
      if (bar) {
        const data = barData[i];
        const targetHeight = data.height + Math.sin(state.clock.elapsedTime * data.speed + i * 0.8) * 0.5;
        bar.scale.y = THREE.MathUtils.lerp(bar.scale.y, targetHeight, 0.1);
        bar.position.y = bar.scale.y / 2;

        // Pulsing emissive
        const material = bar.material as THREE.MeshStandardMaterial;
        material.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 2.0 + i) * 0.2;
      }
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {barData.map((bar, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) bars.current[i] = el; }}
          position={[i * 0.5 - (barData.length * 0.5) / 2, 0.75, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.3, 1, 0.3]} />
          <meshStandardMaterial
            color={bar.color}
            emissive={bar.color}
            emissiveIntensity={0.3}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      ))}
      {/* Glass platform */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[barData.length * 0.55, 0.15, 0.6]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.3}
          metalness={0.9}
          roughness={0.05}
          transmission={0.9}
          thickness={0.5}
        />
      </mesh>
    </group>
  );
}

// Orbiting particle system with trails
function OrbitingParticleSystem() {
  const groupRef = useRef<THREE.Group>(null);

  const particles = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => ({
      radius: 4 + i * 0.4,
      speed: 0.3 + i * 0.08,
      offset: (i * Math.PI * 2) / 8,
      color: i % 3 === 0 ? '#800020' : i % 3 === 1 ? '#a91d4a' : '#ff1744',
      size: 0.1 + (i % 3) * 0.03,
    }));
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {particles.map((particle, i) => (
        <OrbitingParticle
          key={i}
          radius={particle.radius}
          speed={particle.speed}
          offset={particle.offset}
          color={particle.color}
          size={particle.size}
        />
      ))}
    </group>
  );
}

function OrbitingParticle({ radius, speed, offset, color, size }: {
  radius: number;
  speed: number;
  offset: number;
  color: string;
  size: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.elapsedTime * speed + offset;
      meshRef.current.position.x = Math.cos(t) * radius;
      meshRef.current.position.z = Math.sin(t) * radius;
      meshRef.current.position.y = Math.sin(t * 2) * 0.8;
      meshRef.current.rotation.x += 0.03;
      meshRef.current.rotation.y += 0.02;
    }
  });

  return (
    <Trail
      width={1.2}
      length={12}
      color={color}
      attenuation={(t) => t * t * t}
    >
      <Icosahedron ref={meshRef} args={[size]}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.2}
          metalness={1}
          roughness={0}
        />
      </Icosahedron>
    </Trail>
  );
}

// Wireframe tunnel effect
function WireframeTunnel() {
  const groupRef = useRef<THREE.Group>(null);

  const rings = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => ({
      z: -i * 2 - 5,
      radius: 3 + Math.sin(i * 0.5) * 0.8,
      rotation: (i * Math.PI) / 8,
    }));
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = state.clock.elapsedTime * 0.1;
      groupRef.current.position.z = ((state.clock.elapsedTime * 2) % 30) - 5;
    }
  });

  return (
    <group ref={groupRef}>
      {rings.map((ring, i) => (
        <mesh
          key={i}
          position={[0, 0, ring.z]}
          rotation={[0, 0, ring.rotation]}
        >
          <torusGeometry args={[ring.radius, 0.03, 16, 32]} />
          <meshBasicMaterial
            color="#a91d4a"
            wireframe
            transparent
            opacity={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

// Floating holographic UI elements
function HolographicUIPanel({ position, rotation }: {
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.15;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.8}>
      <group ref={meshRef} position={position} rotation={rotation}>
        {/* Main panel */}
        <mesh>
          <planeGeometry args={[1.2, 0.8]} />
          <meshPhysicalMaterial
            color="#a91d4a"
            emissive="#800020"
            emissiveIntensity={0.4}
            transparent
            opacity={0.6}
            metalness={0.9}
            roughness={0.1}
            transmission={0.3}
            thickness={0.5}
          />
        </mesh>

        {/* Panel border */}
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[1.25, 0.85]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.3}
            wireframe
          />
        </mesh>

        {/* Data lines */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-0.4, 0.2 - i * 0.2, 0.01]}>
            <planeGeometry args={[0.8, 0.05]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.6}
            />
          </mesh>
        ))}

        {/* Glowing corner markers */}
        {[
          [-0.6, 0.4, 0.02],
          [0.6, 0.4, 0.02],
          [-0.6, -0.4, 0.02],
          [0.6, -0.4, 0.02],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshBasicMaterial
              color="#ff1744"
              transparent
              opacity={0.8}
            />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

// Main scene content
function SceneContent() {
  const { viewport } = useThree();
  const scale = Math.min(viewport.width / 12, 1);

  return (
    <>
      {/* Advanced lighting setup */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={3} color="#ffffff" castShadow />
      <pointLight position={[-10, -10, -10]} intensity={1.5} color="#a91d4a" />
      <spotLight
        position={[0, 20, 5]}
        angle={0.5}
        penumbra={1}
        intensity={2}
        color="#ffffff"
        castShadow
      />
      <pointLight position={[5, 5, 5]} intensity={1.2} color="#800020" />
      <pointLight position={[-5, -5, -5]} intensity={0.8} color="#ff1744" />
      <pointLight position={[0, -5, 3]} intensity={1} color="#a91d4a" />

      {/* Wireframe tunnel background */}
      <WireframeTunnel />

      {/* Central energy sphere with custom shader */}
      <EnergySphere position={[0, 0, -3]} />

      {/* Holographic crystals */}
      <HolographicCrystal position={[-3.5 * scale, 2, 0]} scale={0.9} />
      <HolographicCrystal position={[3.8 * scale, -1.8, 1]} scale={0.7} />
      <HolographicCrystal position={[-2.5 * scale, -2.5, 2]} scale={0.6} />
      <HolographicCrystal position={[2.8 * scale, 2.8, -1]} scale={0.8} />
      <HolographicCrystal position={[0, -3, 1.5]} scale={0.5} />

      {/* Advanced data visualization */}
      <AdvancedDataViz position={[-4.5 * scale, -0.5, 2]} />

      {/* Orbiting particle system with trails */}
      <OrbitingParticleSystem />

      {/* Holographic UI panels */}
      <HolographicUIPanel
        position={[4.5 * scale, 1.5, 0]}
        rotation={[0, -0.4, 0]}
      />
      <HolographicUIPanel
        position={[-4.5 * scale, -1, 1]}
        rotation={[0, 0.5, 0]}
      />
      <HolographicUIPanel
        position={[3 * scale, -2.5, 2]}
        rotation={[0.2, -0.3, 0]}
      />

      {/* Multiple sparkle layers */}
      <Sparkles
        count={200}
        scale={18}
        size={2.5}
        speed={0.4}
        color="#ffffff"
        opacity={1}
      />
      <Sparkles
        count={120}
        scale={15}
        size={3.5}
        speed={0.3}
        color="#a91d4a"
        opacity={0.7}
      />
      <Sparkles
        count={80}
        scale={12}
        size={4.5}
        speed={0.2}
        color="#ff1744"
        opacity={0.5}
      />

      {/* Environment for realistic reflections */}
      <Environment preset="night" />

      {/* Post-processing effects */}
      <EffectComposer multisampling={8}>
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          blendFunction={BlendFunction.ADD}
        />
        <ChromaticAberration
          offset={[0.0008, 0.0008]}
          blendFunction={BlendFunction.NORMAL}
        />
        <DepthOfField
          focusDistance={0.02}
          focalLength={0.05}
          bokehScale={3}
        />
        <Vignette
          offset={0.3}
          darkness={0.7}
          blendFunction={BlendFunction.NORMAL}
        />
        <Noise
          opacity={0.03}
          blendFunction={BlendFunction.OVERLAY}
        />
      </EffectComposer>
    </>
  );
}

export default function AdvancedScene3D() {
  return (
    <div className="absolute inset-0 -z-10">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        shadows
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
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

import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Component, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

function checkWebGLSupport() {
  try {
    if (typeof window === 'undefined') return false;
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function Lantern2DFallback({ className = '' }) {
  return (
    <div
      className={`w-full h-[260px] sm:h-[320px] flex items-center justify-center rounded-xl bg-white/10 border border-white/20 ${className}`}
    >
      <svg viewBox="0 0 180 180" className="w-40 h-40 drop-shadow-lg" aria-label="Islamic Lantern and Crescent">
        <defs>
          <radialGradient id="fallback-lantern-glow" cx="50%" cy="55%" r="48%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="90" cy="95" r="70" fill="url(#fallback-lantern-glow)" />
        {/* Crescent */}
        <path
          d="M 122 36 C 106 36, 94 48, 94 64 C 94 80, 106 92, 122 92 C 128 92, 133 90, 138 87 C 130 88, 122 85, 117 79 C 110 72, 110 58, 117 50 C 122 44, 130 41, 138 42 C 133 38, 128 36, 122 36 Z"
          fill="#F59E0B"
          stroke="#FDE68A"
          strokeWidth="1.5"
        />
        {/* Lantern */}
        <circle cx="80" cy="36" r="6" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
        <path d="M 62 60 C 62 48, 71 42, 80 40 C 89 42, 98 48, 98 60 Z" fill="#0D9488" stroke="#F59E0B" strokeWidth="2" />
        <rect x="57" y="60" width="46" height="6" rx="3" fill="#F59E0B" />
        <polygon points="60,66 100,66 105,116 55,116" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        <path d="M 80 78 C 85 86, 86 94, 83 102 C 81 106, 79 106, 77 102 C 74 94, 75 86, 80 78 Z" fill="#F59E0B" />
        <rect x="54" y="116" width="52" height="6" rx="3" fill="#F59E0B" />
        <polygon points="62,122 98,122 90,136 70,136" fill="#0D9488" />
        <path d="M 42 54 L 44.5 60 L 50.5 62.5 L 44.5 65 L 42 71 L 39.5 65 L 33.5 62.5 L 39.5 60 Z" fill="#FDE68A" />
        <path d="M 134 118 L 136 123 L 141 125 L 136 127 L 134 132 L 132 127 L 127 125 L 132 123 Z" fill="#FDE68A" />
      </svg>
    </div>
  );
}

function createCrescentGeometry() {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.72, -Math.PI * 0.42, Math.PI * 1.42, false);
  // Inner concave cut curving back cleanly
  shape.bezierCurveTo(-0.08, 0.48, -0.08, -0.48, 0.18, -0.69);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  geom.center();
  return geom;
}

const ORBIT_STARS = [
  { radius: 1.45, speed: 0.55, yAmp: 0.16, phase: 0, scale: 0.1 },
  { radius: 1.65, speed: 0.42, yAmp: 0.22, phase: 1.2, scale: 0.08 },
  { radius: 1.35, speed: 0.68, yAmp: 0.18, phase: 2.4, scale: 0.09 },
  { radius: 1.72, speed: 0.38, yAmp: 0.24, phase: 3.6, scale: 0.11 },
  { radius: 1.5, speed: 0.5, yAmp: 0.14, phase: 4.8, scale: 0.085 },
  { radius: 1.58, speed: 0.6, yAmp: 0.2, phase: 5.5, scale: 0.075 },
];

function ProceduralLanternScene() {
  const rootRef = useRef(null);
  const starsRef = useRef([]);

  const crescentGeometry = useMemo(() => createCrescentGeometry(), []);

  useEffect(() => {
    return () => {
      crescentGeometry.dispose();
    };
  }, [crescentGeometry]);

  const ribAngles = useMemo(
    () => Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 1.4) * 0.08;
    }
    ORBIT_STARS.forEach((star, idx) => {
      const mesh = starsRef.current[idx];
      if (!mesh) return;
      const angle = t * star.speed + star.phase;
      mesh.position.set(
        Math.cos(angle) * star.radius,
        Math.sin(t * 1.3 + star.phase) * star.yAmp,
        Math.sin(angle) * star.radius
      );
      mesh.rotation.y = t * 1.5;
      mesh.rotation.x = t * 0.9;
    });
  });

  return (
    <>
      <ambientLight intensity={0.65} color="#FFFDF7" />
      <directionalLight position={[4, 5, 4]} intensity={1.15} color="#FDE68A" />
      <directionalLight position={[-4, -2, -3]} intensity={0.65} color="#0D9488" />

      <group ref={rootRef}>
        {/* Islamic Lantern (Fanous) */}
        <group position={[-0.12, -0.08, 0]}>
          {/* Warm Amber Point Light Inside Lantern */}
          <pointLight position={[0, 0, 0]} intensity={2.4} distance={4.5} color="#F59E0B" />

          {/* Top Suspension Ring */}
          <mesh position={[0, 1.05, 0]}>
            <torusGeometry args={[0.14, 0.032, 12, 24]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.78} roughness={0.22} />
          </mesh>

          {/* Teal / Emerald Dome Cap */}
          <mesh position={[0, 0.72, 0]}>
            <coneGeometry args={[0.56, 0.48, 6]} />
            <meshStandardMaterial color="#0D9488" metalness={0.25} roughness={0.35} />
          </mesh>

          {/* Upper Crown Rim */}
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.62, 0.62, 0.09, 6]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.75} roughness={0.25} />
          </mesh>

          {/* Glowing Warm Amber Inner Glass Core */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.54, 0.42, 0.88, 6]} />
            <meshStandardMaterial
              color="#FEF3C7"
              emissive="#F59E0B"
              emissiveIntensity={1.15}
              roughness={0.2}
              transparent
              opacity={0.92}
            />
          </mesh>

          {/* 6 Hexagonal Metallic Gold Frame Ribs */}
          {ribAngles.map((angle, idx) => (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 0.49, 0, Math.sin(angle) * 0.49]}
              rotation={[0, -angle, 0]}
            >
              <boxGeometry args={[0.045, 0.9, 0.045]} />
              <meshStandardMaterial color="#D97706" metalness={0.8} roughness={0.22} />
            </mesh>
          ))}

          {/* Lower Base Rim */}
          <mesh position={[0, -0.46, 0]}>
            <cylinderGeometry args={[0.48, 0.54, 0.1, 6]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.75} roughness={0.25} />
          </mesh>

          {/* Teal Pedestal Foot */}
          <mesh position={[0, -0.66, 0]}>
            <cylinderGeometry args={[0.44, 0.24, 0.3, 6]} />
            <meshStandardMaterial color="#0D9488" metalness={0.25} roughness={0.35} />
          </mesh>

          {/* Bottom Finial Tip */}
          <mesh position={[0, -0.92, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.12, 0.24, 6]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>

        {/* Sculpted Golden Crescent Moon */}
        <mesh
          geometry={crescentGeometry}
          position={[1.05, 0.52, -0.25]}
          rotation={[0.15, -0.35, -0.2]}
          scale={0.75}
        >
          <meshStandardMaterial
            color="#F59E0B"
            emissive="#D97706"
            emissiveIntensity={0.22}
            metalness={0.75}
            roughness={0.22}
          />
        </mesh>

        {/* 6 Orbiting Gold Octahedron Stars */}
        {ORBIT_STARS.map((star, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              starsRef.current[idx] = el;
            }}
            scale={star.scale}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#FDE68A"
              emissive="#F59E0B"
              emissiveIntensity={0.65}
              metalness={0.6}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={1.2}
      />
    </>
  );
}

export default function InteractiveLantern3D({ className = '' }) {
  const [webglReady] = useState(() => checkWebGLSupport());

  if (!webglReady) {
    return <Lantern2DFallback className={className} />;
  }

  return (
    <SceneErrorBoundary fallback={<Lantern2DFallback className={className} />}>
      <div
        className={`relative w-full h-[260px] sm:h-[320px] rounded-xl overflow-hidden cursor-grab active:cursor-grabbing ${className}`}
        aria-label="Interactive 3D Islamic Lantern and Crescent"
      >
        <Canvas
          camera={{ position: [0, 0.2, 4.1], fov: 42 }}
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true }}
        >
          <ProceduralLanternScene />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}

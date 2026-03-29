// @ts-nocheck
'use client';

import * as React from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Box, Sphere, Plane, Torus } from '@react-three/drei';
import { useRef, useState } from 'react';
import * as THREE from 'three';
import { cn } from '@/lib/utils';

interface ThreeCanvasProps {
  children?: React.ReactNode;
  className?: string;
  width?: number;
  height?: number;
  background?: string;
  cameraPosition?: [number, number, number];
  controls?: boolean;
  lighting?: 'ambient' | 'directional' | 'point' | 'spot';
}

// Animated Box Component
function AnimatedBox({ position = [0, 0, 0], color = '#3b82f6' }: { position?: [number, number, number]; color?: string }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta;
      meshRef.current.rotation.y += delta * 0.5;
    }
  });

  return (
    <Box
      ref={meshRef}
      position={position}
      scale={clicked ? 1.5 : 1}
      onClick={() => setClicked(!clicked)}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      attachArray={undefined}
      attachObject={undefined}
    >
      <meshStandardMaterial color={hovered ? '#f59e0b' : color} />
    </Box>
  );
}

// Floating Text Component
function FloatingText({ text, position = [0, 2, 0] }: { text: string; position?: [number, number, number] }) {
  const textRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (textRef.current) {
      textRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <Text
      ref={textRef}
      position={position}
      fontSize={0.5}
      color="white"
      anchorX="center"
      anchorY="middle"
      attachArray={undefined}
      attachObject={undefined}
    >
      {text}
    </Text>
  );
}

// Particle Field Component
function ParticleField({ count = 100 }: { count?: number }) {
  const particlesRef = useRef<THREE.Points>(null);

  const particles = React.useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 10;
      positions[i + 1] = (Math.random() - 0.5) * 10;
      positions[i + 2] = (Math.random() - 0.5) * 10;
    }
    return positions;
  }, [count]);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      particlesRef.current.rotation.x = state.clock.elapsedTime * 0.03;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[particles, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#3b82f6" />
    </points>
  );
}

// Lighting Setup Component
function LightingSetup({ type = 'ambient' }: { type?: string }) {
  switch (type) {
    case 'directional':
      return (
        <>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <directionalLight position={[-10, -10, -5]} intensity={0.5} />
        </>
      );
    case 'point':
      return (
        <>
          <ambientLight intensity={0.3} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
        </>
      );
    case 'spot':
      return (
        <>
          <ambientLight intensity={0.4} />
          <spotLight position={[10, 10, 10]} angle={0.3} penumbra={1} intensity={1} />
          <spotLight position={[-10, -10, -10]} angle={0.3} penumbra={1} intensity={0.5} />
        </>
      );
    default:
      return <ambientLight intensity={0.6} />;
  }
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  children,
  className,
  width = 800,
  height = 600,
  background = '#1a1a1a',
  cameraPosition = [0, 0, 5],
  controls = true,
  lighting = 'ambient',
}) => {
  return (
    <div className={cn('relative', className)} style={{ width, height }}>
      <Canvas
        camera={{ position: cameraPosition, fov: 75 }}
        style={{ background }}
      >
        <LightingSetup type={lighting} />
        
        {children || (
          <>
            <AnimatedBox position={[-2, 0, 0]} color="#3b82f6" />
            <AnimatedBox position={[0, 0, 0]} color="#10b981" />
            <AnimatedBox position={[2, 0, 0]} color="#f59e0b" />
            <FloatingText text="3D Components" />
            <ParticleField count={50} />
            
            {/* Ground Plane */}
            <Plane
              args={[20, 20]}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, -2, 0]}
              attachArray={undefined}
              attachObject={undefined}
            >
              <meshStandardMaterial color="#2d2d2d" />
            </Plane>
          </>
        )}
        
        {controls && <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />}
      </Canvas>
    </div>
  );
};

// Predefined 3D Components
export const Hero3D = () => (
  <ThreeCanvas
    height={400}
    lighting="directional"
    cameraPosition={[0, 2, 8]}
  >
    <group>
      <Torus args={[1, 0.4, 16, 100]} position={[-3, 0, 0]} attachArray={undefined} attachObject={undefined}>
        <meshStandardMaterial color="#3b82f6" metalness={0.8} roughness={0.2} />
      </Torus>
      <Sphere args={[1, 32, 32]} position={[0, 0, 0]} attachArray={undefined} attachObject={undefined}>
        <meshStandardMaterial color="#10b981" metalness={0.8} roughness={0.2} />
      </Sphere>
      <Box args={[1.5, 1.5, 1.5]} position={[3, 0, 0]} attachArray={undefined} attachObject={undefined}>
        <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.2} />
      </Box>
    </group>
    <ParticleField count={100} />
  </ThreeCanvas>
);

export const Loading3D = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime;
    }
  });

  return (
    <ThreeCanvas
      height={200}
      background="transparent"
      cameraPosition={[0, 0, 5]}
      controls={false}
    >
      <group ref={groupRef}>
        <Box args={[0.5, 0.5, 0.5]} position={[1, 0, 0]} attachArray={undefined} attachObject={undefined}>
          <meshStandardMaterial color="#3b82f6" />
        </Box>
        <Box args={[0.5, 0.5, 0.5]} position={[0, 0, 0]} attachArray={undefined} attachObject={undefined}>
          <meshStandardMaterial color="#10b981" />
        </Box>
        <Box args={[0.5, 0.5, 0.5]} position={[-1, 0, 0]} attachArray={undefined} attachObject={undefined}>
          <meshStandardMaterial color="#f59e0b" />
        </Box>
      </group>
    </ThreeCanvas>
  );
};

export const Interactive3D = () => {
  const [spheres, setSpheres] = useState([
    { position: [0, 0, 0] as [number, number, number], color: '#3b82f6' },
    { position: [2, 0, 0] as [number, number, number], color: '#10b981' },
    { position: [-2, 0, 0] as [number, number, number], color: '#f59e0b' },
  ]);

  return (
    <ThreeCanvas
      height={400}
      lighting="point"
      cameraPosition={[0, 0, 8]}
    >
      {spheres.map((sphere, index) => (
        <Sphere
          key={index}
          args={[0.8, 32, 32]}
          position={sphere.position}
          onClick={() => {
            const newSpheres = [...spheres];
            newSpheres[index].color = `#${Math.floor(Math.random()*16777215).toString(16)}`;
            setSpheres(newSpheres);
          }}
          attachArray={undefined}
          attachObject={undefined}
        >
          <meshStandardMaterial color={sphere.color} metalness={0.8} roughness={0.2} />
        </Sphere>
      ))}
      <Text
        position={[0, 2, 0]}
        fontSize={0.5}
        color="white"
        anchorX="center"
        anchorY="middle"
        attachArray={undefined}
        attachObject={undefined}
      >
        Click the spheres to change colors
      </Text>
    </ThreeCanvas>
  );
};
// @ts-nocheck

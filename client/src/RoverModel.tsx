import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

function RoverShape() {
  const group = useRef<THREE.Group>(null);

  // Gentle idle animation (optional, but since it's docked, maybe just static, 
  // but a tiny breathing effect looks premium).
  useFrame((state) => {
    if (group.current) {
      group.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.02;
    }
  });

  return (
    <group ref={group} position={[0, 0.5, 0]}>
      {/* Main Body */}
      <mesh castShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.5, 0.8, 2.2]} />
        <meshStandardMaterial color="#1f2937" roughness={0.7} metalness={0.5} />
      </mesh>

      {/* Solar Panel on Top */}
      <mesh castShadow position={[0, 0.45, 0]}>
        <boxGeometry args={[1.2, 0.05, 1.8]} />
        <meshStandardMaterial color="#0ea5e9" roughness={0.2} metalness={0.8} />
      </mesh>
      
      {/* Solar Panel Grid Lines (Simulated with a slightly darker material on a smaller inner box) */}
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[1.15, 0.05, 1.75]} />
        <meshStandardMaterial color="#0284c7" wireframe />
      </mesh>

      {/* WEEFAS Logo on the Left Side */}
      <Text
        position={[-0.76, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        fontSize={0.25}
        color="#10b981"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#10b981"
      >
        WEEFAS
      </Text>

      {/* WEEFAS Logo on the Right Side */}
      <Text
        position={[0.76, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        fontSize={0.25}
        color="#10b981"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#10b981"
      >
        WEEFAS
      </Text>

      {/* Monster Truck Wheels */}
      {/* Front Left */}
      <mesh castShadow position={[-0.9, -0.3, 0.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      {/* Front Right */}
      <mesh castShadow position={[0.9, -0.3, 0.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      {/* Back Left */}
      <mesh castShadow position={[-0.9, -0.3, -0.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
      {/* Back Right */}
      <mesh castShadow position={[0.9, -0.3, -0.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>

      {/* Front Headlights / Sensors */}
      <mesh position={[-0.4, -0.1, 1.11]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={2} />
      </mesh>
      <mesh position={[0.4, -0.1, 1.11]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={2} />
      </mesh>
      {/* Center Front Camera/Sensor Array */}
      <mesh position={[0, 0.1, 1.11]}>
        <boxGeometry args={[0.4, 0.15, 0.1]} />
        <meshStandardMaterial color="#000000" roughness={0.1} />
      </mesh>

      {/* Antennas (Back) */}
      <mesh position={[-0.5, 0.7, -0.9]}>
        <cylinderGeometry args={[0.02, 0.02, 0.8]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.8} />
      </mesh>
      <mesh position={[0.5, 0.9, -0.9]}>
        <cylinderGeometry args={[0.01, 0.01, 1.2]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.8} />
      </mesh>
      {/* Antenna tip glowing red */}
      <mesh position={[0.5, 1.5, -0.9]}>
        <sphereGeometry args={[0.05]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

export default function RoverModel() {
  return (
    <div style={{ width: '100%', height: '250px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
      <Canvas camera={{ position: [3, 2, 4], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} castShadow />
        <directionalLight position={[-10, 10, -5]} intensity={0.5} color="#10b981" />
        
        <RoverShape />
        
        {/* Adds a nice contact shadow under the rover */}
        <ContactShadows position={[0, -0.45, 0]} opacity={0.8} scale={5} blur={1.5} far={2} />
        
        {/* Free-form rotation controls */}
        <OrbitControls enableZoom={true} enablePan={false} autoRotate={true} autoRotateSpeed={1} />
      </Canvas>
    </div>
  );
}

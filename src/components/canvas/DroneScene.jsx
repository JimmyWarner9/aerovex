import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function DronePlaceholder({ mode, activeSubsystem, hotspots, onSelectHotspot }) {
  const groupRef = useRef();
  const rotorRefs = useRef([]);
  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.4) * 0.07;
      if (mode === 'hero') {
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, -0.4 + state.pointer.x * 0.3, 0.05);
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0.14 - state.pointer.y * 0.14, 0.05);
      }
    }
    rotorRefs.current.forEach((r, i) => { if (r) r.rotation.y += delta * (i % 2 === 0 ? 20 : -20); });
  });
  const arms = [[1.1,0.08,0.85,-Math.PI/5],[-1.1,0.08,0.85,Math.PI/5],[1.1,0.08,-0.85,Math.PI/5],[-1.1,0.08,-0.85,-Math.PI/5]];
  return (
    <group ref={groupRef}>
      <mesh castShadow><boxGeometry args={[1.05, 0.24, 1.45]} /><meshStandardMaterial color="#111620" metalness={0.82} roughness={0.34} /></mesh>
      <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.76, 0.09, 1.15]} /><meshStandardMaterial color="#2c3545" metalness={0.92} roughness={0.22} /></mesh>
      <mesh position={[0, -0.18, -0.1]}><boxGeometry args={[0.52, 0.16, 0.85]} /><meshStandardMaterial color="#19202e" metalness={0.65} roughness={0.42} /></mesh>
      <mesh position={[0, 0.04, 0.74]}><boxGeometry args={[0.52, 0.045, 0.03]} /><meshStandardMaterial color="#368BFF" emissive="#368BFF" emissiveIntensity={2.3} toneMapped={false} /></mesh>
      {arms.map(([x, y, z, rotY], i) => (
        <group key={i}>
          <mesh position={[x*0.54, y, z*0.54]} rotation={[0, rotY, 0]}><boxGeometry args={[1.25, 0.06, 0.1]} /><meshStandardMaterial color="#151b26" metalness={0.84} roughness={0.3} /></mesh>
          <mesh position={[x, y+0.06, z]}><cylinderGeometry args={[0.13, 0.15, 0.15, 24]} /><meshStandardMaterial color="#8490a3" metalness={0.95} roughness={0.18} /></mesh>
          <mesh position={[x, y+0.01, z]} rotation={[Math.PI/2, 0, 0]}><torusGeometry args={[0.155, 0.011, 10, 28]} /><meshStandardMaterial color="#368BFF" emissive="#368BFF" emissiveIntensity={1.6} /></mesh>
          <group position={[x, y+0.15, z]} ref={(el) => (rotorRefs.current[i] = el)}>
            <mesh><boxGeometry args={[1.08, 0.012, 0.065]} /><meshStandardMaterial color="#1e2533" metalness={0.72} roughness={0.25} /></mesh>
            <mesh rotation={[0, Math.PI/2, 0]}><boxGeometry args={[1.08, 0.012, 0.065]} /><meshStandardMaterial color="#1e2533" metalness={0.72} roughness={0.25} /></mesh>
          </group>
        </group>
      ))}
      {mode === 'explorer' && hotspots.map((spot) => (
        <Html key={spot.id} position={spot.hotspotCoord} center distanceFactor={6}>
          <button type="button" className={activeSubsystem?.id === spot.id ? 'hotspot-3d-btn active' : 'hotspot-3d-btn'} onClick={() => onSelectHotspot(spot.id)} title={spot.name} />
        </Html>
      ))}
    </group>
  );
}

export default function DroneScene({ mode = 'hero', activeSubsystem = null, hotspots = [], onSelectHotspot }) {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: mode === 'explorer' ? [3.2, 1.75, 3.6] : [0.35, 1.15, 3.9], fov: 38 }}>
      <color attach="background" args={['#080B12']} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 6, 4]} intensity={1.9} />
      <spotLight position={[-4, 3.2, -2.5]} angle={0.5} penumbra={0.85} intensity={3.4} color="#368BFF" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, -2]} scale={[10, 2, 1]} color="#C8D0DA" />
        <Lightformer form="ring" intensity={2.8} position={[-5, 2, 3]} scale={4} color="#368BFF" />
      </Environment>
      <Sparkles count={36} scale={[8, 4.5, 6]} size={1.3} speed={0.22} opacity={0.35} color="#368BFF" />
      <ContactShadows position={[0, -0.92, 0]} opacity={0.55} scale={9} blur={2.4} />
      <Suspense fallback={null}>
        <DronePlaceholder mode={mode} activeSubsystem={activeSubsystem} hotspots={hotspots} onSelectHotspot={onSelectHotspot} />
      </Suspense>
      {mode === 'explorer' && <OrbitControls enablePan={false} enableDamping minDistance={2.2} maxDistance={6.5} />}
    </Canvas>
  );
}

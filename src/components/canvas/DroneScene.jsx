import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, Sparkles, useGLTF } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';

function CameraRig({ mode, activeSubsystem, scrollProgressRef, controlsRef, reduced }) {
  const { camera } = useThree();
  useEffect(() => {
    if (mode !== 'explorer' || !activeSubsystem) return;
    const [hx, hy, hz] = activeSubsystem.hotspotCoord;
    const dest = { x: hx * 1.45 + 2.0, y: hy + 1.15, z: hz * 1.45 + 2.35 };
    if (reduced) {
      camera.position.set(dest.x, dest.y, dest.z);
      if (controlsRef.current) { controlsRef.current.target.set(hx, hy, hz); controlsRef.current.update(); }
      return;
    }
    gsap.to(camera.position, { ...dest, duration: 0.95, ease: 'power3.out' });
    if (controlsRef.current) {
      gsap.to(controlsRef.current.target, { x: hx, y: hy, z: hz, duration: 0.95, ease: 'power3.out', onUpdate: () => controlsRef.current?.update() });
    }
  }, [mode, activeSubsystem, camera, controlsRef, reduced]);

  useFrame(() => {
    if (mode !== 'hero' || reduced || !scrollProgressRef) return;
    const p = Math.min(scrollProgressRef.current * 3.5, 1);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 3.9 - p * 0.85, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.15 + p * 0.45, 0.06);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function GLBDrone({ url, mode, reduced }) {
  const { scene } = useGLTF(url);
  const rootRef = useRef();
  const propsRef = useRef([]);
  const rpmRef = useRef({ speed: mode === 'hero' && !reduced ? 2 : 20 });

  useEffect(() => {
    propsRef.current = [];
    scene.traverse((obj) => { if (obj.isMesh && /prop|rotor|blade/i.test(obj.name)) propsRef.current.push(obj); });
    if (mode === 'hero' && !reduced && rootRef.current) {
      gsap.fromTo(rootRef.current.position, { y: 2.1 }, { y: 0, duration: 1.6, ease: 'power3.out' });
      gsap.to(rpmRef.current, { speed: 24, duration: 1.8, ease: 'power2.out' });
    }
  }, [scene, mode, reduced]);

  useFrame((state, delta) => {
    if (reduced) return;
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.position.y += (Math.sin(t * 1.5) * (mode === 'hero' ? 0.07 : 0.025) - rootRef.current.position.y) * 0.05;
      rootRef.current.rotation.z = Math.sin(t * 1.1) * (mode === 'hero' ? 0.045 : 0.015);
    }
    propsRef.current.forEach((m, i) => { m.rotation.y += delta * rpmRef.current.speed * (i % 2 === 0 ? 1 : -1); });
  });

  return <primitive ref={rootRef} object={scene} scale={1.25} />;
}

function ProceduralDrone({ mode, activeSubsystem, hotspots, onSelectHotspot, exploded, reduced }) {
  const groupRef = useRef();
  const topRef = useRef();
  const batRef = useRef();
  const armRefs = useRef([]);
  const rotorRefs = useRef([]);
  const pulseRef = useRef();
  const rpmRef = useRef({ speed: mode === 'hero' && !reduced ? 2 : 20 });

  const arms = [
    { x: 1.1, y: 0.08, z: 0.85, rotY: -Math.PI / 5 },
    { x: -1.1, y: 0.08, z: 0.85, rotY: Math.PI / 5 },
    { x: 1.1, y: 0.08, z: -0.85, rotY: Math.PI / 5 },
    { x: -1.1, y: 0.08, z: -0.85, rotY: -Math.PI / 5 },
  ];

  useEffect(() => {
    if (mode === 'hero' && !reduced && groupRef.current) {
      gsap.fromTo(groupRef.current.position, { y: 2.2 }, { y: 0, duration: 1.65, ease: 'power3.out' });
      gsap.to(rpmRef.current, { speed: 24, duration: 1.9, ease: 'power2.out' });
    }
  }, [mode, reduced]);

  useEffect(() => {
    if (mode !== 'explorer') return;
    const dur = reduced ? 0 : 0.75;
    if (topRef.current) gsap.to(topRef.current.position, { y: exploded ? 0.58 : 0.16, duration: dur, ease: 'power3.out' });
    if (batRef.current) gsap.to(batRef.current.position, { y: exploded ? -0.58 : -0.18, duration: dur, ease: 'power3.out' });
    armRefs.current.forEach((arm, i) => {
      if (!arm) return;
      const a = arms[i];
      gsap.to(arm.position, { x: exploded ? a.x * 0.35 : 0, z: exploded ? a.z * 0.35 : 0, duration: dur, delay: i * 0.04, ease: 'power3.out' });
    });
  }, [exploded, mode, reduced]);

  useFrame((state, delta) => {
    if (reduced) return;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      const hoverAmp = mode === 'hero' ? 0.075 : 0.025;
      groupRef.current.position.y += (Math.sin(t * 1.45) * hoverAmp - groupRef.current.position.y) * 0.08;
      if (mode === 'hero') {
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, -0.4 + state.pointer.x * 0.32, 0.05);
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0.14 - state.pointer.y * 0.15, 0.05);
        groupRef.current.rotation.z = Math.sin(t * 1.1) * 0.04;
      } else {
        groupRef.current.rotation.z = Math.sin(t * 0.9) * 0.012;
      }
    }
    rotorRefs.current.forEach((r, i) => { if (r) r.rotation.y += delta * rpmRef.current.speed * (i % 2 === 0 ? 1 : -1); });
    if (pulseRef.current) {
      const s = 1 + Math.sin(t * 5) * 0.22;
      pulseRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh castShadow><boxGeometry args={[1.05, 0.24, 1.45]} /><meshStandardMaterial color="#111620" metalness={0.82} roughness={0.34} /></mesh>
      <mesh ref={topRef} position={[0, 0.16, 0]}><boxGeometry args={[0.76, 0.09, 1.15]} /><meshStandardMaterial color="#2c3545" metalness={0.92} roughness={0.22} /></mesh>
      <mesh ref={batRef} position={[0, -0.18, -0.1]}><boxGeometry args={[0.52, 0.16, 0.85]} /><meshStandardMaterial color="#19202e" metalness={0.65} roughness={0.42} /></mesh>
      <mesh position={[0, 0.04, 0.74]}><boxGeometry args={[0.52, 0.045, 0.03]} /><meshStandardMaterial color="#368BFF" emissive="#368BFF" emissiveIntensity={2.3} toneMapped={false} /></mesh>
      {arms.map(({ x, y, z, rotY }, i) => (
        <group key={i} ref={(el) => (armRefs.current[i] = el)}>
          <mesh position={[x * 0.54, y, z * 0.54]} rotation={[0, rotY, 0]}><boxGeometry args={[1.25, 0.06, 0.1]} /><meshStandardMaterial color="#151b26" metalness={0.84} roughness={0.3} /></mesh>
          <mesh position={[x, y + 0.06, z]}><cylinderGeometry args={[0.13, 0.15, 0.15, 24]} /><meshStandardMaterial color="#8490a3" metalness={0.95} roughness={0.18} /></mesh>
          <mesh position={[x, y + 0.01, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.155, 0.011, 10, 28]} /><meshStandardMaterial color="#368BFF" emissive="#368BFF" emissiveIntensity={1.6} /></mesh>
          <group position={[x, y + 0.15, z]} ref={(el) => (rotorRefs.current[i] = el)}>
            <mesh><boxGeometry args={[1.08, 0.012, 0.065]} /><meshStandardMaterial color="#1e2533" metalness={0.72} roughness={0.25} /></mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[1.08, 0.012, 0.065]} /><meshStandardMaterial color="#1e2533" metalness={0.72} roughness={0.25} /></mesh>
          </group>
        </group>
      ))}
      {mode === 'explorer' && activeSubsystem && (
        <mesh ref={pulseRef} position={activeSubsystem.hotspotCoord}>
          <ringGeometry args={[0.12, 0.16, 28]} />
          <meshBasicMaterial color="#368BFF" side={THREE.DoubleSide} transparent opacity={0.85} />
        </mesh>
      )}
      {mode === 'explorer' && hotspots.map((spot) => (
        <Html key={spot.id} position={spot.hotspotCoord} center distanceFactor={6}>
          <button type="button" className={activeSubsystem?.id === spot.id ? 'hotspot-3d-btn active' : 'hotspot-3d-btn'} onClick={() => onSelectHotspot(spot.id)} title={spot.name} />
        </Html>
      ))}
    </group>
  );
}

export default function DroneScene({ mode = 'hero', activeSubsystem = null, hotspots = [], onSelectHotspot, exploded = false, scrollProgressRef = null, hasCustomModel = false }) {
  const controlsRef = useRef();
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: mode === 'explorer' ? [3.2, 1.75, 3.6] : [0.35, 1.15, 3.9], fov: 38 }}>
      <color attach="background" args={['#080B12']} />
      <ambientLight intensity={0.32} />
      <directionalLight position={[4, 6, 4]} intensity={1.9} />
      <spotLight position={[-4, 3.2, -2.5]} angle={0.5} penumbra={0.85} intensity={3.4} color="#368BFF" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, -2]} scale={[10, 2, 1]} color="#C8D0DA" />
        <Lightformer form="ring" intensity={2.8} position={[-5, 2, 3]} scale={4} color="#368BFF" />
      </Environment>
      {!reduced && <Sparkles count={32} scale={[8, 4.5, 6]} size={1.25} speed={0.22} opacity={0.32} color="#368BFF" />}
      <gridHelper args={[14, 28, '#1e3a5f', '#101828']} position={[0, -0.93, 0]} />
      <ContactShadows position={[0, -0.92, 0]} opacity={0.58} scale={9} blur={2.4} />
      <CameraRig mode={mode} activeSubsystem={activeSubsystem} scrollProgressRef={scrollProgressRef} controlsRef={controlsRef} reduced={reduced} />
      <Suspense fallback={null}>
        {hasCustomModel ? (
          <GLBDrone url="/models/aerovex-drone.glb" mode={mode} reduced={reduced} />
        ) : (
          <ProceduralDrone mode={mode} activeSubsystem={activeSubsystem} hotspots={hotspots} onSelectHotspot={onSelectHotspot} exploded={exploded} reduced={reduced} />
        )}
      </Suspense>
      {mode === 'explorer' && <OrbitControls ref={controlsRef} enablePan={false} enableDamping minDistance={1.9} maxDistance={6.8} />}
    </Canvas>
  );
}

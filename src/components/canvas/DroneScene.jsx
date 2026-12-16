import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, Sparkles, useGLTF } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';

function CameraRig({ mode, activeSubsystem, controlsRef, scrollProgressRef, reduced }) {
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
      gsap.to(controlsRef.current.target, {
        x: hx, y: hy, z: hz, duration: 0.95, ease: 'power3.out',
        onUpdate: () => controlsRef.current?.update(),
      });
    }
  }, [mode, activeSubsystem, camera, controlsRef, reduced]);
  useFrame(() => {
    if (mode !== 'hero' || reduced || !scrollProgressRef) return;
    const p = Math.min(scrollProgressRef.current * 4, 1);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 3.9 - p * 0.9, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.15 + p * 0.45, 0.06);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function GLBDrone({ url, mode, activeSubsystem, hotspots, onSelectHotspot, reduced }) {
  const { scene } = useGLTF(url);
  const rootRef = useRef();
  const propsRef = useRef([]);
  const pulseRef = useRef();
  const rpmRef = useRef({ speed: mode === 'hero' && !reduced ? 2 : 20 });

  const fittedScene = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.6 / maxDim;
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    return clone;
  }, [scene]);

  useEffect(() => {
    propsRef.current = [];
    fittedScene.traverse((obj) => {
      if (obj.isMesh && /prop|rotor|blade|fan/i.test(obj.name)) propsRef.current.push(obj);
    });
    if (mode === 'hero' && !reduced && rootRef.current) {
      gsap.fromTo(rootRef.current.position, { y: 2.0 }, { y: 0, duration: 1.5, ease: 'power3.out' });
      gsap.to(rpmRef.current, { speed: 24, duration: 1.8, ease: 'power2.out' });
    }
  }, [fittedScene, mode, reduced]);

  useEffect(() => {
    if (mode !== 'explorer') return;
    const d = reduced ? 0 : 0.7;
    if (topRef.current) gsap.to(topRef.current.position, { y: exploded ? 0.55 : 0.18, duration: d, ease: 'power3.out' });
    if (batRef.current) gsap.to(batRef.current.position, { y: exploded ? -0.58 : -0.2, duration: d, ease: 'power3.out' });
    armRefs.current.forEach((el, i) => { if (!el) return; gsap.to(el.position, { x: exploded ? arms[i].x * 0.35 : 0, z: exploded ? arms[i].z * 0.35 : 0, duration: d, delay: i * 0.04, ease: 'power3.out' }); });
  }, [exploded, mode, reduced]);

  useEffect(() => {
    if (mode !== 'explorer') return;
    const d = reduced ? 0 : 0.7;
    if (topRef.current) gsap.to(topRef.current.position, { y: exploded ? 0.55 : 0.18, duration: d, ease: 'power3.out' });
    if (batRef.current) gsap.to(batRef.current.position, { y: exploded ? -0.58 : -0.2, duration: d, ease: 'power3.out' });
    armRefs.current.forEach((el, i) => { if (!el) return; gsap.to(el.position, { x: exploded ? arms[i].x * 0.35 : 0, z: exploded ? arms[i].z * 0.35 : 0, duration: d, delay: i * 0.04, ease: 'power3.out' }); });
  }, [exploded, mode, reduced]);

  useFrame((state, delta) => {
    if (reduced) return;
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.position.y += (Math.sin(t * 1.45) * (mode === 'hero' ? 0.07 : 0.025) - rootRef.current.position.y) * 0.06;
      if (mode === 'hero') {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, -0.4 + state.pointer.x * 0.3, 0.05);
        rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0.14 - state.pointer.y * 0.14, 0.05);
      }
      rootRef.current.rotation.z = Math.sin(t * 1.1) * (mode === 'hero' ? 0.035 : 0.012);
    }
    propsRef.current.forEach((m, i) => { m.rotation.y += delta * rpmRef.current.speed * (i % 2 === 0 ? 1 : -1); });
    if (pulseRef.current) { const s = 1 + Math.sin(t * 5) * 0.22; pulseRef.current.scale.set(s, s, s); }
  });

  return (
    <group ref={rootRef}>
      <primitive object={fittedScene} />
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

function ProceduralDrone({ mode, activeSubsystem, hotspots, onSelectHotspot, reduced }) {
  const groupRef = useRef();
  const rotorRefs = useRef([]);
  const armRefs = useRef([]);
  const topRef = useRef();
  const batRef = useRef();
  const arms = [[1.1,0.08,0.85,-Math.PI/5],[-1.1,0.08,0.85,Math.PI/5],[1.1,0.08,-0.85,Math.PI/5],[-1.1,0.08,-0.85,-Math.PI/5]];
  useEffect(() => {
    if (mode !== 'explorer') return;
    const d = reduced ? 0 : 0.7;
    if (topRef.current) gsap.to(topRef.current.position, { y: exploded ? 0.55 : 0.18, duration: d, ease: 'power3.out' });
    if (batRef.current) gsap.to(batRef.current.position, { y: exploded ? -0.58 : -0.2, duration: d, ease: 'power3.out' });
    armRefs.current.forEach((el, i) => { if (!el) return; gsap.to(el.position, { x: exploded ? arms[i].x * 0.35 : 0, z: exploded ? arms[i].z * 0.35 : 0, duration: d, delay: i * 0.04, ease: 'power3.out' }); });
  }, [exploded, mode, reduced]);

  useEffect(() => {
    if (mode !== 'explorer') return;
    const d = reduced ? 0 : 0.7;
    if (topRef.current) gsap.to(topRef.current.position, { y: exploded ? 0.55 : 0.18, duration: d, ease: 'power3.out' });
    if (batRef.current) gsap.to(batRef.current.position, { y: exploded ? -0.58 : -0.2, duration: d, ease: 'power3.out' });
    armRefs.current.forEach((el, i) => { if (!el) return; gsap.to(el.position, { x: exploded ? arms[i].x * 0.35 : 0, z: exploded ? arms[i].z * 0.35 : 0, duration: d, delay: i * 0.04, ease: 'power3.out' }); });
  }, [exploded, mode, reduced]);

  useFrame((state, delta) => {
    if (reduced) return;
    if (groupRef.current) groupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.4) * 0.06;
    rotorRefs.current.forEach((r, i) => { if (r) r.rotation.y += delta * (i % 2 === 0 ? 20 : -20); });
  });
  return (
    <group ref={groupRef}>
      <mesh castShadow><boxGeometry args={[1.05, 0.24, 1.45]} /><meshStandardMaterial color="#111620" metalness={0.82} roughness={0.34} /></mesh>
      {arms.map(([x, y, z, rotY], i) => (
        <group key={i}>
          <mesh position={[x*0.54, y, z*0.54]} rotation={[0, rotY, 0]}><boxGeometry args={[1.25, 0.06, 0.1]} /><meshStandardMaterial color="#151b26" metalness={0.84} roughness={0.3} /></mesh>
          <group position={[x, y+0.15, z]} ref={(el) => (rotorRefs.current[i] = el)}>
            <mesh><boxGeometry args={[1.08, 0.012, 0.065]} /><meshStandardMaterial color="#1e2533" metalness={0.72} roughness={0.25} /></mesh>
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

export default function DroneScene({ mode = 'hero', activeSubsystem = null, hotspots = [], onSelectHotspot, exploded = false, scrollProgressRef = null, hasCustomModel = false }) {
  const controlsRef = useRef();
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: mode === 'explorer' ? [3.2, 1.75, 3.6] : [0.35, 1.15, 3.9], fov: 38 }}>
      <color attach="background" args={['#080B12']} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 4]} intensity={2.1} />
      <spotLight position={[-4, 3.2, -2.5]} angle={0.5} penumbra={0.85} intensity={3.4} color="#368BFF" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, -2]} scale={[10, 2, 1]} color="#C8D0DA" />
        <Lightformer form="ring" intensity={2.8} position={[-5, 2, 3]} scale={4} color="#368BFF" />
      </Environment>
      {!reduced && <Sparkles count={30} scale={[8, 4.5, 6]} size={1.25} speed={0.22} opacity={0.3} color="#368BFF" />}
      <gridHelper args={[14, 28, '#1e3a5f', '#101828']} position={[0, -0.93, 0]} />
      <ContactShadows position={[0, -0.92, 0]} opacity={0.58} scale={9} blur={2.4} />
      <CameraRig mode={mode} activeSubsystem={activeSubsystem} controlsRef={controlsRef} scrollProgressRef={scrollProgressRef} reduced={reduced} />
      <Suspense fallback={null}>
        {hasCustomModel ? (
          <GLBDrone url="/models/aerovex-drone.glb" mode={mode} activeSubsystem={activeSubsystem} hotspots={hotspots} onSelectHotspot={onSelectHotspot} reduced={reduced} />
        ) : (
          <ProceduralDrone mode={mode} activeSubsystem={activeSubsystem} hotspots={hotspots} onSelectHotspot={onSelectHotspot} reduced={reduced} />
        )}
      </Suspense>
      {mode === 'explorer' && <OrbitControls ref={controlsRef} enablePan={false} enableDamping minDistance={1.8} maxDistance={6.8} />}
    </Canvas>
  );
}



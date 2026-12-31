import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, Sparkles, useGLTF } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';

function useCarbonTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#11161f';
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) {
      for (let x = 0; x < 64; x += 8) {
        const alt = ((x + y) / 8) % 2 === 0;
        ctx.fillStyle = alt ? '#1b2230' : '#0c1017';
        ctx.fillRect(x, y, 7, 4);
        ctx.fillStyle = alt ? '#141a24' : '#1f2736';
        ctx.fillRect(x, y + 4, 7, 4);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return tex;
  }, []);
}

function CameraRig({ resetCount, mode, activeSubsystem, controlsRef, scrollProgressRef, reduced }) {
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
    const movement = gsap.to(camera.position, { ...dest, duration: 0.95, ease: 'power3.out' });
    let aim;
    if (controlsRef.current) {
      aim = gsap.to(controlsRef.current.target, {
        x: hx, y: hy, z: hz, duration: 0.95, ease: 'power3.out',
        onUpdate: () => controlsRef.current?.update(),
      });
    }
    return () => {
      movement.kill();
      aim?.kill();
    };
  }, [resetCount, mode, activeSubsystem, camera, controlsRef, reduced]);

  useFrame(() => {
    if (mode !== 'hero' || reduced || !scrollProgressRef) return;
    const p = Math.min(scrollProgressRef.current * 4, 1);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 3.9 - p * 0.9, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.15 + p * 0.45, 0.06);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function GLBDrone({ url, mode, activeSubsystem, hotspots, onSelectHotspot, viewMode, reduced }) {
  const { scene } = useGLTF(url);
  const rootRef = useRef();
  const propsRef = useRef([]);
  const fittedScene = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = 2.6 / (Math.max(size.x, size.y, size.z) || 1);
    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    return clone;
  }, [scene]);

  useEffect(() => {
    const wire = viewMode === 'wireframe'
      ? new THREE.MeshBasicMaterial({ color: '#79caff', wireframe: true })
      : null;
    const originals = new Map();
    propsRef.current = [];
    fittedScene.traverse((o) => {
      if (o.isMesh) {
        if (/prop|rotor|blade|fan/i.test(o.name)) propsRef.current.push(o);
        if (wire && o.material) {
          originals.set(o, o.material);
          o.material = Array.isArray(o.material) ? o.material.map(() => wire) : wire;
        }
      }
    });
    return () => {
      originals.forEach((material, mesh) => { mesh.material = material; });
      wire?.dispose();
    };
  }, [fittedScene, viewMode]);

  useFrame((state, delta) => {
    if (reduced) return;
    if (rootRef.current) rootRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.4) * 0.06;
    propsRef.current.forEach((m, i) => { m.rotation.y += delta * 22 * (i % 2 === 0 ? 1 : -1); });
  });

  return (
    <group ref={rootRef}>
      <primitive object={fittedScene} />
      {mode === 'explorer' && hotspots.map((spot) => (
        <Html key={spot.id} position={spot.hotspotCoord} center distanceFactor={6}>
          <button type="button" className={activeSubsystem?.id === spot.id ? 'hotspot-3d-btn active' : 'hotspot-3d-btn'} onClick={() => onSelectHotspot(spot.id)} title={spot.name} aria-label={spot.name} aria-pressed={activeSubsystem?.id === spot.id} />
        </Html>
      ))}
    </group>
  );
}

function RealisticDrone({ mode, activeSubsystem, hotspots, onSelectHotspot, exploded, viewMode, reduced }) {
  const groupRef = useRef();
  const rotorRefs = useRef([]);
  const armRefs = useRef([]);
  const topRef = useRef();
  const batRef = useRef();
  const pulseRef = useRef();
  const rpmRef = useRef({ speed: mode === 'hero' && !reduced ? 3 : 24 });
  const carbonMap = useCarbonTexture();

  const arms = [
    { x: 1.12, z: 0.88, led: '#22c55e', dir: 1 },
    { x: -1.12, z: 0.88, led: '#ef4444', dir: -1 },
    { x: 1.12, z: -0.88, led: '#368bff', dir: -1 },
    { x: -1.12, z: -0.88, led: '#368bff', dir: 1 },
  ];

  useEffect(() => {
    if (!groupRef.current) return;
    groupRef.current.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => { m.wireframe = viewMode === 'wireframe'; });
      }
    });
  }, [viewMode]);

  useEffect(() => {
    if (mode === 'hero' && reduced && groupRef.current) {
      groupRef.current.position.y = 0;
    }
    if (mode === 'hero' && !reduced && groupRef.current) {
      const entrance = gsap.fromTo(groupRef.current.position, { y: 1.8 }, { y: 0, duration: 1.45, ease: 'power3.out' });
      const rotor = gsap.to(rpmRef.current, { speed: 28, duration: 1.8, ease: 'power2.out' });
      return () => {
        entrance.kill();
        rotor.kill();
      };
    }
  }, [mode, reduced]);

  useEffect(() => {
    if (mode !== 'explorer') return;
    const tweens = [];
    const move = (position, values, delay = 0) => {
      if (reduced) {
        gsap.set(position, values);
      } else {
        tweens.push(gsap.to(position, { ...values, duration: 0.7, delay, ease: 'power3.out' }));
      }
    };
    if (topRef.current) move(topRef.current.position, { y: exploded ? 0.55 : 0.18 });
    if (batRef.current) move(batRef.current.position, { y: exploded ? -0.58 : -0.2 });
    armRefs.current.forEach((el, i) => {
      if (!el) return;
      move(el.position, {
        x: exploded ? arms[i].x * 0.35 : 0,
        z: exploded ? arms[i].z * 0.35 : 0,
      }, i * 0.04);
    });
    return () => tweens.forEach(tween => tween.kill());
  }, [exploded, mode, reduced]);

  useFrame((state, delta) => {
    if (reduced) return;
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      const targetY = Math.sin(t * 1.45) * (mode === 'hero' ? 0.065 : 0.025);
      groupRef.current.position.y += (targetY - groupRef.current.position.y) * 0.07;
      if (mode === 'hero') {
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, -0.45 + state.pointer.x * 0.32, 0.05);
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0.14 - state.pointer.y * 0.14, 0.05);
      }
      groupRef.current.rotation.z = Math.sin(t * 1.1) * (mode === 'hero' ? 0.032 : 0.01);
    }
    rotorRefs.current.forEach((r, i) => { if (r) r.rotation.y += delta * rpmRef.current.speed * arms[i].dir; });
    if (pulseRef.current) { const s = 1 + Math.sin(t * 5) * 0.22; pulseRef.current.scale.set(s, s, s); }
  });

  const ledBoost = viewMode === 'night' ? 4.2 : 2.4;

  return (
    <group ref={groupRef}>
      <mesh position={[0, 0.12, 0]} castShadow><boxGeometry args={[0.78, 0.045, 1.32]} /><meshStandardMaterial map={carbonMap} metalness={0.45} roughness={0.38} /></mesh>
      <mesh position={[0, -0.08, 0]} castShadow><boxGeometry args={[0.84, 0.045, 1.38]} /><meshStandardMaterial map={carbonMap} metalness={0.45} roughness={0.38} /></mesh>
      <mesh ref={topRef} position={[0, 0.18, 0.06]} castShadow><boxGeometry args={[0.56, 0.08, 0.92]} /><meshStandardMaterial color="#171d29" metalness={0.78} roughness={0.25} /></mesh>
      <mesh position={[0, 0.16, 0.56]} rotation={[0.35, 0, 0]}><boxGeometry args={[0.48, 0.035, 0.24]} /><meshStandardMaterial color="#368BFF" emissive="#368BFF" emissiveIntensity={ledBoost} toneMapped={false} /></mesh>
      {[[-0.34, 0.54], [0.34, 0.54], [-0.34, 0], [0.34, 0], [-0.34, -0.54], [0.34, -0.54]].map(([sx, sz], i) => (
        <mesh key={i} position={[sx, 0.02, sz]}><cylinderGeometry args={[0.022, 0.022, 0.18, 12]} /><meshStandardMaterial color="#9aa6b8" metalness={0.95} roughness={0.18} /></mesh>
      ))}
      <mesh position={[0, 0.04, 0.02]}><boxGeometry args={[0.42, 0.025, 0.42]} /><meshStandardMaterial color="#0b3b2c" metalness={0.4} roughness={0.45} /></mesh>
      <mesh position={[0, 0.06, 0.02]}><boxGeometry args={[0.14, 0.018, 0.14]} /><meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} /></mesh>
      <mesh position={[0, -0.02, 0.02]}><boxGeometry args={[0.46, 0.025, 0.46]} /><meshStandardMaterial color="#1a2232" metalness={0.6} roughness={0.35} /></mesh>
      <mesh ref={batRef} position={[0, -0.2, -0.08]} castShadow><boxGeometry args={[0.46, 0.18, 0.86]} /><meshStandardMaterial color="#181f2c" metalness={0.35} roughness={0.55} /></mesh>
      <mesh position={[0, -0.2, -0.08]}><boxGeometry args={[0.48, 0.19, 0.12]} /><meshStandardMaterial color="#368BFF" metalness={0.3} roughness={0.6} /></mesh>
      <mesh position={[0.16, -0.14, -0.52]}><boxGeometry args={[0.07, 0.06, 0.09]} /><meshStandardMaterial color="#f59e0b" metalness={0.2} roughness={0.45} /></mesh>
      <group position={[0, -0.17, 0.64]}>
        <mesh position={[0, 0.07, 0]}><boxGeometry args={[0.24, 0.04, 0.18]} /><meshStandardMaterial color="#2a3342" metalness={0.88} roughness={0.25} /></mesh>
        <mesh castShadow><sphereGeometry args={[0.13, 24, 24]} /><meshStandardMaterial color="#141923" metalness={0.85} roughness={0.28} /></mesh>
        <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.085, 0.095, 0.07, 24]} /><meshStandardMaterial color="#6e7c91" metalness={0.95} roughness={0.18} /></mesh>
        <mesh position={[0, 0, 0.136]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.065, 0.065, 0.015, 24]} /><meshStandardMaterial color="#0b1e3b" metalness={0.95} roughness={0.05} emissive="#1d4ed8" emissiveIntensity={viewMode === 'night' ? 1.4 : 0.45} /></mesh>
      </group>
      <mesh position={[0, 0.3, -0.36]}><cylinderGeometry args={[0.016, 0.02, 0.24, 12]} /><meshStandardMaterial color="#202836" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 0.43, -0.36]} castShadow><cylinderGeometry args={[0.13, 0.14, 0.055, 24]} /><meshStandardMaterial color="#1c2331" metalness={0.75} roughness={0.26} /></mesh>
      <mesh position={[0, 0.46, -0.36]}><ringGeometry args={[0.08, 0.1, 24]} /><meshBasicMaterial color="#368BFF" side={THREE.DoubleSide} /></mesh>
      {[-0.42, 0.42].map((lx, i) => (
        <group key={i} position={[lx, -0.36, 0]}>
          <mesh position={[0, 0.14, 0.34]} rotation={[0.15, 0, lx > 0 ? -0.22 : 0.22]}><cylinderGeometry args={[0.02, 0.02, 0.38, 10]} /><meshStandardMaterial map={carbonMap} metalness={0.5} roughness={0.35} /></mesh>
          <mesh position={[0, 0.14, -0.34]} rotation={[-0.15, 0, lx > 0 ? -0.22 : 0.22]}><cylinderGeometry args={[0.02, 0.02, 0.38, 10]} /><meshStandardMaterial map={carbonMap} metalness={0.5} roughness={0.35} /></mesh>
          <mesh position={[lx > 0 ? 0.04 : -0.04, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.024, 0.024, 1.18, 12]} /><meshStandardMaterial color="#1b2230" metalness={0.6} roughness={0.4} /></mesh>
        </group>
      ))}
      {arms.map(({ x, z, led }, i) => {
        const len = Math.hypot(x, z);
        const angle = Math.atan2(x, z);
        return (
          <group key={i} ref={(el) => (armRefs.current[i] = el)}>
            <mesh position={[x * 0.5, 0.02, z * 0.5]} rotation={[Math.PI / 2, 0, -angle]} castShadow><cylinderGeometry args={[0.042, 0.048, len, 16]} /><meshStandardMaterial map={carbonMap} metalness={0.5} roughness={0.35} /></mesh>
            <mesh position={[x * 0.55, 0.065, z * 0.55]} rotation={[0, angle, 0]}><boxGeometry args={[0.14, 0.04, 0.24]} /><meshStandardMaterial color="#1e2738" metalness={0.78} roughness={0.28} /></mesh>
            <mesh position={[x, 0.02, z]} castShadow><cylinderGeometry args={[0.16, 0.14, 0.09, 24]} /><meshStandardMaterial color="#181f2c" metalness={0.8} roughness={0.3} /></mesh>
            <mesh position={[x * 1.07, 0.02, z * 1.07]}><sphereGeometry args={[0.028, 12, 12]} /><meshStandardMaterial color={led} emissive={led} emissiveIntensity={ledBoost} toneMapped={false} /></mesh>
            <mesh position={[x, 0.085, z]}><cylinderGeometry args={[0.105, 0.105, 0.06, 20]} /><meshStandardMaterial color="#c47238" metalness={0.92} roughness={0.25} /></mesh>
            <mesh position={[x, 0.135, z]} castShadow><cylinderGeometry args={[0.135, 0.14, 0.085, 24]} /><meshStandardMaterial color="#7d8a9e" metalness={0.96} roughness={0.18} /></mesh>
            <mesh position={[x, 0.195, z]}><coneGeometry args={[0.055, 0.07, 18]} /><meshStandardMaterial color="#c8d0da" metalness={0.96} roughness={0.15} /></mesh>
            <group position={[x, 0.185, z]} ref={(el) => (rotorRefs.current[i] = el)}>
              <mesh rotation={[0.08, 0, 0]}><boxGeometry args={[1.18, 0.012, 0.072]} /><meshStandardMaterial color="#1a212e" metalness={0.68} roughness={0.26} /></mesh>
              <mesh rotation={[0, Math.PI / 2, 0.08]}><boxGeometry args={[1.18, 0.012, 0.072]} /><meshStandardMaterial color="#1a212e" metalness={0.68} roughness={0.26} /></mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.14, 0.59, 32]} /><meshBasicMaterial color="#93c5fd" transparent opacity={viewMode === 'night' ? 0.16 : 0.11} side={THREE.DoubleSide} /></mesh>
            </group>
          </group>
        );
      })}
      {mode === 'explorer' && activeSubsystem && (
        <mesh ref={pulseRef} position={activeSubsystem.hotspotCoord}>
          <ringGeometry args={[0.12, 0.16, 28]} />
          <meshBasicMaterial color="#368BFF" side={THREE.DoubleSide} transparent opacity={0.85} />
        </mesh>
      )}
      {mode === 'explorer' && hotspots.map((spot) => (
        <Html key={spot.id} position={spot.hotspotCoord} center distanceFactor={6}>
          <button type="button" className={activeSubsystem?.id === spot.id ? 'hotspot-3d-btn active' : 'hotspot-3d-btn'} onClick={() => onSelectHotspot(spot.id)} title={spot.name} aria-label={spot.name} aria-pressed={activeSubsystem?.id === spot.id} />
        </Html>
      ))}
    </group>
  );
}

export default function DroneScene({ resetCount = 0, mode = 'hero', activeSubsystem = null, hotspots = [], onSelectHotspot, exploded = false, viewMode = 'studio', scrollProgressRef = null, hasCustomModel = false }) {
  const controlsRef = useRef();
  const [reduced, setReduced] = React.useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    preference.addEventListener('change', sync);
    sync();
    return () => preference.removeEventListener('change', sync);
  }, []);
  const isNight = viewMode === 'night';
  const isWire = viewMode === 'wireframe';
  const bg = isNight ? '#020408' : isWire ? '#040a16' : '#080B12';

  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: mode === 'explorer' ? [3.2, 1.75, 3.6] : [0.35, 1.15, 3.9], fov: 38 }}>
      <color attach="background" args={[bg]} />
      <ambientLight intensity={isNight ? 0.08 : 0.42} />
      <directionalLight position={[4, 6, 4]} intensity={isNight ? 0.35 : 2.2} />
      <spotLight position={[-4, 3.2, -2.5]} angle={0.5} penumbra={0.85} intensity={isNight ? 2.2 : 3.6} color="#368BFF" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={isNight ? 0.4 : 2.6} position={[0, 5, -2]} scale={[10, 2, 1]} color="#C8D0DA" />
        <Lightformer form="ring" intensity={isNight ? 1.5 : 3.0} position={[-5, 2, 3]} scale={4} color="#368BFF" />
      </Environment>
      {!reduced && <Sparkles count={28} scale={[8, 4.5, 6]} size={1.2} speed={0.22} opacity={isNight ? 0.45 : 0.28} color="#368BFF" />}
      <gridHelper args={[14, 28, isWire ? '#368BFF' : '#1e3a5f', '#101828']} position={[0, -0.93, 0]} />
      <ContactShadows position={[0, -0.92, 0]} opacity={isNight ? 0.8 : 0.62} scale={9} blur={2.4} />
      <CameraRig resetCount={resetCount} mode={mode} activeSubsystem={activeSubsystem} controlsRef={controlsRef} scrollProgressRef={scrollProgressRef} reduced={reduced} />
      <Suspense fallback={null}>
        {hasCustomModel ? (
          <GLBDrone url="/models/aerovex-drone.glb" mode={mode} activeSubsystem={activeSubsystem} hotspots={hotspots} onSelectHotspot={onSelectHotspot} viewMode={viewMode} reduced={reduced} />
        ) : (
          <RealisticDrone mode={mode} activeSubsystem={activeSubsystem} hotspots={hotspots} onSelectHotspot={onSelectHotspot} exploded={exploded} viewMode={viewMode} reduced={reduced} />
        )}
      </Suspense>
      {mode === 'explorer' && <OrbitControls ref={controlsRef} enablePan={false} enableDamping minDistance={1.8} maxDistance={6.8} />}
    </Canvas>
  );
}

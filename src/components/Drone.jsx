import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Float, Grid, OrbitControls } from "@react-three/drei"
import * as THREE from "three"

const tmp = new THREE.Color()

function Drone() {
  const mats = useRef([])
  const rotors = useRef([])
  const group = useRef()

  const reg = (i) => (el) => { mats.current[i] = el }
  const spin = (i) => (el) => { rotors.current[i] = el }

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    // Color cycle: each part gets a different hue offset
    mats.current.forEach((m, i) => {
      if (!m) return
      tmp.setHSL((t * 0.08 + i * 0.07) % 1, 1, 0.55)
      m.color.copy(tmp)
      m.emissive.copy(tmp)
    })

    // Spin rotors
    rotors.current.forEach((r) => { if (r) r.rotation.y += 0.4 })

    // Gentle sway
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.3) * 0.4
    }
  })

  const armPositions = [
    [1.1, 0, 1.1], [-1.1, 0, 1.1], [1.1, 0, -1.1], [-1.1, 0, -1.1],
  ]

  return (
    <group ref={group} scale={1.2}>
      {/* Body */}
      <mesh>
        <boxGeometry args={[1.4, 0.35, 1.4]} />
        <meshStandardMaterial ref={reg(0)} emissiveIntensity={0.6} roughness={0.3} metalness={0.2} />
      </mesh>

      {/* LED strip on the front */}
      <mesh position={[0, 0.05, 0.75]}>
        <boxGeometry args={[1.0, 0.08, 0.05]} />
        <meshStandardMaterial ref={reg(1)} emissiveIntensity={2} />
      </mesh>

      {/* Arms, rotors, and rotor rings */}
      {armPositions.map((pos, i) => (
        <group key={i}>
          {/* Arm */}
          <mesh
            position={[pos[0] / 2, 0, pos[2] / 2]}
            rotation={[0, Math.atan2(pos[0], pos[2]), 0]}
          >
            <boxGeometry args={[0.12, 0.12, 1.6]} />
            <meshStandardMaterial ref={reg(2 + i)} emissiveIntensity={0.4} />
          </mesh>

          {/* Motor */}
          <mesh position={[pos[0], 0.18, pos[2]]}>
            <cylinderGeometry args={[0.18, 0.18, 0.2, 24]} />
            <meshStandardMaterial ref={reg(6 + i)} emissiveIntensity={0.8} />
          </mesh>

          {/* Spinning rotor blade */}
          <group ref={spin(i)} position={[pos[0], 0.32, pos[2]]}>
            <mesh>
              <boxGeometry args={[1.3, 0.03, 0.12]} />
              <meshStandardMaterial ref={reg(10 + i)} transparent opacity={0.85} emissiveIntensity={0.5} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <boxGeometry args={[1.3, 0.03, 0.12]} />
              <meshStandardMaterial ref={reg(10 + i)} transparent opacity={0.85} emissiveIntensity={0.5} />
            </mesh>
          </group>

          {/* Glowing ring under rotor */}
          <mesh position={[pos[0], 0.02, pos[2]]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.4, 0.03, 12, 48]} />
            <meshStandardMaterial ref={reg(14 + i)} emissiveIntensity={2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function DroneScene() {
  return (
    <>
      <color attach="background" args={["#070b14"]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 4]} intensity={1.2} />
      <pointLight position={[-3, 2, -2]} intensity={2} color="#ff4fd8" />
      <pointLight position={[3, 1, -3]} intensity={2} color="#36e5ff" />

      <Float speed={2} rotationIntensity={0.3} floatIntensity={1.2}>
        <Drone />
      </Float>

      <Grid
        position={[0, -1.2, 0]}
        args={[20, 20]}
        cellColor="#1e3a5f"
        sectionColor="#2f7cff"
        fadeDistance={14}
        infiniteGrid
      />

      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.6} />
    </>
  )
}

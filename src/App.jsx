import { Canvas } from "@react-three/fiber"
import DroneScene from "./components/Drone.jsx"
import "./App.css"

export default function App() {
  return (
    <div className="page">
      <nav className="nav">
        <div className="logo">AEROVEX</div>
        <div className="links">
          <a>HOME</a><a>ABOUT</a><a>TECHNOLOGY</a><a>3D EXPLORER</a>
          <a>SPECS</a><a>CAPABILITIES</a><a>GALLERY</a><a>CONTACT</a>
        </div>
        <button className="btn-outline">EXPLORE 3D</button>
      </nav>

      <main className="hero">
        <div className="hero-text">
          <p className="eyebrow">AEROVEX // COMPUTER ENGINEERING FYP</p>
          <h1>ENGINEERING THE FUTURE OF FLIGHT.</h1>
          <p className="desc">
            An interactive 3D drone technology platform presenting UAV system
            architecture, embedded avionics, power distribution, and flight
            engineering principles.
          </p>
          <div className="cta">
            <button className="btn-primary">EXPLORE 3D MODEL →</button>
            <button className="btn-outline">VIEW SPECIFICATIONS</button>
          </div>
        </div>

        <div className="viewer">
          <div className="badge">X-FRAME DIGITAL TWIN // LIVE</div>
          <Canvas camera={{ position: [4, 2.5, 5], fov: 45 }}>
            <DroneScene />
          </Canvas>
          <div className="viewer-footer">
            <span>DRAG TO ROTATE</span>
            <span>WEBGL2 LIVE</span>
          </div>
        </div>
      </main>
    </div>
  )
}

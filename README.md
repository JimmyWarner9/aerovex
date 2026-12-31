# AEROVEX

Explore a quadcopter in 3D and trace how nine subsystems work together. Rotate the model, select a component, and see which signals it receives and what it sends back.

**[Open the live demo](https://aerovex-eight.vercel.app/)** · [Run locally](#getting-started) · [Use your own model](#custom-3d-model)

[![Orbiting the quadcopter with the flight controller selected and its inputs and outputs visible](docs/media/orbit.webp)](https://aerovex-eight.vercel.app/)

## Follow a motor command

What connects a change in tilt to a spinning propeller? Open **3D Explorer** and select these entries from the list or the glowing markers. Drag to orbit and scroll to zoom.

1. **IMU Sensors (SUB-07)** measure acceleration and angular velocity.
2. **Flight Controller (SUB-01)** uses those measurements to compute motor commands.
3. **Electronic Speed Controller (SUB-03)** receives a DShot command from the flight controller and DC power from the power distribution board. The two inputs appear side by side in the panel below.
4. **Brushless DC Motors (SUB-02)** turn the controller’s three-phase output into torque. **Propellers (SUB-04)** turn that rotation into thrust.

![Electronic speed controller selected, with PDB power and DShot inputs on the left and three-phase motor output on the right](docs/media/speed-controller.jpg)

Select **Reset** to return to the flight controller. The explorer illustrates system architecture. The values shown are design information, not live telemetry.

<details>
<summary>View the landing page and display controls</summary>

![Aerovex landing page with a rotating drone, sound controls and the Explore 3D Model button](docs/media/overview.jpg)

The landing page includes animated backgrounds, optional audio, and reduced-motion support. The explorer loads the bundled GLB by default. Choose **Explode** to switch to a schematic that separates the arms, battery and top plate. **Assemble** restores the loaded model without changing your subsystem selection.

</details>

## 3D subsystem explorer

The explorer maps the drone's major engineering subsystems:

| Code | Subsystem |
| --- | --- |
| SUB-01 | Flight Controller |
| SUB-02 | Brushless DC Motors |
| SUB-03 | Electronic Speed Controllers |
| SUB-04 | Propellers |
| SUB-05 | LiPo Battery |
| SUB-06 | GPS Module |
| SUB-07 | IMU Sensors |
| SUB-08 | Communication Module |
| SUB-09 | Power Distribution System |

Subsystem metadata is defined in `src/data/engineeringData.js`. Each entry includes its function, purpose, input signals, output signals, specification status, and 3D hotspot position.

## Technology

- React 18
- Vite
- React Three Fiber
- Three.js
- Drei
- GSAP and ScrollTrigger
- Framer Motion
- Lucide React

## Getting started

### Prerequisites

- Node.js 22.12.0 or newer, or Node.js 20.x starting at 20.19.0 (required by Vite and its React plugin)
- npm

### Installation

```bash
git clone https://github.com/JimmyWarner9/aerovex.git
cd aerovex
npm install
```

### Development

```bash
npm run dev
```

Vite will print the local development URL, usually `http://localhost:5173`.

### Production build

```bash
npm run build
npm run preview
```

The optimized build is generated in `dist/`.

## Project structure

```text
public/
  audio/       Audio tracks
  models/      Custom drone GLB asset
  video/       Hero and body backgrounds
src/
  components/
    canvas/    React Three Fiber scene and drone models
  data/        UAV subsystem and engineering metadata
  hooks/       GSAP animation hooks
  styles/      Design tokens and global styles
  App.jsx      Page structure and interactions
  main.jsx     Application entry point
```

## Custom 3D model

To replace the bundled drone, export your model as a binary glTF file (`.glb`) and overwrite this file:

```text
public/models/aerovex-drone.glb
```

Reload the page after replacing the model. The scene centers and scales the custom model automatically.

### Troubleshooting the default drone

If the procedural drone still appears, open the browser’s Network panel, reload, and inspect the `HEAD` request to `/models/aerovex-drone.glb`. The app selects the custom model only when this request succeeds with a 2xx status and the response is not HTML.

- **404:** Check the filename and capitalization. For a production build, confirm that `dist/models/aerovex-drone.glb` exists.
- **200 with `text/html`:** Check whether the host is serving `index.html` for the asset path. Serve static files before applying a catch-all route.
- **405:** Configure the host to allow `HEAD` as well as `GET` for static assets.

## Deployment

The repository includes a Vercel configuration for a Vite build:

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`

## Engineering status

Several performance and hardware values are intentionally marked as pending because they require component selection or bench testing. This includes exact flight-controller hardware, motor KV ratings, battery capacity, flight time, and propulsion test results.
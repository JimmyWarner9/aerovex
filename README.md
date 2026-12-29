# AEROVEX

**Engineering the future of flight.**

AEROVEX is an interactive UAV engineering experience built for inspecting drone architecture in real time. It combines a browser-native 3D digital twin, subsystem signal-flow information, animated technical visuals, and responsive engineering specifications in a focused dark-interface experience.

[Live demo](https://aerovex-eight.vercel.app)

## Highlights

- Interactive hero with a real-time WebGL 3D drone
- 360-degree orbit and zoom controls
- Exploded and assembled inspection modes
- Nine selectable UAV subsystems with inputs and outputs
- Automatic camera focus for the selected subsystem
- Animated background video, GSAP transitions, and scroll progress
- Audio track controls with multiple theme options
- Responsive navigation and mobile layout
- Reduced-motion support
- Custom GLB model support through `public/models/aerovex-drone.glb`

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
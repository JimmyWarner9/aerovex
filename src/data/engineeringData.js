export const NAV_ITEMS = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'technology', label: 'TECHNOLOGY' },
  { id: 'explorer', label: '3D EXPLORER' },
  { id: 'specifications', label: 'SPECS' },
  { id: 'capabilities', label: 'CAPABILITIES' },
  { id: 'gallery', label: 'GALLERY' },
  { id: 'contact', label: 'CONTACT' },
];

export const TECH_PILLARS = [
  { code: 'TECH-01', title: 'Embedded Avionics & Control', desc: 'Closed-loop PID stabilization fusing high-rate IMU attitude measurements with GNSS positioning on a real-time microcontroller stack.' },
  { code: 'TECH-02', title: 'Propulsion & Power Electronics', desc: 'High-efficiency BLDC motors paired with 3-phase ESC commutation and regulated power distribution for balanced thrust-to-weight response.' },
  { code: 'TECH-03', title: 'Browser-Native 3D Telemetry', desc: 'Hardware-accelerated WebGL2 rendering via React Three Fiber enabling zero-install subsystem inspection across desktop and mobile devices.' },
];

export const CAPABILITIES = [
  { code: 'CAP-01', title: 'Autonomous Waypoint Architecture', desc: 'Supports pre-planned GNSS missions, position hold, and Return-to-Home failsafe triggers coordinated through the flight controller.' },
  { code: 'CAP-02', title: 'Live Power & Signal Mapping', desc: 'Interactive dependency inspection visualizes how DC power rails, SPI/UART buses, and DShot motor signals flow across all 9 UAV subsystems.' },
  { code: 'CAP-03', title: 'Modular Payload Integration', desc: 'Carbon-frame mounting geometry designed to accommodate optical sensors, telemetry transceivers, or environmental probes without rebalancing.' },
  { code: 'CAP-04', title: 'Academic Digital Twin Workflow', desc: 'Bridges CAD modeling and web engineering so FYP evaluators can inspect hardware architecture directly in a browser without native CAD software.' },
];

export const GALLERY_ITEMS = [
  { id: 'g1', tag: 'CAD-01 // AIRFRAME', title: 'X-Frame Carbon Chassis', summary: 'Symmetrical quad-arm geometry engineered for torsional rigidity, vibration isolation, and rapid field maintenance.' },
  { id: 'g2', tag: 'AVIONICS-02 // STACK', title: 'Flight Controller & PDB Bus', summary: 'Centralized dual-layer mounting isolates sensitive 5V avionics and IMU gyros from high-current ESC switching noise.' },
  { id: 'g3', tag: 'PROP-03 // THRUST', title: 'BLDC & 3-Phase ESC Assembly', summary: 'Counter-rotating CW/CCW rotor pairs neutralize net yaw torque while delivering rapid differential pitch and roll authority.' },
  { id: 'g4', tag: 'NAV-04 // SENSING', title: 'GNSS Mast & IMU Fusion', summary: 'Elevated magnetometer and GPS antenna reduce electromagnetic interference from the main LiPo power rail.' },
  { id: 'g5', tag: 'WEBGL-05 // RENDER', title: 'Real-Time PBR Lighting Rig', summary: 'Three-point studio Key, Titanium Overhead, and Signal-Blue Rim lighting highlights matte carbon and brushed aluminum surfaces.' },
  { id: 'g6', tag: 'FYP-06 // TELEMETRY', title: 'Subsystem Dependency Matrix', summary: 'Schema-driven engineering records separate verified architectural facts from hardware parameters marked [Pending Test].' },
];

export const UAV_SUBSYSTEMS = [
  { id: 'fc', code: 'SUB-01', name: 'Flight Controller (FC)', functionText: 'Central embedded microcontroller executing flight stabilization firmware.', purpose: 'Computes PID control loops and fuses sensor data into motor commands.', interactions: 'Reads IMU, GPS, and RC inputs; outputs PWM/DShot to ESCs.', specStatus: '[Pending Selection]', hotspotCoord: [0, 0.2, 0], inputs: ['IMU (SPI)', 'GPS (UART)', 'PDB (5V BEC)'], outputs: ['ESC (PWM/DShot)', 'Telemetry'] },
  { id: 'bldc', code: 'SUB-02', name: 'Brushless DC (BLDC) Motors', functionText: 'Electromechanical actuators converting electrical energy into thrust.', purpose: 'Deliver high torque-to-weight efficiency without brush wear.', interactions: 'Driven by 3-phase ESC waveforms; coupled to propellers.', specStatus: '[Pending Selection]', hotspotCoord: [1.1, 0.15, 0.85], inputs: ['ESC (3-Phase AC)'], outputs: ['Propeller Torque'] },
  { id: 'esc', code: 'SUB-03', name: 'Electronic Speed Controller (ESC)', functionText: 'Power electronics regulating motor speed and direction.', purpose: 'Converts DC battery power into timed 3-phase signals.', interactions: 'Draws DC from PDB, reads FC signals, drives BLDC motors.', specStatus: '[Pending Selection]', hotspotCoord: [0.6, 0.08, 0.5], inputs: ['PDB (DC)', 'FC (DShot)'], outputs: ['BLDC (3-Phase)'] },
  { id: 'propellers', code: 'SUB-04', name: 'Propellers', functionText: 'Aerodynamic airfoils generating lift and thrust vectors.', purpose: 'Convert motor torque into airflow; CW/CCW pairs cancel yaw.', interactions: 'Mounted on BLDC shafts; load determines ESC current draw.', specStatus: '[TBD]', hotspotCoord: [-1.1, 0.25, 0.85], inputs: ['BLDC Torque'], outputs: ['Lift & Thrust'] },
  { id: 'lipo', code: 'SUB-05', name: 'LiPo Battery', functionText: 'High-discharge rechargeable energy storage pack.', purpose: 'Supplies high burst current while minimizing mass.', interactions: 'Feeds PDB; monitored by FC for low-voltage fail-safe.', specStatus: '[Pending Test]', hotspotCoord: [0, -0.18, -0.1], inputs: ['Balance Charger'], outputs: ['PDB Main Bus'] },
  { id: 'gps', code: 'SUB-06', name: 'GPS Module', functionText: 'Satellite navigation receiver computing position and velocity.', purpose: 'Enables position hold, waypoints, and Return-to-Home.', interactions: 'UART/I2C link to FC with integrated magnetometer.', specStatus: '[Pending Test]', hotspotCoord: [0, 0.36, -0.35], inputs: ['GNSS Signal', '5V Rail'], outputs: ['Position / Heading'] },
  { id: 'imu', code: 'SUB-07', name: 'IMU Sensors', functionText: '3-axis accelerometer and 3-axis gyroscope unit.', purpose: 'Measures attitude rates at high frequency for stability.', interactions: 'SPI connection feeding sensor-fusion filters on FC.', specStatus: '[Pending Selection]', hotspotCoord: [0, 0.14, 0.25], inputs: ['Airframe Motion'], outputs: ['Accel + Gyro Rates'] },
  { id: 'comms', code: 'SUB-08', name: 'Communication Module', functionText: 'RF transceiver handling pilot uplink and telemetry downlink.', purpose: 'Maintains low-latency control and live status link.', interactions: 'Serial link (SBUS/CRSF/MAVLink) to FC.', specStatus: '[Pending Selection]', hotspotCoord: [0, 0.05, -0.65], inputs: ['Ground RF', 'FC TX'], outputs: ['FC RX Commands'] },
  { id: 'pdb', code: 'SUB-09', name: 'Power Distribution System (PDB)', functionText: 'High-current routing board and voltage regulation hub.', purpose: 'Splits battery power to ESCs and regulates 5V avionics rail.', interactions: 'Bridges LiPo battery to ESCs and Flight Controller.', specStatus: '[Pending Selection]', hotspotCoord: [0, -0.05, 0], inputs: ['LiPo Main DC'], outputs: ['ESC DC', '5V BEC'] },
];

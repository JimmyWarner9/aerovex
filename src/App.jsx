import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Maximize2, Menu, RotateCcw, X } from 'lucide-react';
import DroneScene from './components/canvas/DroneScene';
import FlightBackdrop from './components/FlightBackdrop';
import { CAPABILITIES, GALLERY_ITEMS, NAV_ITEMS, TECH_PILLARS, UAV_SUBSYSTEMS } from './data/engineeringData';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const rootRef = useRef(null);
  const [activeId, setActiveId] = useState(UAV_SUBSYSTEMS[0].id);
  const [activeNav, setActiveNav] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [sent, setSent] = useState(false);
  const current = UAV_SUBSYSTEMS.find((s) => s.id === activeId) || UAV_SUBSYSTEMS[0];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', { y: 28, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' });
      gsap.fromTo('.hero-drone', { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.15, delay: 0.2, ease: 'power3.out' });
      gsap.utils.toArray('.reveal-block').forEach((el) => {
        gsap.from(el, {
          y: 36, opacity: 0, duration: 0.75, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 84%', once: true },
        });
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActiveNav(e.target.id); }),
      { rootMargin: '-40% 0px -50% 0px' }
    );
    NAV_ITEMS.forEach(({ id }) => { const n = document.getElementById(id); if (n) observer.observe(n); });
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} className="app-root">
      <FlightBackdrop />
      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#home" className="brand-logo">AEROVEX</a>
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}><a href={`#${item.id}`} className={activeNav === item.id ? 'nav-link active' : 'nav-link'}>{item.label}</a></li>
            ))}
          </ul>
          <a href="#explorer" className="btn btn-secondary nav-cta-desktop">EXPLORE 3D</a>
          <button type="button" className="mobile-menu-btn" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle Menu">
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-drawer">
          {NAV_ITEMS.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="nav-link" style={{ fontSize: '1rem' }} onClick={() => setMenuOpen(false)}>{item.label}</a>
          ))}
        </div>
      )}

      <section id="home" className="hero-section tech-grid-bg">
        <div className="container hero-grid">
          <div>
            <span className="mono-label hero-stagger">AEROVEX // COMPUTER ENGINEERING FYP</span>
            <h1 className="hero-title hero-stagger">ENGINEERING THE<br />FUTURE OF FLIGHT.</h1>
            <p className="section-lead hero-stagger">An interactive 3D drone technology platform presenting UAV system architecture, embedded avionics, power distribution, and flight engineering principles.</p>
            <div className="hero-actions hero-stagger">
              <a href="#explorer" className="btn btn-primary">EXPLORE 3D MODEL <ArrowRight size={15} /></a>
              <a href="#specifications" className="btn btn-secondary">VIEW SPECIFICATIONS</a>
            </div>
          </div>
          <div className="viewport-slot hero-drone">
            <div className="viewport-hud-bar"><span className="status-tag live">X-FRAME DIGITAL TWIN // LIVE</span></div>
            <div className="canvas-stage"><DroneScene mode="hero" /></div>
            <div className="viewport-hud-bar"><span>MOVE CURSOR FOR PARALLAX</span><span>WEBGL2 LIVE</span></div>
          </div>
        </div>
        <div className="hero-telemetry">
          <div className="container hero-telemetry-inner">
            <span>ARCHITECTURE // QUAD-ROTOR UAV DIGITAL TWIN</span>
            <span>SUBSYSTEMS MAPPED // 09 CORE MODULES</span>
            <span>STATUS // INTERACTIVE PROTOTYPE</span>
          </div>
        </div>
      </section>

      <section id="about" className="section-block">
        <div className="container reveal-block">
          <div className="two-col-grid">
            <div><span className="mono-label">01 // ABOUT AEROVEX</span><h2 className="section-title">Bridging UAV Systems &amp; Real-Time 3D Visualization.</h2></div>
            <p className="section-lead">AEROVEX replaces static 2D hardware tables with an interactive browser-native 3D platform so evaluators and students can inspect how flight controllers, ESCs, BLDC motors, sensors, and power distribution operate together.</p>
          </div>
          <div className="pillars-strip">
            {[['09', 'Core UAV Subsystems'], ['360 DEG', 'Interactive WebGL Orbit'], ['60 FPS', 'Target Desktop Render'], ['ZERO', 'Install Required']].map(([val, lbl]) => (
              <div className="pillar-cell" key={lbl}><div className="pillar-value">{val}</div><div className="pillar-label">{lbl}</div></div>
            ))}
          </div>
        </div>
      </section>

      <section id="technology" className="section-block tech-grid-bg">
        <div className="container reveal-block">
          <div className="section-header">
            <span className="mono-label">02 // CORE TECHNOLOGY</span>
            <h2 className="section-title">Three-Layer UAV &amp; Web Engineering Stack.</h2>
          </div>
          <div className="tech-grid">
            {TECH_PILLARS.map((t) => (
              <div className="tech-col" key={t.code}><span className="mono-label">{t.code}</span><h3>{t.title}</h3><p>{t.desc}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="explorer" className="section-block">
        <div className="container reveal-block">
          <span className="mono-label">03 // INTERACTIVE 3D EXPLORER</span>
          <h2 className="section-title">9-Subsystem Inspection &amp; Signal Flow.</h2>
          <div className="explorer-shell">
            <div className="viewport-slot">
              <div className="viewport-hud-bar">
                <span className="status-tag">360 ORBIT // DRAG &amp; ZOOM</span>
                <button type="button" className="hotspot-chip" onClick={() => setActiveId('fc')}><RotateCcw size={12} /> RESET</button>
              </div>
              <div className="canvas-stage"><DroneScene mode="explorer" activeSubsystem={current} hotspots={UAV_SUBSYSTEMS} onSelectHotspot={setActiveId} /></div>
              <div className="viewport-hud-bar"><span>CLICK GLOWING NODES ON DRONE</span><span>LOCKED // {current.code}</span></div>
            </div>
            <div className="explorer-panel">
              <div>
                <span className="mono-label">{current.code} // ACTIVE SUBSYSTEM</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '0.4rem 0 0.6rem' }}>{current.name}</h3>
                <p style={{ color: 'var(--neutral-titanium)', fontSize: '0.92rem' }}><strong>Function:</strong> {current.functionText}</p>
                <p style={{ color: 'var(--neutral-titanium)', fontSize: '0.92rem', marginTop: '0.4rem' }}><strong>Purpose:</strong> {current.purpose}</p>
                <div className="signal-flow-box" style={{ marginTop: '0.85rem' }}>
                  <div><span className="mono-label" style={{ fontSize: '0.65rem' }}>INPUTS</span><div>{current.inputs.map((x) => <span className="flow-pill" key={x}>{x}</span>)}</div></div>
                  <div><span className="mono-label" style={{ fontSize: '0.65rem' }}>OUTPUTS</span><div>{current.outputs.map((x) => <span className="flow-pill out" key={x}>{x}</span>)}</div></div>
                </div>
              </div>
              <div className="subsystem-list">
                {UAV_SUBSYSTEMS.map((sub) => (
                  <button key={sub.id} type="button" className={activeId === sub.id ? 'subsystem-tab active' : 'subsystem-tab'} onClick={() => setActiveId(sub.id)}>
                    <span>{sub.name}</span><span className="mono-label">{sub.code}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="specifications" className="section-block tech-grid-bg">
        <div className="container reveal-block">
          <span className="mono-label">04 // TECHNICAL SPECIFICATIONS</span>
          <h2 className="section-title">Schema-Driven Engineering Parameters.</h2>
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--hairline)' }}>
            {[['Flight Controller', '[Pending Selection]', 'PID loop frequency and MCU class to be verified on bench'],
              ['Propulsion', 'BLDC + ESC (CW/CCW)', 'Exact KV rating and thrust-to-weight ratio [Pending Test]'],
              ['Power System', 'LiPo + Regulated PDB', 'Cell count (S), mAh capacity, and flight time [Pending Test]'],
              ['Navigation & Sensing', 'GNSS + 6-Axis IMU', 'UART/SPI bus telemetry and compass calibration [Pending Test]'],
              ['Web 3D Pipeline', 'GLB / GLTF (Draco)', 'Target < 5 MB asset budget for 60 FPS desktop rendering']].map(([k, v, n]) => (
              <div className="spec-row" key={k}>
                <div className="mono-label" style={{ color: 'var(--neutral-titanium)' }}>{k}</div>
                <div style={{ fontFamily: 'var(--font-display)', color: v.includes('[') ? 'var(--status-warning)' : '#fff' }}>{v}</div>
                <div style={{ color: 'var(--neutral-titanium)', fontSize: '0.92rem' }}>{n}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="capabilities" className="section-block">
        <div className="container reveal-block">
          <div className="section-header">
            <span className="mono-label">05 // SYSTEM CAPABILITIES</span>
            <h2 className="section-title">Engineered for Precision &amp; Academic Clarity.</h2>
          </div>
          <div className="capabilities-grid">
            {CAPABILITIES.map((c) => (
              <div className="capability-cell" key={c.code}><span className="mono-label">{c.code}</span><h3>{c.title}</h3><p>{c.desc}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="gallery" className="section-block tech-grid-bg">
        <div className="container reveal-block">
          <div className="section-header">
            <span className="mono-label">06 // ENGINEERING GALLERY</span>
            <h2 className="section-title">Architecture &amp; Subsystem Blueprints.</h2>
          </div>
          <div className="gallery-grid">
            {GALLERY_ITEMS.map((item) => (
              <button key={item.id} type="button" className="gallery-card" onClick={() => setLightbox(item)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span className="mono-label">{item.tag}</span><Maximize2 size={14} color="#368BFF" />
                </div>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', marginBottom: '0.35rem' }}>{item.title}</h3>
                  <p style={{ color: 'var(--neutral-titanium)', fontSize: '0.84rem' }}>{item.summary}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {lightbox && (
          <motion.div className="lightbox-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}>
            <motion.div className="lightbox-dialog" initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.94, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span className="mono-label">{lightbox.tag}</span>
                <button type="button" className="hotspot-chip" onClick={() => setLightbox(null)}><X size={13} /> CLOSE</button>
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '0.75rem' }}>{lightbox.title}</h3>
              <p style={{ color: 'var(--neutral-titanium)', fontSize: '0.98rem' }}>{lightbox.summary}</p>
              <div style={{ marginTop: '1.5rem', padding: '1rem', border: '1px solid var(--hairline)', background: '#080b12', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--status-warning)' }}>
                CAD RENDER SLOT // READY FOR FINAL HIGH-RESOLUTION EXPORT
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer id="contact" className="section-block">
        <div className="container reveal-block">
          <div className="two-col-grid">
            <div><span className="mono-label">07 // PROJECT CONTACT</span><h2 className="section-title">Connect With AEROVEX.</h2><p className="section-lead">Computer Engineering Final Year Project inquiry &amp; technical documentation portal.</p></div>
            <div>
              {sent ? <div className="grid-card"><span className="mono-label" style={{ color: 'var(--status-success)' }}>INQUIRY LOGGED</span><p style={{ marginTop: '0.6rem', color: 'var(--neutral-titanium)' }}>Thank you for contacting the AEROVEX team.</p></div> : (
                <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <input required placeholder="Full Name / Organization" className="form-input" />
                  <input required type="email" placeholder="Email Address" className="form-input" />
                  <textarea required rows="3" placeholder="Message" className="form-input" />
                  <button type="submit" className="btn btn-primary">SUBMIT INQUIRY</button>
                </form>
              )}
            </div>
          </div>
          <div className="footer-bottom">
            <span>AEROVEX // INTERACTIVE 3D UAV SHOWCASE</span>
            <span>COMPUTER ENGINEERING FINAL YEAR PROJECT</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

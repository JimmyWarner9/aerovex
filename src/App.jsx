import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
import { ArrowRight, Layers, Menu, RotateCcw, X } from 'lucide-react';
const Scene = React.lazy(() => import('./components/canvas/DroneScene'));
import { useAerovexGsap } from './hooks/useAerovexGsap';
import HeroVideoBackground from './components/HeroVideoBackground';
import BodyVideoBackground from './components/BodyVideoBackground';
import AudioToggle from './components/AudioToggle';
import { UAV_SUBSYSTEMS } from './data/engineeringData';

class DroneScene extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous) {
    if (this.state.failed && previous.hasCustomModel && !this.props.hasCustomModel) {
      this.setState({ failed: false });
    }
  }

  retry = () => {
    if (this.props.hasCustomModel) this.props.onModelFallback();
    this.setState({ failed: false });
  };

  render() {
    const style = { padding: '5rem 1.5rem', textAlign: 'center' };
    if (this.state.failed) {
      return (
        <div style={style} role="status">
          <p>3D view unavailable. You can still explore the subsystem list.</p>
          <button type="button" className="btn btn-secondary" onClick={this.retry}>
            {this.props.hasCustomModel ? 'Use schematic' : 'Retry 3D'}
          </button>
          <a className="btn btn-secondary" href="#subsystems">Subsystem list</a>
        </div>
      );
    }
    return (
      <React.Suspense fallback={<div style={style} role="status">Loading 3D model…</div>}>
        <Scene {...this.props} />
      </React.Suspense>
    );
  }
}

function useMotionPreferences() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    const update = () => {
      setReduced(motion.matches);
      setEnabled(!motion.matches && !connection?.saveData);
    };
    update();
    motion.addEventListener('change', update);
    connection?.addEventListener('change', update);
    return () => {
      motion.removeEventListener('change', update);
      connection?.removeEventListener('change', update);
    };
  }, []);
  return { reduced, showVideo: enabled };
}

export default function App() {
  const { reduced, showVideo } = useMotionPreferences();
  const heroRef = useRef(null);
  const spotRef = useRef(null);
  const [resetCount, setResetCount] = useState(0);
  const [viewMode, setViewMode] = useState('studio');
  const [exploded, setExploded] = useState(false);
  const scrollProgressRef = useRef(0);
  const [activeId, setActiveId] = useState(UAV_SUBSYSTEMS[0].id);
  const [activeNav, setActiveNav] = useState('home');
  const [scrollPct, setScrollPct] = useState(0);
  const menuButton = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const mobile = window.matchMedia('(max-width: 960px)');
    const onResize = () => { if (!mobile.matches) setMenuOpen(false); };
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    mobile.addEventListener('change', onResize);
    document.addEventListener('keydown', onKey);
    return () => {
      mobile.removeEventListener('change', onResize);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    const updateProgress = () => {
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const percent = range > 0 ? 100 * window.scrollY / range : 0;
      setScrollPct(Math.max(0, Math.min(100, percent)));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    const resize = window.ResizeObserver && new ResizeObserver(updateProgress);
    resize?.observe(document.body);
    const sections = window.IntersectionObserver && new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      }
    }, { rootMargin: '-40% 0px -50% 0px' });
    for (const id of ['home', 'about', 'explorer', 'specifications', 'contact']) {
      const section = document.getElementById(id);
      if (section) sections?.observe(section);
    }
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      resize?.disconnect();
      sections?.disconnect();
    };
  }, []);
  const [hasCustomModel, setHasCustomModel] = useState(false);
  useEffect(() => { fetch('/models/aerovex-drone.glb', { method: 'HEAD' }).then((r) => { if (r.ok && !r.headers.get('content-type')?.includes('text/html')) setHasCustomModel(true); }).catch(() => {}); }, []);
  useAerovexGsap(activeId, reduced);
  const current = UAV_SUBSYSTEMS.find((s) => s.id === activeId) || UAV_SUBSYSTEMS[0];

  useEffect(() => {
    if (reduced) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: document.documentElement, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { scrollProgressRef.current = s.progress; } });
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('.hero-frame-line.h-top, .hero-frame-line.h-bot', { scaleX: 0, duration: 1.0, stagger: 0.1 }, 0)
        .from('.hero-frame-line.v-left, .hero-frame-line.v-right', { scaleY: 0, duration: 1.0, stagger: 0.1 }, 0.05)
                .from('.hero-line-inner', { yPercent: 110, duration: 0.95, stagger: 0.12 }, 0.2)
        .from('.hero-copy-fade', { y: 20, opacity: 0, duration: 0.75, stagger: 0.1 }, 0.45)
        .fromTo(
          '.hero-viewport-reveal',
          { clipPath: 'inset(100% 0% 0% 0%)', scale: 0.96, opacity: 0.4 },
          { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1, duration: 1.1, ease: 'power3.inOut' },
          0.25
        );
    }, heroRef);

    const spot = spotRef.current;
    const originalTransform = spot.style.transform;
    const xTo = gsap.quickTo(spot, 'x', { duration: 0.85, ease: 'power3.out' });
    const yTo = gsap.quickTo(spot, 'y', { duration: 0.85, ease: 'power3.out' });
    const onMove = (e) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      if (e.clientY > rect.bottom) return;
      xTo((e.clientX / rect.width - 0.5) * 140);
      yTo((e.clientY / rect.height - 0.5) * 110);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      ctx.revert();
      window.removeEventListener('pointermove', onMove);
      xTo.tween.kill();
      yTo.tween.kill();
      spot.style.transform = originalTransform;
    };
  }, [reduced]);

  return (
    <div>
      <a className="skip-section" href="#home">Skip to content</a>
      <a className="skip-section" href="#explorer">Skip to 3D explorer</a>
      {showVideo && <BodyVideoBackground />}
      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#home" className="brand-logo" onClick={() => setMenuOpen(false)}>AEROVEX</a>
          <nav aria-label="Primary" className="desktop-links"><ul className="nav-links">
            <li><a href="#home" aria-current={activeNav === "home" ? 'location' : undefined} className={activeNav === "home" ? "nav-link active" : "nav-link"}>HOME</a></li>
            <li><a href="#about" aria-current={activeNav === "about" ? 'location' : undefined} className={activeNav === "about" ? "nav-link active" : "nav-link"}>ABOUT</a></li>
            <li><a href="#explorer" aria-current={activeNav === "explorer" ? 'location' : undefined} className={activeNav === "explorer" ? "nav-link active" : "nav-link"}>3D EXPLORER</a></li>
            <li><a href="#specifications" aria-current={activeNav === "specifications" ? 'location' : undefined} className={activeNav === "specifications" ? "nav-link active" : "nav-link"}>SPECS</a></li>
            <li><a href="#contact" aria-current={activeNav === "contact" ? 'location' : undefined} className={activeNav === "contact" ? "nav-link active" : "nav-link"}>CONTACT</a></li>
          </ul></nav>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}><AudioToggle /><a href="#explorer" className="btn btn-secondary nav-cta-hide">EXPLORE 3D</a><button type="button" className="nav-menu-btn" ref={menuButton} aria-expanded={menuOpen} aria-controls={menuOpen ? 'mobile-menu' : undefined} onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">{menuOpen ? <X size={16} /> : <Menu size={16} />}</button></div>
        </div>
      <div className="nav-progress" style={{ width: `${scrollPct}%` }} /></header>{menuOpen && (<div id="mobile-menu" role="navigation" aria-label="Mobile" className="nav-mobile-drawer">{[["home","HOME"],["about","ABOUT"],["explorer","3D EXPLORER"],["specifications","SPECS"],["contact","CONTACT"]].map(([id, lbl]) => (<a key={id} href={`#${id}`} aria-current={activeNav === id ? 'location' : undefined} className={activeNav === id ? "nav-link active" : "nav-link"} onClick={() => {
        document.getElementById(id)?.focus({ preventScroll: true });
        setMenuOpen(false);
      }}>{lbl}</a>))}</div>)}

      <main>
      <section tabIndex={-1} id="home" ref={heroRef} className="hero-section tech-grid-bg">
        <div className="hero-stage-bg" aria-hidden="true">{showVideo && <HeroVideoBackground />}
          <div ref={spotRef} className="hero-spotlight" />
          <span className="hero-frame-line h-top" />
          <span className="hero-frame-line h-bot" />
          <span className="hero-frame-line v-left" />
          <span className="hero-frame-line v-right" />
        </div>

        <div className="container hero-grid">
          <div>
                        <h1 className="hero-title">
              <span className="hero-line-mask"><span className="hero-line-inner">ENGINEERING THE</span></span>
              <span className="hero-line-mask"><span className="hero-line-inner">FUTURE OF FLIGHT.</span></span>
            </h1>
            <p className="section-lead hero-copy-fade">An interactive 3D drone technology platform presenting UAV system architecture, embedded avionics, power distribution, and flight engineering principles.</p>
            <div className="hero-actions hero-copy-fade">
              <a href="#explorer" className="btn btn-primary">EXPLORE 3D MODEL <ArrowRight size={15} /></a>
              <a href="#specifications" className="btn btn-secondary">VIEW SPECIFICATIONS</a>
            </div>
          </div>
          <div className="viewport-slot hero-viewport-reveal">
            <div className="viewport-hud-bar">{hasCustomModel ? <span className="mono-label">CAD GLB // LIVE 3D MODEL</span> : <span className="status-tag">REAL-TIME WEBGL2 // DIGITAL TWIN</span>}</div>
            <div className="canvas-stage"><DroneScene onModelFallback={() => setHasCustomModel(false)} mode="hero" scrollProgressRef={scrollProgressRef} hasCustomModel={hasCustomModel} /></div>
            <div className="viewport-hud-bar"><span>MOVE CURSOR FOR PARALLAX</span><span>WEBGL2 LIVE</span></div>
          </div>
        </div>
      </section>

      <section tabIndex={-1} id="about" className="section-block">
        <div className="container two-col-grid">
          <div><span className="mono-label">01 // ABOUT AEROVEX</span><h2 className="section-title">Bridging UAV Systems &amp; Real-Time 3D Visualization.</h2></div>
          <p className="section-lead">AEROVEX replaces static 2D hardware tables with an interactive browser-native 3D platform so evaluators and students can inspect how flight controllers, ESCs, BLDC motors, sensors, and power distribution operate together.</p>
        </div>
      
        <div className="container"><div className="about-metrics"><div className="metric-cell"><div className="metric-num count-up" data-target="9" data-pad="2">09</div><div className="metric-label">Mapped UAV Subsystems</div></div><div className="metric-cell"><div className="metric-num count-up" data-target="360" data-suffix=" DEG">360 DEG</div><div className="metric-label">Interactive 3D Orbit</div></div><div className="metric-cell"><div className="metric-num count-up" data-target="60" data-suffix=" FPS">60 FPS</div><div className="metric-label">WebGL2 Render Target</div></div><div className="metric-cell"><div className="metric-num count-up" data-target="3" data-pad="2">03</div><div className="metric-label">3D Inspection Modes</div></div></div></div>
      </section>

      <section tabIndex={-1} id="explorer" className="section-block tech-grid-bg">
        <div className="container">
          <span className="mono-label">02 // INTERACTIVE 3D EXPLORER</span>
          <h2 className="section-title">9-Subsystem Inspection &amp; Signal Flow.</h2>
          <label className="mono-label" style={{ display: 'block', marginBlock: '1rem' }}>
            Inspection mode{' '}
            <select className="hotspot-chip" value={viewMode} onChange={e => setViewMode(e.target.value)}>
              <option value="studio">Studio</option>
              <option value="night">Night</option>
              <option value="wireframe">Wireframe</option>
            </select>
          </label>
          <div className="explorer-shell">
            <div className="viewport-slot">
              <div className="viewport-hud-bar">
                <span className="status-tag">{exploded ? 'EXPLODED SCHEMATIC' : '360 ORBIT // DRAG & ZOOM'}</span>
                <div style={{ display: "flex", gap: "0.45rem" }}><button type="button" className={exploded ? "hotspot-chip active" : "hotspot-chip"} onClick={() => setExploded((v) => !v)}><Layers size={12} /> {exploded ? "ASSEMBLE" : "EXPLODE"}</button><button type="button" className="hotspot-chip" onClick={() => { setViewMode("studio"); setExploded(false); setActiveId("fc"); setResetCount(n => n + 1); }}><RotateCcw size={12} /> RESET</button></div>
              </div>
              <div className="canvas-stage"><DroneScene onModelFallback={() => setHasCustomModel(false)} mode="explorer" viewMode={viewMode} resetCount={resetCount} activeSubsystem={current} hotspots={UAV_SUBSYSTEMS} onSelectHotspot={setActiveId} exploded={exploded} hasCustomModel={hasCustomModel && !exploded} /></div>
              <div className="viewport-hud-bar"><span>CLICK GLOWING NODES ON DRONE</span><span>LOCKED // {current.code}</span></div>
            </div>
            <div className="explorer-panel">
              <div>
                <span className="mono-label">{current.code} // ACTIVE SUBSYSTEM</span>
                <h3 aria-live="polite" aria-atomic="true" style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '0.4rem 0 0.6rem' }}>{current.name}</h3>
                <p style={{ color: 'var(--neutral-titanium)', fontSize: '0.92rem' }}><strong>Function:</strong> {current.functionText}</p>
                <p style={{ color: 'var(--neutral-titanium)', fontSize: '0.92rem', marginTop: '0.4rem' }}><strong>Purpose:</strong> {current.purpose}</p>
                <p style={{ color: 'var(--neutral-titanium)', fontSize: '0.92rem', marginTop: '0.4rem' }}><strong>Connections:</strong> {current.interactions}</p>
                <div className="signal-flow-box" style={{ marginTop: '0.85rem' }}>
                  <div><span className="mono-label" style={{ fontSize: '0.65rem' }}>INPUTS</span><div>{current.inputs.map((x) => <span className="flow-pill" key={x}>{x}</span>)}</div></div>
                  <div><span className="mono-label" style={{ fontSize: '0.65rem' }}>OUTPUTS</span><div>{current.outputs.map((x) => <span className="flow-pill out" key={x}>{x}</span>)}</div></div>
                </div>
              </div>
              <div className="subsystem-list" id="subsystems" tabIndex={-1} style={{ scrollMarginTop: "var(--nav-height)" }}>
                {UAV_SUBSYSTEMS.map((sub) => (
                  <button key={sub.id} type="button" aria-pressed={activeId === sub.id} className={activeId === sub.id ? 'subsystem-tab active' : 'subsystem-tab'} onClick={() => setActiveId(sub.id)}>
                    <span>{sub.name}</span><span className="mono-label">{sub.code}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section tabIndex={-1} id="specifications" className="section-block">
        <div className="container">
          <span className="mono-label">03 // TECHNICAL SPECIFICATIONS</span>
          <h2 className="section-title">Schema-Driven Engineering Parameters.</h2>
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--hairline)' }}>
            {[['Flight Controller', '[Pending Selection]', 'PID loop frequency and MCU class to be verified on bench'],
              ['Propulsion', 'BLDC + ESC (CW/CCW)', 'Exact KV rating and thrust-to-weight ratio [Pending Test]'],
              ['Power System', 'LiPo + Regulated PDB', 'Cell count (S), mAh capacity, and flight time [Pending Test]'],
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

      </main>
      <footer tabIndex={-1} id="contact" className="section-block tech-grid-bg">
        <div className="container two-col-grid">
          <div><span className="mono-label">04 // PROJECT CONTACT</span><h2 className="section-title">Connect With AEROVEX.</h2><p className="section-lead">Next-Generation Autonomous UAV Platform - engineering inquiry &amp; documentation portal.</p></div>
          <div>
            <p className="section-lead">Report a problem or suggest an improvement on GitHub. Issues are public. Leave out personal or confidential information.</p>
            <a className="btn btn-primary" href="https://github.com/JimmyWarner9/aerovex/issues/new">OPEN A GITHUB ISSUE <ArrowRight size={15} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}















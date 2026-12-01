import { Component } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Philosophy from './components/Philosophy';
import Protocol from './components/Protocol';
import Pricing from './components/Pricing';
import CTA from './components/CTA';
import Testimonials from './components/Testimonials';
import Footer from './components/Footer';

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err) { console.error('[ZITON] Render error:', err); }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', background: '#090B0F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: '#52555E', fontFamily: 'IBM Plex Mono', fontSize: '0.8rem' }}>
            Something went wrong. <button onClick={() => this.setState({ hasError: false })} style={{ color: '#C96A3F', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 'inherit' }}>Reload</button>
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

/* Noise overlay — fixed, decorative, non-interactive */
function NoiseOverlay() {
  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 9999, opacity: 0.032 }}
      aria-hidden="true"
    >
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NoiseOverlay />
      <Navbar />
      <Hero />
      <Features />
      <Philosophy />
      <Protocol />
      <Pricing />
      <Testimonials />
      <CTA />
      <Footer />
    </ErrorBoundary>
  );
}

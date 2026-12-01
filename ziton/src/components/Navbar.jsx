import { useRef, useEffect, useState } from 'react';

const navLinks = ['Markets', 'Features', 'Security', 'Pricing'];

export default function Navbar() {
  const navRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const heroEl = document.getElementById('hero');
    if (!heroEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setScrolled(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <nav
        ref={navRef}
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 px-3 py-2 transition-all duration-500"
        style={{
          borderRadius: '9999px',
          background: scrolled ? 'rgba(9, 11, 15, 0.88)' : 'rgba(9, 11, 15, 0.45)',
          backdropFilter: 'blur(24px)',
          border: scrolled ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.06)',
          transitionTimingFunction: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          maxWidth: 'calc(100vw - 2rem)',
        }}
      >
        {/* Logo */}
        <a href="#" className="flex items-center gap-1.5 px-3 py-1.5 shrink-0">
          <span
            className="inline-block w-[2px] h-[2px] bg-ember"
            aria-hidden="true"
          />
          <span
            className="text-bone uppercase"
            style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.04em' }}
          >
            ZITON
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              className="text-silver hover:text-bone px-3 py-1.5 transition-colors duration-300"
              style={{ fontFamily: 'var(--font-syne)', fontSize: 'var(--text-sm)', fontWeight: 500 }}
            >
              {link}
            </a>
          ))}
        </div>

        {/* Desktop Right */}
        <div className="hidden md:flex items-center gap-2 ml-2">
          <a
            href="#"
            className="text-silver hover:text-bone px-3 py-1.5 transition-colors duration-300"
            style={{ fontFamily: 'var(--font-syne)', fontSize: 'var(--text-sm)', fontWeight: 500 }}
          >
            Log In
          </a>
          <button className="btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: 'var(--text-sm)' }}>
            <span className="btn-bg" />
            <span className="relative z-10 flex items-center gap-1.5">
              Get Early Access
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3l5 5-5 5" />
              </svg>
            </span>
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden text-bone p-2 ml-auto"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            {mobileOpen ? (
              <>
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="6" y1="18" x2="18" y2="6" />
              </>
            ) : (
              <>
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </>
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-8"
          style={{ background: 'rgba(9, 11, 15, 0.95)', backdropFilter: 'blur(24px)' }}
        >
          {navLinks.map((link, i) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              onClick={() => setMobileOpen(false)}
              className="text-bone hover:text-ember transition-colors duration-300"
              style={{
                fontFamily: 'var(--font-syne)',
                fontWeight: 700,
                fontSize: 'clamp(1.5rem, 5vw, 2.5rem)',
                opacity: 0,
                animation: `fadeInUp 0.5s ease forwards ${0.1 + i * 0.08}s`,
              }}
            >
              {link}
            </a>
          ))}
          <a
            href="#"
            onClick={() => setMobileOpen(false)}
            className="text-silver hover:text-bone transition-colors duration-300 mt-4"
            style={{ fontFamily: 'var(--font-syne)', fontSize: 'var(--text-lg)', fontWeight: 500 }}
          >
            Log In
          </a>
          <button
            className="btn-primary mt-2"
            onClick={() => setMobileOpen(false)}
          >
            <span className="btn-bg" />
            <span className="relative z-10 flex items-center gap-2">
              Get Early Access
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3l5 5-5 5" />
              </svg>
            </span>
          </button>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}

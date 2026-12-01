import { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EASE_ENTER, STAGGER_FAST } from '../utils/animationConfig';

gsap.registerPlugin(ScrollTrigger);

const footerLinks = {
  Product: ['Spot Trading', 'Features', 'Analytics', 'API Docs', 'Mobile App'],
  Company: ['About', 'Careers', 'Blog', 'Press Kit', 'Contact'],
  'Support & Legal': ['Help Center', 'Privacy', 'Status', 'Terms', 'Cookies', 'Bug Bounty'],
};

export default function Footer() {
  const footerRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.footer-col', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: STAGGER_FAST,
        ease: EASE_ENTER,
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 85%',
        },
      });
    }, footerRef);
    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={footerRef}
      className="section-footer"
      style={{ borderTopLeftRadius: '3rem', borderTopRightRadius: '3rem' }}
    >
      <div className="container" style={{ paddingTop: '4rem', paddingBottom: '6rem' }}>
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Col 1 — Brand */}
          <div className="footer-col">
            <div className="flex items-center gap-2 mb-4">
              <span
                className="inline-block w-[2px] h-[2px] bg-ember"
                aria-hidden="true"
              />
              <span
                className="font-bold text-xl tracking-[-0.04em] uppercase"
                style={{ fontFamily: 'var(--font-syne)', fontWeight: 800 }}
              >
                ZITON
              </span>
            </div>
            <p
              className="text-silver mb-6"
              style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 'var(--text-sm)' }}
            >
              Execution at the edge.
            </p>
            {/* Social Icons — custom SVGs */}
            <div className="flex gap-4">
              {/* X / Twitter */}
              <a href="#" aria-label="Twitter" className="text-ash hover:text-bone transition-colors duration-300">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4l6.5 8L4 20h2l5.5-6.8L16 20h4l-6.8-8.5L20 4h-2l-5.2 6.4L8 4H4z" />
                </svg>
              </a>
              {/* GitHub */}
              <a href="#" aria-label="GitHub" className="text-ash hover:text-bone transition-colors duration-300">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.164 6.839 9.49.5.09.682-.218.682-.482 0-.237-.009-.866-.014-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844a9.59 9.59 0 012.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.48C19.138 20.16 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
              </a>
              {/* Discord */}
              <a href="#" aria-label="Discord" className="text-ash hover:text-bone transition-colors duration-300">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9.5 14.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM14.5 14.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                  <path d="M8 20s-4-2-5-8c0 0 1-4 5-6l1 2s2-1 3-1 3 1 3 1l1-2c4 2 5 6 5 6-1 6-5 8-5 8l-1.5-2c-.8.3-1.6.5-2.5.5s-1.7-.2-2.5-.5L8 20z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title} className="footer-col">
              <h4
                className="text-bone uppercase tracking-widest mb-6"
                style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 500 }}
              >
                {title}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-silver hover:text-bone transition-colors duration-300"
                      style={{ fontSize: 'var(--text-sm)', fontFamily: 'var(--font-syne)' }}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-graphite mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-ash" style={{ fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)' }}>
            &copy; 2025 Ziton Technologies, Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-2" style={{ fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)' }}>
            <span className="relative flex items-center justify-center w-2 h-2">
              <span className="absolute w-2 h-2 rounded-full bg-pulse" />
              <span
                className="absolute w-2 h-2 rounded-full bg-pulse"
                style={{ animation: 'pulse-ring 2s ease-out infinite' }}
              />
            </span>
            <span className="text-silver">System Operational</span>
            <span className="text-ash">&middot;</span>
            <span className="text-silver">99.99% Uptime</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

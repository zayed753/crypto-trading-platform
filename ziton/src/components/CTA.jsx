import { useRef, useEffect, useLayoutEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EASE_SMOOTH } from '../utils/animationConfig';

gsap.registerPlugin(ScrollTrigger);

export default function CTA() {
  const sectionRef = useRef(null);
  const [email, setEmail] = useState('');

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.cta-content', {
        scale: 0.97,
        opacity: 0,
        duration: 1.2,
        ease: EASE_SMOOTH,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <section ref={sectionRef} className="section-cta relative overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&q=80)',
        }}
      />
      {/* Void overlay */}
      <div className="absolute inset-0 bg-void/85" />

      <div className="cta-content container relative z-10 text-center" style={{ maxWidth: '800px' }}>
        <h2 style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1.1, color: 'var(--color-bone)', display: 'inline' }}>
          Ready to{' '}
        </h2>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 'clamp(2.5rem, 6vw, 5rem)', lineHeight: 1.1, color: 'var(--color-ember)', display: 'inline' }}>
          evolve?
        </h2>

        <p className="text-silver mt-8 mb-10 max-w-lg mx-auto" style={{ fontFamily: 'var(--font-syne)', fontSize: 'var(--text-base)', lineHeight: 1.7 }}>
          Join 180,000+ traders already using Ziton.
          <br />
          Get early access and start trading with zero fees today.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto mb-6">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-5 py-3.5 text-bone placeholder-ash outline-none transition-colors duration-300"
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '0.875rem',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-sm)',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--color-ember)')}
            onBlur={(e) => (e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)')}
          />
          <button type="submit" className="btn-primary whitespace-nowrap">
            <span className="btn-bg" />
            <span className="relative z-10 flex items-center gap-2">
              Get Early Access
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3l5 5-5 5" />
              </svg>
            </span>
          </button>
        </form>

        <p className="text-ash" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
          No credit card required &middot; Cancel anytime &middot; 14-day free trial
        </p>
      </div>
    </section>
  );
}

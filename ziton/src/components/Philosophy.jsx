import { useRef, useEffect, useLayoutEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const CONTRASTS = [
  {
    bad: 'Gamified UX engineered to maximize screen time, not returns',
    good: { stat: '<48ms', sub: 'Order execution latency. Faster than a market tick.' },
  },
  {
    bad: 'Flashy dashboards that look impressive and inform nothing',
    good: { stat: '$0', sub: 'Spot fees. No maker, no taker, no hidden spread — ever.' },
  },
  {
    bad: '"Incentive" structures quietly optimized to extract your value',
    good: { stat: '99.99%', sub: 'Uptime SLA. Guaranteed in writing, not promised on a landing page.' },
  },
];

export default function Philosophy() {
  const sectionRef = useRef(null);
  const isActiveRef = useRef(false);
  const [count, setCount] = useState(() => {
    const base = 2_847_293;
    return base + (Math.floor(Date.now() / 1000) % 86400) * 9;
  });

  useEffect(() => {
    const id = setInterval(() => {
      if (isActiveRef.current) setCount(c => c + Math.floor(Math.random() * 5 + 2));
    }, 260);
    return () => clearInterval(id);
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.philo-header', {
        y: 50, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 72%' },
      });
      gsap.from('.philo-counter', {
        scale: 0.88, opacity: 0, duration: 0.8, ease: 'back.out(1.7)', delay: 0.25,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 72%' },
      });
      gsap.from('.philo-col-label', {
        y: 18, opacity: 0, duration: 0.5, stagger: 0.18, ease: 'power2.out',
        scrollTrigger: { trigger: '.philo-table', start: 'top 82%' },
      });
      gsap.from('.philo-row', {
        y: 36, opacity: 0, duration: 0.75, stagger: 0.14, ease: 'power3.out',
        scrollTrigger: { trigger: '.philo-table', start: 'top 78%' },
      });
      gsap.from('.philo-manifesto > *', {
        y: 55, opacity: 0, duration: 1.1, stagger: 0.18, ease: 'power4.out',
        scrollTrigger: { trigger: '.philo-manifesto', start: 'top 82%' },
      });
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 60%',
        end: 'bottom 40%',
        onEnter: () => { isActiveRef.current = true; },
        onLeave: () => { isActiveRef.current = false; },
        onEnterBack: () => { isActiveRef.current = true; },
        onLeaveBack: () => { isActiveRef.current = false; },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="section-philosophy" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Dot-grid overlay */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'radial-gradient(rgba(201,106,63,0.18) 1px, transparent 1px)',
        backgroundSize: '36px 36px',
        opacity: 0.5,
      }} />
      {/* PCB texture */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.06,
        backgroundImage: 'url(https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&q=30)',
        backgroundSize: 'cover', backgroundPosition: 'center',
      }} />

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>

        {/* ── Header + Counter ── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '2.5rem', marginBottom: '5rem' }}>
          <div className="philo-header">
            <span className="pill-tag" style={{ display: 'inline-block', marginBottom: '1.25rem' }}>THE ZITON DIFFERENCE</span>
            <h2 style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 'clamp(2.2rem, 4.5vw, 3.75rem)', color: 'var(--color-bone)', lineHeight: 1.08 }}>
              Built different,
            </h2>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 'clamp(2.2rem, 4.5vw, 3.75rem)', color: 'var(--color-ember)', lineHeight: 1.15 }}>
              by design.
            </h2>
          </div>

          {/* Live trade counter */}
          <div className="philo-counter" style={{
            padding: '1.5rem 2rem', borderRadius: '1.25rem',
            border: '1px solid rgba(201,106,63,0.2)',
            background: 'rgba(201,106,63,0.03)',
            backdropFilter: 'blur(12px)',
            minWidth: '220px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22C55E', display: 'inline-block', animation: 'ember-pulse 2s infinite' }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#6B6E78', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Live platform</span>
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 'clamp(1.6rem, 2.8vw, 2.4rem)', color: 'var(--color-ember)', display: 'block', lineHeight: 1, tabularNums: 'tabular-nums' }}>
              {count.toLocaleString()}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#52555E', display: 'block', marginTop: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Trades executed
            </span>
          </div>
        </div>

        {/* ── Contrast Table ── */}
        <div className="philo-table">
          {/* Column headers */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 40px 1fr', gap: '2rem', alignItems: 'end', paddingBottom: '1.25rem' }}>
            <div className="philo-col-label">
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.14em', color: '#52555E', textTransform: 'uppercase', marginBottom: '0.625rem' }}>The industry ships</p>
              <div style={{ height: '1px', background: 'linear-gradient(90deg, #3A3D46 0%, transparent 80%)' }} />
            </div>
            <div />
            <div className="philo-col-label">
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.14em', color: 'var(--color-ember)', textTransform: 'uppercase', marginBottom: '0.625rem' }}>We ship</p>
              <div style={{ height: '1px', background: 'linear-gradient(90deg, rgba(201,106,63,0.5) 0%, transparent 80%)' }} />
            </div>
          </div>

          {CONTRASTS.map((item, i) => (
            <div
              key={i}
              className="philo-row"
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 40px 1fr',
                gap: '2rem',
                alignItems: 'center',
                padding: '1.875rem 0',
                borderBottom: '1px solid rgba(42,45,53,0.55)',
              }}
            >
              {/* Bad side */}
              <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                <span style={{ color: '#3A2A2A', fontFamily: 'var(--font-mono)', fontSize: '15px', flexShrink: 0, marginTop: '2px', lineHeight: 1 }}>✕</span>
                <p style={{ fontFamily: 'var(--font-syne)', fontWeight: 500, fontSize: 'clamp(0.85rem, 1.1vw, 1.05rem)', color: '#3D3D47', lineHeight: 1.55 }}>
                  {item.bad}
                </p>
              </div>

              {/* Arrow */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="18" height="14" viewBox="0 0 18 14" fill="none">
                  <path d="M1 7h15M9.5 1l6 6-6 6" stroke="var(--color-ember)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {/* Good side */}
              <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                <span style={{ color: 'var(--color-ember)', fontFamily: 'var(--font-mono)', fontSize: '15px', flexShrink: 0, marginTop: '2px', lineHeight: 1 }}>✓</span>
                <div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 'clamp(1.15rem, 1.6vw, 1.5rem)', color: 'var(--color-ember)', lineHeight: 1 }}>
                    {item.good.stat}
                  </p>
                  <p style={{ fontFamily: 'var(--font-syne)', fontSize: '0.85rem', color: '#9A9DA6', marginTop: '0.3rem', lineHeight: 1.55 }}>
                    {item.good.sub}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Manifesto ── */}
        <div className="philo-manifesto" style={{ marginTop: '6.5rem' }}>
          <h2 style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 'clamp(2rem, 4.5vw, 4.5rem)', color: 'var(--color-bone)', lineHeight: 1.08 }}>
            Infrastructure so fast,
          </h2>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 'clamp(2rem, 4.5vw, 4.5rem)', color: 'var(--color-ember)', lineHeight: 1.15, marginBottom: '2.25rem' }}>
            your edge compounds.
          </h2>
          <p style={{ fontFamily: 'var(--font-syne)', fontSize: 'clamp(1rem, 1.25vw, 1.2rem)', color: '#6B6E78', lineHeight: 1.8, maxWidth: '560px' }}>
            Every millisecond reclaimed is alpha preserved. Every fee eliminated is profit compounded. We built Ziton because serious traders deserve infrastructure that fights for their edge — not another platform quietly optimized against it.
          </p>
        </div>

      </div>
    </section>
  );
}

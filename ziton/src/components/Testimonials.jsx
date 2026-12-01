import { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EASE_ENTER, STAGGER_CARD } from '../utils/animationConfig';

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    quote: "Ziton's execution speed completely changed my scalping strategy. Nothing else compares on the market.",
    name: 'Marcus Chen',
    role: 'Quantitative Trader',
    initials: 'MC',
  },
  {
    quote: 'Finally a platform that treats zero fees as a standard, not a gimmick. My P&L reflects it.',
    name: 'Sarah Okafor',
    role: 'HFT Researcher',
    initials: 'SO',
  },
  {
    quote: 'The API is rock solid. 99.99% uptime and sub-5ms ticks. We migrated our entire algo stack to Ziton.',
    name: 'James Whitford',
    role: 'CTO, Algo Stack',
    initials: 'JW',
  },
];

export default function Testimonials() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.testimonial-card', {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: STAGGER_CARD,
        ease: EASE_ENTER,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="section-testimonials">
      <div className="container">
        <div className="text-center mb-16">
          <span className="pill-tag mb-6">Testimonials</span>
          <h2
            className="mt-6"
            style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 'var(--text-xl)', color: 'var(--color-bone)' }}
          >
            Trusted by serious traders.
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="testimonial-card interactive relative"
              style={{
                background: '#1C1F26',
                border: '1px solid #2A2D35',
                borderRadius: '1.5rem',
                padding: '2rem',
                minHeight: '200px',
              }}
            >
              {/* Large quote mark */}
              <span
                className="absolute top-6 left-8 select-none pointer-events-none"
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  fontSize: '5rem',
                  lineHeight: 1,
                  color: 'var(--color-ember)',
                  opacity: 0.25,
                }}
                aria-hidden="true"
              >
                &ldquo;
              </span>

              <p
                className="relative z-10 text-bone mb-8 mt-8"
                style={{ fontFamily: 'var(--font-syne)', fontSize: 'max(0.9rem, var(--text-base))', fontWeight: 400, lineHeight: 1.7 }}
              >
                {t.quote}
              </p>

              <div className="flex items-center gap-3">
                {/* Avatar initials */}
                <div
                  className="w-10 h-10 rounded-full bg-graphite flex items-center justify-center"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-silver)' }}
                >
                  {t.initials}
                </div>
                <div>
                  <p
                    className="text-bone"
                    style={{ fontFamily: 'var(--font-syne)', fontSize: 'var(--text-sm)', fontWeight: 600 }}
                  >
                    {t.name}
                  </p>
                  <p
                    className="text-ash"
                    style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}
                  >
                    {t.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

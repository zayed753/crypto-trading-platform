import { useRef, useEffect, useLayoutEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EASE_ENTER } from '../utils/animationConfig';

gsap.registerPlugin(ScrollTrigger);

const PLANS = [
  {
    id: 'essential',
    name: 'Essential',
    monthlyPrice: 0,
    yearlyPrice: 0,
    target: 'For traders getting started',
    badge: null,
    features: [
      { text: '500 trades / month', note: null },
      { text: 'Core charting suite', note: null },
      { text: 'REST API access', note: null },
      { text: '2 watchlists', note: null },
      { text: 'Email support', note: null },
    ],
    cta: 'Start Free — No Card',
    style: 'light',
  },
  {
    id: 'performance',
    name: 'Performance',
    monthlyPrice: 49,
    yearlyPrice: 39,
    target: 'For serious, active traders',
    badge: 'MOST POPULAR',
    features: [
      { text: 'Unlimited trades', note: null },
      { text: 'Sub-50ms execution lane', note: 'Priority routing' },
      { text: 'Pro API + WebSocket', note: null },
      { text: 'Advanced risk analytics', note: null },
      { text: 'Unlimited watchlists', note: null },
      { text: '24/7 priority support', note: null },
    ],
    cta: 'Start 14-Day Trial',
    style: 'dark',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyPrice: null,
    yearlyPrice: null,
    target: 'For institutions & prop desks',
    badge: null,
    features: [
      { text: 'Dedicated co-location', note: null },
      { text: 'FIX 4.4 protocol', note: null },
      { text: '99.99% uptime SLA', note: null },
      { text: 'Dedicated account manager', note: null },
      { text: 'Custom integrations', note: null },
      { text: 'White-label options', note: null },
    ],
    cta: 'Contact Sales',
    style: 'light',
  },
];

function PriceTag({ plan, isYearly }) {
  const numRef = useRef(null);
  const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
  const prevRef = useRef(price);

  useEffect(() => {
    if (plan.monthlyPrice === null) return;
    if (numRef.current && prevRef.current !== price) {
      gsap.fromTo(numRef.current,
        { opacity: 0, y: -14, scale: 0.82 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'back.out(2)' }
      );
      prevRef.current = price;
    }
  }, [price, plan.monthlyPrice]);

  if (plan.monthlyPrice === null) {
    return (
      <div style={{ minHeight: '4rem', display: 'flex', alignItems: 'center' }}>
        <span style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 'clamp(2rem, 3vw, 2.75rem)', color: '#090B0F' }}>
          Custom
        </span>
      </div>
    );
  }

  const isLight = plan.style === 'light';
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px', minHeight: '4rem' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', color: isLight ? '#9A9DA6' : '#6B6E78', alignSelf: 'flex-start', paddingTop: '0.6rem' }}>$</span>
      <span ref={numRef} style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', color: isLight ? '#090B0F' : '#E3DED6', lineHeight: 1 }}>
        {price}
      </span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.875rem', color: isLight ? '#9A9DA6' : '#6B6E78' }}>/mo</span>
    </div>
  );
}

export default function Pricing() {
  const sectionRef = useRef(null);
  const [isYearly, setIsYearly] = useState(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.pricing-h-el', {
        y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: EASE_ENTER,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' },
      });
      gsap.from('.pricing-card', {
        y: 55, opacity: 0, duration: 1.1, stagger: 0.14, ease: EASE_ENTER,
        scrollTrigger: { trigger: '.pricing-cards-wrap', start: 'top 82%' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="section-pricing">
      <div className="container">

        {/* ── Header ── */}
        <div className="text-center" style={{ marginBottom: '2.5rem' }}>
          <span className="pricing-h-el pill-tag" style={{ display: 'inline-block', marginBottom: '1.25rem' }}>PRICING</span>
          <h2 className="pricing-h-el" style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 'var(--text-xl)', color: '#090B0F', marginBottom: '1rem' }}>
            Simple, honest pricing.
          </h2>
          <p className="pricing-h-el" style={{ color: '#6B6E78', fontFamily: 'var(--font-syne)', fontSize: 'var(--text-base)', maxWidth: '400px', margin: '0 auto' }}>
            No hidden fees. No lock-in. No ceiling on your growth.
          </p>
        </div>

        {/* ── Monthly / Annual Toggle ── */}
        <div className="pricing-h-el" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <span style={{
            fontFamily: 'var(--font-syne)', fontSize: '0.9rem', fontWeight: 600,
            color: isYearly ? '#9A9DA6' : '#090B0F', transition: 'color 0.3s',
          }}>
            Monthly
          </span>
          <button
            onClick={() => setIsYearly(v => !v)}
            aria-label="Toggle billing period"
            style={{
              width: '52px', height: '28px', borderRadius: '9999px', border: 'none', cursor: 'pointer',
              background: isYearly ? '#C96A3F' : '#D0CCC4', position: 'relative',
              transition: 'background 0.35s', padding: 0, flexShrink: 0,
            }}
          >
            <span style={{
              position: 'absolute', top: '3px',
              left: isYearly ? '27px' : '3px',
              width: '22px', height: '22px', borderRadius: '50%',
              background: '#fff', transition: 'left 0.35s cubic-bezier(0.34,1.56,0.64,1)',
              boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
            }} />
          </button>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{
              fontFamily: 'var(--font-syne)', fontSize: '0.9rem', fontWeight: 600,
              color: isYearly ? '#090B0F' : '#9A9DA6', transition: 'color 0.3s',
            }}>
              Annual
            </span>
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700,
              padding: '3px 9px', borderRadius: '9999px',
              background: isYearly ? 'rgba(201,106,63,0.1)' : 'rgba(0,0,0,0.05)',
              color: isYearly ? '#C96A3F' : '#9A9DA6',
              border: `1px solid ${isYearly ? 'rgba(201,106,63,0.28)' : 'transparent'}`,
              transition: 'all 0.3s', letterSpacing: '0.06em',
            }}>
              SAVE 20%
            </span>
          </span>
        </div>

        {/* ── Cards ── */}
        <div className="pricing-cards-wrap pricing-grid" style={{ paddingTop: '2.75rem', alignItems: 'center' }}>
          {PLANS.map((plan) => {
            const isDark = plan.style === 'dark';
            return (
              <div
                key={plan.id}
                className="pricing-card"
                style={{
                  position: 'relative',
                  borderRadius: '1.5rem',
                  padding: '2.5rem',
                  background: isDark ? '#090B0F' : '#ffffff',
                  border: isDark ? '1px solid #2A2D35' : '1px solid #E2DED8',
                  transform: isDark ? 'translateY(-14px) scale(1.02)' : 'none',
                  transition: 'transform 0.4s cubic-bezier(0.25,0.46,0.45,0.94), box-shadow 0.4s',
                  boxShadow: isDark ? '0 28px 56px rgba(0,0,0,0.2), 0 0 0 1px rgba(201,106,63,0.12)' : '0 2px 12px rgba(0,0,0,0.04)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = isDark ? 'translateY(-22px) scale(1.02)' : 'translateY(-6px)';
                  e.currentTarget.style.boxShadow = isDark
                    ? '0 40px 72px rgba(0,0,0,0.28), 0 0 0 1px rgba(201,106,63,0.22)'
                    : '0 16px 32px rgba(9,11,15,0.09)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = isDark ? 'translateY(-14px) scale(1.02)' : 'none';
                  e.currentTarget.style.boxShadow = isDark ? '0 28px 56px rgba(0,0,0,0.2), 0 0 0 1px rgba(201,106,63,0.12)' : '0 2px 12px rgba(0,0,0,0.04)';
                }}
              >
                {/* Badge */}
                {plan.badge && (
                  <span style={{
                    position: 'absolute', top: '-14px', left: '50%', transform: 'translateX(-50%)',
                    background: '#C96A3F', color: '#FAF8F4',
                    padding: '3px 14px', borderRadius: '9999px',
                    fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700,
                    letterSpacing: '0.1em', whiteSpace: 'nowrap',
                  }}>
                    {plan.badge}
                  </span>
                )}

                {/* Name row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: isDark ? '#6B6E78' : '#9A9DA6' }}>
                    {plan.name}
                  </p>
                  {isDark && (
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#C96A3F', boxShadow: '0 0 8px rgba(201,106,63,0.55)', display: 'inline-block' }} />
                  )}
                </div>

                {/* Price */}
                <PriceTag plan={plan} isYearly={isYearly} />

                {/* Annual saving note */}
                {plan.monthlyPrice !== null && plan.monthlyPrice > 0 && isYearly && (
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#C96A3F', marginTop: '0.25rem' }}>
                    ${plan.yearlyPrice * 12}/yr — save ${(plan.monthlyPrice - plan.yearlyPrice) * 12}
                  </p>
                )}

                {/* Target */}
                <p style={{
                  fontFamily: 'var(--font-syne)', fontSize: '0.875rem',
                  color: isDark ? '#52555E' : '#9A9DA6',
                  margin: '0.5rem 0 1.75rem',
                }}>
                  {plan.target}
                </p>

                {/* Divider */}
                <div style={{ height: '1px', background: isDark ? '#1A1D24' : '#ECE9E3', marginBottom: '1.75rem' }} />

                {/* Features */}
                <ul style={{ listStyle: 'none', padding: 0, marginBottom: '2.25rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                  {plan.features.map((f) => (
                    <li key={f.text} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: '2px' }}>
                        <path d="M3 8.5l3 3 7-7" stroke="#C96A3F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>
                        <span style={{ fontFamily: 'var(--font-syne)', fontSize: '0.9rem', color: isDark ? '#C0BCB5' : '#3A3D46' }}>{f.text}</span>
                        {f.note && (
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#C96A3F', marginLeft: '0.5rem', letterSpacing: '0.06em' }}>{f.note}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                {isDark ? (
                  <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                    <span className="btn-bg" />
                    <span style={{ position: 'relative', zIndex: 1 }}>{plan.cta}</span>
                  </button>
                ) : plan.id === 'essential' ? (
                  <button
                    style={{
                      fontFamily: 'var(--font-syne)', fontSize: '0.9rem', fontWeight: 600,
                      borderRadius: '0.875rem', border: '1.5px solid #C8C4BC',
                      background: 'transparent', color: '#1A1C22',
                      cursor: 'pointer', width: '100%', padding: '0.875rem',
                      transition: 'background 0.25s, border-color 0.25s',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#F4F1EB'; e.currentTarget.style.borderColor = '#9A9DA6'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#C8C4BC'; }}
                  >
                    {plan.cta}
                  </button>
                ) : (
                  <button
                    style={{
                      fontFamily: 'var(--font-syne)', fontSize: '0.9rem', fontWeight: 600,
                      borderRadius: '0.875rem', border: '1.5px solid #2A2D35',
                      background: 'transparent', color: '#9A9DA6',
                      cursor: 'pointer', width: '100%', padding: '0.875rem',
                      transition: 'background 0.25s, border-color 0.25s, color 0.25s',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = '#F8F6F2'; e.currentTarget.style.color = '#090B0F'; e.currentTarget.style.borderColor = '#9A9DA6'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#9A9DA6'; e.currentTarget.style.borderColor = '#2A2D35'; }}
                  >
                    {plan.cta}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer note */}
        <p style={{ textAlign: 'center', marginTop: '2.5rem', fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#9A9DA6', letterSpacing: '0.05em' }}>
          All plans include 256-bit encryption, 2FA, and zero withdrawal fees. Cancel or change anytime.
        </p>

      </div>
    </section>
  );
}



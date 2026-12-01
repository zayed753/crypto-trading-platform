import { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function ConcentricCircles() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 400 400" fill="none" aria-hidden="true">
      {[40, 70, 100, 130, 160].map((r, i) => (
        <circle key={i} cx="200" cy="200" r={r}
          stroke={i === 2 ? '#C96A3F' : '#2A2D35'}
          strokeWidth="1" fill="none" opacity={i === 2 ? 0.6 : 0.3}>
          <animate attributeName="r" from={r} to={r + 30} dur="4s" repeatCount="indefinite" />
          <animate attributeName="opacity" from={i === 2 ? 0.6 : 0.3} to="0" dur="4s" repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}

function LaserGrid() {
  const dots = [];
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 20; col++) {
      dots.push(<circle key={row + '-' + col} cx={20 + col * 20} cy={20 + row * 30} r="2" fill="#2A2D35" />);
    }
  }
  return (
    <svg width="100%" height="100%" viewBox="0 0 420 380" fill="none" aria-hidden="true" style={{ opacity: 0.6 }}>
      {dots}
      <line x1="0" y1="0" x2="420" y2="0" stroke="#C96A3F" strokeWidth="1" opacity="0.6">
        <animateTransform attributeName="transform" type="translate" from="0 0" to="0 380" dur="3s" repeatCount="indefinite" />
      </line>
    </svg>
  );
}

function EKGWaveform() {
  return (
    <svg width="100%" height="100%" viewBox="0 0 320 100" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <path d="M0,50 L30,50 L40,50 L50,20 L55,80 L60,10 L65,70 L70,50 L80,50 L120,50 L130,50 L140,20 L145,80 L150,10 L155,70 L160,50 L170,50 L210,50 L220,50 L230,20 L235,80 L240,10 L245,70 L250,50 L280,50 L320,50"
        stroke="#C96A3F" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="600" strokeDashoffset="600"
        style={{ animation: 'ekg-draw 3.5s ease-in-out infinite', filter: 'drop-shadow(0 0 4px rgba(201,106,63,0.5))' }}
      />
    </svg>
  );
}

const steps = [
  { num: '01', title: 'Connect your capital.', description: 'Fund your account in under 2 minutes. 12 supported networks, instant settlement.', bg: '#111318' },
  { num: '02', title: 'Deploy your strategy.', description: 'API-first infrastructure. Sub-50ms order routing. Full depth-of-book access.', bg: '#1C1F26' },
  { num: '03', title: 'Compound the advantage.', description: 'Zero fees mean every basis point of alpha stays yours. Run the numbers.', bg: '#090B0F' },
];

const stepAnimations = [<ConcentricCircles />, <LaserGrid />, <EKGWaveform />];

export default function Protocol() {
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.protocol-card').forEach((card) => {
        gsap.from(card.querySelectorAll('.protocol-text'), {
          y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 70%' },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="section-protocol">
      {steps.map((step, idx) => (
        <div key={step.num} className="protocol-card"
          style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: step.bg, position: 'relative', overflow: 'hidden' }}>
          <div className="container protocol-row">
            <div style={{ flex: 1 }}>
              <span className="protocol-text"
                style={{ fontSize: 'clamp(5rem,10vw,9rem)', fontFamily: 'IBM Plex Mono,monospace', fontWeight: 800, opacity: 0.12, color: '#C96A3F', display: 'block', lineHeight: 1 }}>
                {step.num}
              </span>
              <h3 className="protocol-text"
                style={{ fontSize: 'clamp(1.75rem,3vw,3rem)', fontWeight: 800, marginTop: '1rem', color: '#E3DED6', fontFamily: 'Syne,sans-serif' }}>
                {step.title}
              </h3>
              <p className="protocol-text"
                style={{ color: '#9A9DA6', marginTop: '1rem', fontSize: '1rem', maxWidth: '400px', lineHeight: 1.6, fontFamily: 'Syne,sans-serif' }}>
                {step.description}
              </p>
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '320px' }}>
              {stepAnimations[idx]}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

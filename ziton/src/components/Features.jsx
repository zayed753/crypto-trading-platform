import { useRef, useEffect, useLayoutEffect, useState, useCallback, useMemo } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EASE_ENTER, STAGGER_CARD } from '../utils/animationConfig';

gsap.registerPlugin(ScrollTrigger);

/* ── Custom SVG icons (geometric, NOT Lucide) ── */
const icons = {
  execution: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5" />
      <line x1="12" y1="2" x2="12" y2="22" />
    </svg>
  ),
  security: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2L3 7v5c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z" />
    </svg>
  ),
  fees: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12h8M12 8v8" />
    </svg>
  ),
  analytics: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M7 16l4-6 4 4 4-8" />
    </svg>
  ),
  mobile: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="5" y="2" width="14" height="20" rx="3" />
      <line x1="12" y1="18" x2="12" y2="18.01" strokeWidth="2" />
    </svg>
  ),
  api: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 3l-5 9 5 9M16 3l5 9-5 9" />
      <line x1="10" y1="8" x2="14" y2="16" />
    </svg>
  ),
};

const features = [
  { key: 'execution', icon: icons.execution, title: 'Sub-50ms Execution', metric: '<48ms avg', desc: 'Your fill confirms before most platforms even acknowledge the request. Co-located across NYSE, CME, LSE, OSE, SGX, and ASX — the six major liquidity centers that move global markets.' },
  { key: 'security', icon: icons.security, title: 'Institutional Security', metric: 'SOC 2 Type II', desc: 'MPC threshold-signature wallets. 100% of customer assets in cold storage. Real-time threat monitoring and the same security architecture trusted by tier-1 prime brokers — not retrofitted, built this way from day one.' },
  { key: 'fees', icon: icons.fees, title: 'Zero Spot Fees', metric: '$0 maker/taker', desc: 'No maker. No taker. No hidden spread on spot markets. Every basis point you\u2019d pay elsewhere stays in your P&L — compounding silently, trade after trade, year after year.' },
  { key: 'analytics', icon: icons.analytics, title: 'Pro Analytics', metric: 'Real-time Greeks', desc: 'Live PnL attribution, drawdown curves, Sharpe and Sortino ratios, and multi-strategy correlation matrices. Risk visibility that rival quant desks bill six figures for — included on every plan.' },
  { key: 'mobile', icon: icons.mobile, title: 'Trade Anywhere', metric: 'iOS · Android · Web', desc: 'Full trading parity across every surface. Charts, order entry, alerts, and your entire strategy available in your pocket — with zero feature degradation versus the desktop experience.' },
  { key: 'api', icon: icons.api, title: 'Developer API', metric: '99.99% uptime SLA', desc: 'FIX 4.4, WebSocket streaming, and REST — all with guaranteed 99.99% uptime. Market data latency under 1ms. Full 30-day historical replay in sandbox. Dedicated engineering support for enterprise integrations.' },
];

/* ── Visualization Panels ── */
function FeeComparison() {
  const bars = [
    { name: 'Competitor A', fee: 0.5, color: 'var(--color-graphite)' },
    { name: 'Competitor B', fee: 0.2, color: 'var(--color-graphite)' },
    { name: 'Competitor C', fee: 0.1, color: 'var(--color-graphite)' },
    { name: 'Ziton', fee: 0, color: 'var(--color-ember)' },
  ];
  return (
    <div className="space-y-4">
      <p className="text-xs text-ash mb-6" style={{ fontFamily: 'var(--font-mono)' }}>SPOT TRADING FEE COMPARISON</p>
      {bars.map((b) => (
        <div key={b.name} className="flex items-center gap-4">
          <span className="text-silver w-28 text-right text-sm shrink-0" style={{ fontFamily: 'var(--font-mono)' }}>{b.name}</span>
          <div className="flex-1 h-8 rounded-full overflow-hidden" style={{ background: 'var(--color-void)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: b.fee === 0 ? '100%' : `${b.fee * 200}%`,
                background: b.color,
                maxWidth: '100%',
              }}
            />
          </div>
          <span className="text-bone w-12 text-sm" style={{ fontFamily: 'var(--font-mono)' }}>
            {b.fee === 0 ? '0%' : `${b.fee}%`}
          </span>
        </div>
      ))}
    </div>
  );
}

function ExecutionViz() {
  const DCS = useMemo(() => [
    { code: 'NYC', lat: 41, base: 38 },
    { code: 'LDN', lat: 41, base: 42 },
    { code: 'TKY', lat: 39, base: 45 },
    { code: 'SNG', lat: 36, base: 44 },
    { code: 'FRA', lat: 34, base: 40 },
    { code: 'SYD', lat: 33, base: 47 },
  ], []);
  const [readings, setReadings] = useState(() => DCS.map(d => d.base));
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const tick = () => {
      setReadings(prev => prev.map((v, i) => Math.max(30, Math.min(52, v + (Math.random() - 0.5) * 4))));
      setActiveIdx(i => (i + 1) % DCS.length);
    };
    const id = setInterval(tick, 900);
    return () => clearInterval(id);
  }, [DCS]);

  const avg = Math.round(readings.reduce((a, b) => a + b, 0) / readings.length);

  return (
    <div className="text-center">
      <div className="inline-flex items-baseline gap-1 mb-1">
        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 'clamp(3rem, 5vw, 4.5rem)', color: 'var(--color-ember)', transition: 'all 0.4s' }}>{avg}</span>
        <span className="text-silver text-xl" style={{ fontFamily: 'var(--font-mono)' }}>ms</span>
      </div>
      <p className="text-ash text-xs mb-6" style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>LIVE AVG ACROSS 6 DATA CENTERS</p>
      <div className="flex justify-center gap-4 mt-2">
        {DCS.map((dc, i) => (
          <div key={dc.code} className="text-center">
            <div
              className="w-2 h-2 rounded-full mx-auto mb-1.5 transition-all duration-500"
              style={{
                background: i === activeIdx ? '#22C55E' : 'rgba(201,106,63,0.5)',
                boxShadow: i === activeIdx ? '0 0 8px rgba(34,197,94,0.7)' : 'none',
                transform: i === activeIdx ? 'scale(1.5)' : 'scale(1)',
              }}
            />
            <span className="text-ash block" style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.05em' }}>{dc.code}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: i === activeIdx ? 'var(--color-ember)' : '#52555E' }}>{Math.round(readings[i])}ms</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SecurityViz() {
  return (
    <div className="space-y-4 py-4">
      {['SOC 2 Type II Certified', 'MPC Wallet Architecture', '100% Cold Storage', 'Real-time Threat Monitoring'].map((item, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--color-void)' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8.5l3 3 7-7" stroke="var(--color-signal)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="text-bone text-sm" style={{ fontFamily: 'var(--font-mono)' }}>{item}</span>
        </div>
      ))}
    </div>
  );
}

function AnalyticsViz() {
  return (
    <div className="text-center py-8">
      <div className="grid grid-cols-2 gap-4">
        {[{ label: 'PnL Attribution', val: '+12.4%' }, { label: 'Sharpe Ratio', val: '2.31' }, { label: 'Max Drawdown', val: '-3.2%' }, { label: 'Win Rate', val: '67.8%' }].map((s) => (
          <div key={s.label} className="p-4 rounded-xl" style={{ background: 'var(--color-void)' }}>
            <span className="block text-ember text-lg font-bold" style={{ fontFamily: 'var(--font-mono)' }}>{s.val}</span>
            <span className="text-ash text-xs" style={{ fontFamily: 'var(--font-mono)' }}>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MobileViz() {
  return (
    <div className="text-center py-8">
      <div className="inline-block p-4 rounded-2xl border border-graphite" style={{ background: 'var(--color-void)', width: '160px' }}>
        <div className="w-8 h-1 bg-graphite rounded-full mx-auto mb-4" />
        <div className="space-y-2">
          <div className="h-2 bg-steel rounded-full" />
          <div className="h-2 bg-steel rounded-full w-3/4" />
          <div className="h-8 bg-ember/20 rounded-lg mt-4 flex items-center justify-center">
            <span className="text-ember" style={{ fontFamily: 'var(--font-mono)', fontSize: '9px' }}>EXECUTE</span>
          </div>
        </div>
      </div>
      <p className="text-silver mt-6 text-sm" style={{ fontFamily: 'var(--font-syne)' }}>iOS + Android + REST/WebSocket API</p>
    </div>
  );
}

function ApiViz() {
  return (
    <div className="py-4">
      <div className="rounded-xl p-4 overflow-hidden" style={{ background: 'var(--color-void)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
        <p className="text-ash mb-1">// WebSocket stream</p>
        <p className="text-signal">ws.connect(<span className="text-ember">"wss://api.ziton.io/v1/stream"</span>);</p>
        <p className="text-ash mt-3 mb-1">// REST endpoint</p>
        <p className="text-bone">GET /v1/orderbook/<span className="text-ember">BTC-USDT</span></p>
        <p className="text-ash mt-3 mb-1">// FIX protocol</p>
        <p className="text-silver">8=FIX.4.4|35=D|55=BTC-USDT|...</p>
      </div>
    </div>
  );
}

const vizPanels = {
  execution: <ExecutionViz />,
  security: <SecurityViz />,
  fees: <FeeComparison />,
  analytics: <AnalyticsViz />,
  mobile: <MobileViz />,
  api: <ApiViz />,
};

/* ── Interactive Micro-UI Cards ── */

function OrderBookCard() {
  const [bids, setBids] = useState([]);
  const [asks, setAsks] = useState([]);

  useEffect(() => {
    const genOrder = (side) => ({
      price: (74800 + Math.random() * 400).toFixed(2),
      size: (Math.random() * 2).toFixed(4),
      flash: true,
    });

    const initial = (side) => Array.from({ length: 6 }, () => ({ ...genOrder(side), flash: false }));
    setBids(initial('bid').sort((a, b) => b.price - a.price));
    setAsks(initial('ask').sort((a, b) => a.price - b.price));

    const interval = setInterval(() => {
      setBids((prev) => {
        const newOrder = genOrder('bid');
        return [newOrder, ...prev.slice(0, 5)].sort((a, b) => b.price - a.price);
      });
      setAsks((prev) => {
        const newOrder = genOrder('ask');
        return [newOrder, ...prev.slice(0, 5)].sort((a, b) => a.price - b.price);
      });
    }, 800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="interactive bg-steel border border-graphite p-6 overflow-hidden" style={{ borderRadius: '1.5rem' }}>
      <p className="text-xs text-ash mb-4" style={{ fontFamily: 'var(--font-mono)' }}>Live Order Book &middot; Simulated</p>
      <div className="grid grid-cols-2 gap-2" style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
        {/* Bids */}
        <div>
          <p className="text-signal text-xs mb-2 opacity-60">BIDS</p>
          {bids.map((b, i) => (
            <div
              key={`bid-${i}`}
              className="flex justify-between py-0.5 px-1 rounded"
              style={{
                background: b.flash ? undefined : 'transparent',
                animation: b.flash ? 'row-flash 0.4s ease-out forwards' : undefined,
              }}
            >
              <span className="text-signal">{b.price}</span>
              <span className="text-silver">{b.size}</span>
            </div>
          ))}
        </div>
        {/* Asks */}
        <div>
          <p className="text-loss text-xs mb-2 opacity-60">ASKS</p>
          {asks.map((a, i) => (
            <div
              key={`ask-${i}`}
              className="flex justify-between py-0.5 px-1 rounded"
              style={{
                animation: a.flash ? 'row-flash 0.4s ease-out forwards' : undefined,
              }}
            >
              <span className="text-loss">{a.price}</span>
              <span className="text-silver">{a.size}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TelemetryCard() {
  const [lines, setLines] = useState([]);

  useEffect(() => {
    const pairs = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT', 'AVAX/USDT'];
    const prices = { 'BTC/USDT': 74850, 'ETH/USDT': 3298, 'SOL/USDT': 188, 'BNB/USDT': 621, 'AVAX/USDT': 38 };
    const sizes = { 'BTC/USDT': [0.01, 0.5], 'ETH/USDT': [0.5, 5], 'SOL/USDT': [10, 100], 'BNB/USDT': [1, 10], 'AVAX/USDT': [20, 200] };

    const addLine = () => {
      const pair = pairs[Math.floor(Math.random() * pairs.length)];
      const [min, max] = sizes[pair];
      const size = (min + Math.random() * (max - min)).toFixed(4);
      const price = (prices[pair] + (Math.random() - 0.5) * prices[pair] * 0.002).toFixed(2);
      const now = new Date();
      const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}.${String(now.getMilliseconds()).padStart(3, '0')}`;

      setLines((prev) => [...prev.slice(-6), { ts, pair, size, price }]);
    };

    addLine();
    const interval = setInterval(addLine, 1200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="interactive bg-steel border border-graphite p-6 overflow-hidden" style={{ borderRadius: '1.5rem' }}>
      <div className="flex items-center gap-2 mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-pulse" style={{ animation: 'ember-pulse 2s infinite' }} />
        <span className="text-xs text-ash" style={{ fontFamily: 'var(--font-mono)' }}>LIVE FEED</span>
      </div>
      <div className="space-y-1" style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', lineHeight: 1.6 }}>
        {lines.map((l, i) => (
          <div key={i} className="text-silver whitespace-nowrap overflow-hidden">
            <span className="text-ash">[{l.ts}]</span>{' '}
            <span className="text-signal">EXECUTE</span>{' '}
            <span className="text-bone">{l.pair}</span>{' '}
            <span className="text-silver">{l.size}</span>{' '}
            <span className="text-ash">@{l.price}</span>{' '}
            <span className="text-ember">FEE: $0.00</span>
          </div>
        ))}
        <span className="inline-block w-1.5 h-3 bg-ember" style={{ animation: 'blink 1s infinite' }} />
      </div>
    </div>
  );
}

function SchedulerCard() {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const [activeDay, setActiveDay] = useState(-1);
  const [alertSet, setAlertSet] = useState(false);

  useEffect(() => {
    const runCycle = () => {
      setActiveDay(-1);
      setAlertSet(false);
      setTimeout(() => setActiveDay(3), 800);
      setTimeout(() => setAlertSet(true), 2200);
      setTimeout(() => { setActiveDay(-1); setAlertSet(false); }, 4500);
    };
    runCycle();
    const interval = setInterval(runCycle, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="interactive bg-steel border border-graphite p-6 overflow-hidden" style={{ borderRadius: '1.5rem' }}>
      <p className="text-xs text-ash mb-4" style={{ fontFamily: 'var(--font-mono)' }}>Automated alerts — any market, any timezone</p>
      <div className="flex gap-2 mb-4 justify-center">
        {days.map((d, i) => (
          <div
            key={i}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-xs transition-all duration-300"
            style={{
              fontFamily: 'var(--font-mono)',
              background: i === activeDay ? 'var(--color-ember)' : 'var(--color-void)',
              color: i === activeDay ? 'var(--color-bone)' : 'var(--color-ash)',
              transform: i === activeDay ? 'scale(0.9)' : 'scale(1)',
            }}
          >
            {d}
          </div>
        ))}
      </div>
      <button
        className="w-full py-2 text-xs rounded-lg transition-all duration-500"
        style={{
          fontFamily: 'var(--font-mono)',
          background: alertSet ? 'var(--color-ember)' : 'var(--color-void)',
          color: alertSet ? 'var(--color-bone)' : 'var(--color-ash)',
          border: '1px solid var(--color-graphite)',
          cursor: 'default',
        }}
      >
        {alertSet ? '✓ Alert Set' : 'Set Alert'}
      </button>
    </div>
  );
}

/* ── Main Features Component ── */
export default function Features() {
  const sectionRef = useRef(null);
  const [active, setActive] = useState('fees');

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.feature-header', {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: EASE_ENTER,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' },
      });
      gsap.from('.feature-card-micro', {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: STAGGER_CARD,
        ease: EASE_ENTER,
        scrollTrigger: { trigger: '.feature-cards-grid', start: 'top 75%' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="features" className="section-features">
      <div className="container">
        {/* Header */}
        <div className="feature-header mb-16">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div>
              <span className="pill-tag mb-6">WHY TRADERS CHOOSE US</span>
              <h2 className="mt-6" style={{ fontFamily: 'var(--font-syne)', fontWeight: 800, fontSize: 'var(--text-xl)', color: 'var(--color-bone)' }}>
                Every edge,
              </h2>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 'var(--text-xl)', color: 'var(--color-ember)' }}>
                engineered.
              </h2>
              <p className="text-silver mt-4 max-w-lg" style={{ fontFamily: 'var(--font-syne)', fontSize: 'var(--text-base)', lineHeight: 1.7 }}>
                From sub-millisecond execution to zero-fee spot trading — infrastructure engineered around one objective: preserving your alpha, not extracting it.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignSelf: 'flex-end', paddingBottom: '0.5rem' }}>
              {[{ val: '6', label: 'Global DCs' }, { val: '$0', label: 'Spot Fees' }, { val: '99.99%', label: 'Uptime' }].map(s => (
                <div key={s.label} style={{ textAlign: 'center', padding: '0.875rem 1.25rem', borderRadius: '0.75rem', border: '1px solid rgba(42,45,53,0.6)', background: 'rgba(255,255,255,0.02)' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 'clamp(1.1rem, 2vw, 1.4rem)', color: 'var(--color-ember)', display: 'block', lineHeight: 1 }}>{s.val}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: '#52555E', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '0.375rem', display: 'block' }}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Accordion + Visualization */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {/* Accordion */}
          <div className="space-y-2">
            {features.map((f) => (
              <button
                key={f.key}
                onClick={() => setActive(f.key)}
                className="w-full text-left p-5 rounded-xl transition-all duration-300 flex items-start gap-4"
                style={{
                  background: active === f.key ? 'var(--color-ember-glow)' : 'transparent',
                  cursor: 'pointer',
                  border: 'none',
                  borderLeft: `3px solid ${active === f.key ? 'var(--color-ember)' : 'transparent'}`,
                  backgroundColor: active === f.key ? 'var(--color-ember-glow)' : 'transparent',
                }}
              >
                <span className={`mt-0.5 ${active === f.key ? 'text-ember' : 'text-ash'} transition-colors duration-300`}>
                  {f.icon}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: active === f.key ? '0.5rem' : 0 }}>
                    <h4
                      className={`${active === f.key ? 'text-bone' : 'text-silver'} transition-colors duration-300`}
                      style={{ fontFamily: 'var(--font-syne)', fontWeight: 600, fontSize: 'var(--text-lg)' }}
                    >
                      {f.title}
                    </h4>
                    {f.metric && (
                      <span style={{
                        fontFamily: 'var(--font-mono)', fontSize: '10px', padding: '2px 8px', borderRadius: '4px',
                        background: active === f.key ? 'rgba(201,106,63,0.12)' : 'rgba(255,255,255,0.04)',
                        color: active === f.key ? 'var(--color-ember)' : '#52555E',
                        border: `1px solid ${active === f.key ? 'rgba(201,106,63,0.25)' : 'rgba(42,45,53,0.6)'}`,
                        letterSpacing: '0.06em', whiteSpace: 'nowrap', transition: 'all 0.3s',
                      }}>
                        {f.metric}
                      </span>
                    )}
                  </div>
                  {active === f.key && (
                    <p className="text-silver" style={{ fontFamily: 'var(--font-syne)', fontSize: 'var(--text-sm)', lineHeight: 1.7, maxWidth: '400px' }}>
                      {f.desc}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Visualization Panel */}
          <div className="bg-iron border border-graphite p-8 flex items-center" style={{ borderRadius: '1.5rem' }}>
            <div className="w-full">{vizPanels[active]}</div>
          </div>
        </div>

        {/* Three interactive micro-UI cards */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22C55E', display: 'inline-block', animation: 'ember-pulse 2s infinite', flexShrink: 0 }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#52555E', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Live simulated data streams — not mockups</span>
          </div>
        </div>
        <div className="feature-cards-grid grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="feature-card-micro"><OrderBookCard /></div>
          <div className="feature-card-micro"><TelemetryCard /></div>
          <div className="feature-card-micro"><SchedulerCard /></div>
        </div>
      </div>
    </section>
  );
}

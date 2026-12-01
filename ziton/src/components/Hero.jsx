import { useRef, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createChart, CandlestickSeries } from 'lightweight-charts';
import { generateOHLC } from '../utils/generateOHLC';

gsap.registerPlugin(ScrollTrigger);

/* ── Ticker Data (fallback) ── */
const FALLBACK_TICKERS = [
  { id: 'bitcoin',     symbol: 'BTC',   price: 76162,   change: 1.84,  image: null },
  { id: 'ethereum',   symbol: 'ETH',   price: 3318.75, change: -2.51, image: null },
  { id: 'solana',     symbol: 'SOL',   price: 188.40,  change: 4.22,  image: null },
  { id: 'binancecoin',symbol: 'BNB',   price: 621.69,  change: -2.30, image: null },
  { id: 'avalanche-2',symbol: 'AVAX',  price: 38.91,   change: 3.07,  image: null },
  { id: 'chainlink',  symbol: 'LINK',  price: 14.82,   change: 1.12,  image: null },
  { id: 'polkadot',   symbol: 'DOT',   price: 7.43,    change: -0.88, image: null },
  { id: 'dogecoin',   symbol: 'DOGE',  price: 0.1821,  change: 2.44,  image: null },
];

function TickerItem({ symbol, price, change, image }) {
  if (price == null) return null;
  const isUp = (change ?? 0) >= 0;
  const fmtPrice = price >= 1000
    ? '$' + price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '$' + price.toLocaleString('en-US', { minimumFractionDigits: price < 1 ? 4 : 2, maximumFractionDigits: price < 1 ? 4 : 2 });
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.55rem',
      padding: '0 1.75rem',
      borderRight: '1px solid rgba(42,45,53,0.55)',
      flexShrink: 0,
      height: '100%',
    }}>
      {/* Coin logo or fallback dot */}
      {image ? (
        <img src={image} alt={symbol} width={14} height={14}
          style={{ borderRadius: '50%', opacity: 0.85, flexShrink: 0 }} />
      ) : (
        <span style={{
          width: '5px', height: '5px', borderRadius: '50%',
          background: isUp ? '#22C55E' : '#EF4444', flexShrink: 0, display: 'inline-block',
        }} />
      )}
      {/* Symbol */}
      <span style={{
        fontFamily: 'IBM Plex Mono', fontSize: '0.68rem', fontWeight: 500,
        color: '#9A9DA6', letterSpacing: '0.06em',
      }}>{symbol}</span>
      {/* Price */}
      <span style={{
        fontFamily: 'IBM Plex Mono', fontSize: '0.68rem',
        color: '#E3DED6', letterSpacing: '0.02em',
      }}>{fmtPrice}</span>
      {/* Change badge */}
      <span style={{
        fontFamily: 'IBM Plex Mono', fontSize: '0.6rem',
        color: isUp ? '#22C55E' : '#EF4444',
        background: isUp ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
        border: `1px solid ${isUp ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
        borderRadius: '4px',
        padding: '1px 5px',
        letterSpacing: '0.02em',
        lineHeight: 1.4,
        whiteSpace: 'nowrap',
      }}>
        {isUp ? '+' : ''}{change.toFixed(2)}%
      </span>
    </div>
  );
}

function LiveTickerBar() {
  const [tickers, setTickers] = useState(FALLBACK_TICKERS);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const ids = 'bitcoin,ethereum,solana,binancecoin,avalanche-2,chainlink,polkadot,dogecoin,matic-network,uniswap,litecoin,cardano';
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=12&page=1&sparkline=false`
        );
        if (!res.ok) return;
        const data = await res.json();
        const valid = data.filter((c) => c.current_price != null && c.symbol);
        if (!valid.length) return;
        setTickers(valid.map((c) => ({
          id: c.id,
          symbol: c.symbol.toUpperCase(),
          price: c.current_price,
          change: c.price_change_percentage_24h ?? 0,
          image: c.image,
        })));
        setLive(true);
      } catch (_) { /* keep fallback */ }
    };
    load();
    const poll = setInterval(load, 60_000);
    return () => clearInterval(poll);
  }, []);

  const items = [...tickers, ...tickers, ...tickers, ...tickers];

  return (
    <div style={{
      background: '#0A0C10',
      borderTop: '1px solid #1A1D24',
      borderBottom: '1px solid #1A1D24',
      height: '40px',
      display: 'flex',
      alignItems: 'center',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* Left fade mask */}
      <div aria-hidden style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: '80px', zIndex: 2,
        background: 'linear-gradient(90deg, #0A0C10 0%, transparent 100%)',
        pointerEvents: 'none',
      }} />
      {/* Right fade mask */}
      <div aria-hidden style={{
        position: 'absolute', right: 0, top: 0, bottom: 0, width: '80px', zIndex: 2,
        background: 'linear-gradient(270deg, #0A0C10 0%, transparent 100%)',
        pointerEvents: 'none',
      }} />
      {/* Live indicator */}
      <div aria-hidden style={{
        position: 'absolute', left: '1rem', zIndex: 3,
        display: 'flex', alignItems: 'center', gap: '0.35rem',
      }}>
        <span style={{
          width: '4px', height: '4px', borderRadius: '50%',
          background: live ? '#22C55E' : '#3A3D46', display: 'block',
          animation: live ? 'ember-pulse 2.5s infinite' : 'none',
        }} />
      </div>
      {/* Scrolling track */}
      <div className="ticker-track" style={{ display: 'flex', alignItems: 'center', height: '100%' }}>
        {items.map((t, i) => <TickerItem key={i} {...t} />)}
      </div>
    </div>
  );
}

/* ── Canvas Particle Dot Grid ── */
const ParticleGrid = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const mouse = { x: -9999, y: -9999 };

    const SPACING = 36;
    const REPEL_RADIUS = 120;
    const REPEL_STRENGTH = 0.18;
    const RETURN_STRENGTH = 0.08;
    const DAMPING = 0.75;
    let dots = [];

    const buildDots = () => {
      dots = [];
      for (let x = SPACING / 2; x < canvas.width; x += SPACING) {
        for (let y = SPACING / 2; y < canvas.height; y += SPACING) {
          dots.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 });
        }
      }
    };

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      buildDots();
    };
    resize();

    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove);

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dots.forEach((d) => {
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < REPEL_RADIUS && dist > 0) {
          const force = (REPEL_RADIUS - dist) / REPEL_RADIUS;
          d.vx += (dx / dist) * force * REPEL_STRENGTH * 8;
          d.vy += (dy / dist) * force * REPEL_STRENGTH * 8;
        }
        d.vx += (d.ox - d.x) * RETURN_STRENGTH;
        d.vy += (d.oy - d.y) * RETURN_STRENGTH;
        d.vx *= DAMPING;
        d.vy *= DAMPING;
        d.x += d.vx;
        d.y += d.vy;

        const distFromMouse = Math.sqrt((d.x - mouse.x) ** 2 + (d.y - mouse.y) ** 2);
        const proximity = Math.max(0, 1 - distFromMouse / REPEL_RADIUS);
        const opacity = 0.18 + proximity * 0.45;
        const radius = 1 + proximity * 1.2;

        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(42, 45, 53, ${opacity})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%',
        pointerEvents: 'none', zIndex: 0,
      }}
    />
  );
};

/* ── Live Chart Widget ── */
const ChartWidget = () => {
  const containerRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const seriesRef = useRef(null);
  const dataRef = useRef(null);
  const [price, setPrice] = useState(75266);
  const [delta, setDelta] = useState(1.80);
  const [bidAsk, setBidAsk] = useState({ bid: 75264.50, ask: 75267.80 });

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      width: containerRef.current.offsetWidth,
      height: containerRef.current.offsetHeight,
      layout: { background: { color: 'transparent' }, textColor: '#52555E' },
      grid: {
        vertLines: { color: 'rgba(42,45,53,0.4)' },
        horzLines: { color: 'rgba(42,45,53,0.4)' },
      },
      crosshair: { mode: 1 },
      rightPriceScale: { borderColor: 'rgba(42,45,53,0.4)', textColor: '#52555E' },
      timeScale: { borderColor: 'rgba(42,45,53,0.4)', textColor: '#52555E', visible: true },
      handleScroll: false,
      handleScale: false,
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#3DBFA8',
      downColor: '#C0504A',
      borderUpColor: '#3DBFA8',
      borderDownColor: '#C0504A',
      wickUpColor: '#3DBFA8',
      wickDownColor: '#C0504A',
    });

    const data = generateOHLC(120, 75000);
    series.setData(data);
    chart.timeScale().fitContent();
    seriesRef.current = series;
    chartInstanceRef.current = chart;
    dataRef.current = data;

    const interval = setInterval(() => {
      const d = dataRef.current;
      const last = d[d.length - 1];
      const change = (Math.random() - 0.49) * 80;
      const newClose = Math.max(last.close + change, 50000);
      last.high = Math.max(last.high, newClose);
      last.low = Math.min(last.low, newClose);
      last.close = parseFloat(newClose.toFixed(2));
      seriesRef.current.update(last);
      setPrice(Math.round(newClose));
      setDelta((prev) => +(prev + (Math.random() - 0.49) * 0.05).toFixed(2));
      setBidAsk({ bid: +(newClose - 1.3).toFixed(2), ask: +(newClose + 2.1).toFixed(2) });
    }, 1500);

    const ro = new ResizeObserver(() => {
      if (containerRef.current && chartInstanceRef.current) {
        chartInstanceRef.current.applyOptions({ width: containerRef.current.offsetWidth });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      clearInterval(interval);
      ro.disconnect();
      chart.remove();
    };
  }, []);

  return (
    <div style={{
      background: 'rgba(17,19,24,0.82)',
      backdropFilter: 'blur(24px)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '1.5rem',
      overflow: 'hidden',
      width: '100%',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1rem 1.25rem',
        borderBottom: '1px solid rgba(42,45,53,0.6)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%', background: '#3DBFA8',
            boxShadow: '0 0 8px rgba(61,191,168,0.6)', animation: 'ember-pulse 2s infinite',
          }} />
          <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.75rem', color: '#9A9DA6', letterSpacing: '0.05em' }}>BTC / USD</span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '1rem', fontWeight: 500, color: '#E3DED6' }}>
            ${price.toLocaleString()}
          </div>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.7rem', color: delta >= 0 ? '#3DBFA8' : '#C0504A' }}>
            {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(2)}%
          </div>
        </div>
      </div>
      {/* Chart area */}
      <div ref={containerRef} style={{ width: '100%', height: '280px' }} />
      {/* Bid/Ask footer */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1px 1fr',
        padding: '0.875rem 1.25rem',
        borderTop: '1px solid rgba(42,45,53,0.6)',
      }}>
        <div>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.65rem', color: '#52555E', letterSpacing: '0.08em' }}>BID</div>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.875rem', color: '#3DBFA8', marginTop: 2 }}>{bidAsk.bid.toLocaleString()}</div>
        </div>
        <div style={{ background: 'rgba(42,45,53,0.6)' }} />
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.65rem', color: '#52555E', letterSpacing: '0.08em' }}>ASK</div>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.875rem', color: '#C0504A', marginTop: 2 }}>{bidAsk.ask.toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
};

/* ── Social Proof Stats Strip ── */
/* ── Mini BTC Sparkline ── */
function Sparkline({ data, width = 140, height = 36 }) {
  if (!data || data.length < 2) return null;
  const prices = data.map(([, p]) => p);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const pts = prices
    .map((p, i) => {
      const x = (i / (prices.length - 1)) * width;
      const y = height - ((p - min) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const isUp = prices[prices.length - 1] >= prices[0];
  const lineColor = isUp ? '#22C55E' : '#EF4444';
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lineColor} stopOpacity="0.25" />
          <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${height} ${pts} ${width},${height}`}
        fill="url(#spark-fill)"
      />
      <polyline
        points={pts}
        fill="none"
        stroke={lineColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ── Stat Card with IntersectionObserver counter ── */
function StatCard({ stat, btcChart, hasLive }) {
  const cardRef = useRef(null);
  const rafRef = useRef(null);
  const displayedRef = useRef(0);
  const animatedRef = useRef(false);
  const [displayed, setDisplayed] = useState(0);

  const animate = useCallback((from, to, dur) => {
    cancelAnimationFrame(rafRef.current);
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 4);
      const cur = from + (to - from) * e;
      displayedRef.current = cur;
      setDisplayed(cur);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  // Trigger count-up on scroll into view
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !animatedRef.current) {
          animatedRef.current = true;
          observer.disconnect();
          animate(0, stat.rawVal, 2200);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-animate smoothly when live data replaces fallback
  useEffect(() => {
    if (!animatedRef.current) return;
    animate(displayedRef.current, stat.rawVal, 900);
  }, [stat.rawVal, animate]);

  const fmt = (v) =>
    stat.decimals > 0 ? v.toFixed(stat.decimals) : Math.round(v).toLocaleString();

  const isDown = stat.direction === 'down';
  const numColor = stat.direction ? (isDown ? '#EF4444' : '#22C55E') : '#E3DED6';

  return (
    <div
      ref={cardRef}
      className="spx-card"
      style={{
        background: '#0A0C10',
        padding: '2rem 1.75rem 1.75rem',
        position: 'relative',
        transition: 'background 0.3s ease',
      }}
    >
      {/* Top accent line */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          top: 0, left: '1.75rem', right: '1.75rem',
          height: '1px',
          background: `linear-gradient(90deg, ${
            stat.live ? 'rgba(34,197,94,0.5)' : 'rgba(201,106,63,0.35)'
          }, transparent)`,
        }}
      />

      {/* Label + live indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1.25rem' }}>
        {stat.live && hasLive && (
          <span style={{
            width: '4px', height: '4px', borderRadius: '50%',
            background: '#22C55E', display: 'inline-block', flexShrink: 0,
            animation: 'ember-pulse 2.5s infinite',
          }} />
        )}
        <span style={{
          fontFamily: 'IBM Plex Mono',
          fontSize: '0.58rem',
          letterSpacing: '0.16em',
          color: '#4A4D56',
          textTransform: 'uppercase',
        }}>
          {stat.label}
        </span>
      </div>

      {/* Big number */}
      <div style={{ marginBottom: stat.bar ? '1rem' : '0.875rem' }}>
        <span style={{
          fontFamily: 'IBM Plex Mono',
          fontSize: 'clamp(1.85rem, 2.8vw, 2.6rem)',
          fontWeight: 500,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: numColor,
        }}>
          {stat.prefix}{fmt(displayed)}{stat.suffix}
        </span>
      </div>

      {/* BTC dominance bar */}
      {stat.bar && (
        <div style={{ marginBottom: '0.875rem' }}>
          <div style={{
            height: '2px',
            background: 'rgba(255,255,255,0.06)',
            borderRadius: '2px',
            overflow: 'hidden',
            marginBottom: '0.875rem',
          }}>
            <div style={{
              height: '100%',
              width: `${Math.min(displayed, 100)}%`,
              background: 'linear-gradient(90deg, #C96A3F, #E8883F)',
              transition: 'width 0.6s ease',
              borderRadius: '2px',
            }} />
          </div>
          <Sparkline data={btcChart} width={140} height={32} />
        </div>
      )}

      {/* Sublabel */}
      <p style={{
        fontFamily: 'Syne, sans-serif',
        fontSize: '0.72rem',
        color: '#3A3D46',
        lineHeight: 1.4,
        marginTop: stat.bar ? 0 : '0.125rem',
      }}>
        {stat.sub}
      </p>
    </div>
  );
}

/* ── SocialProofStrip ── */
function SocialProofStrip() {
  const stripRef = useRef(null);
  const [globalData, setGlobalData] = useState(null);
  const [btcChart, setBtcChart] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [, forceRender] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [gRes, cRes] = await Promise.all([
          fetch('https://api.coingecko.com/api/v3/global'),
          fetch('https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=1'),
        ]);
        if (gRes.ok) {
          const g = await gRes.json();
          setGlobalData(g.data);
          setUpdatedAt(Date.now());
        }
        if (cRes.ok) {
          const c = await cRes.json();
          const step = Math.max(1, Math.floor(c.prices.length / 72));
          setBtcChart(c.prices.filter((_, i) => i % step === 0));
        }
      } catch (_) { /* silent fallback */ }
    };
    load();
    const poll = setInterval(load, 60_000);
    const clock = setInterval(() => forceRender((n) => n + 1), 5000);
    return () => { clearInterval(poll); clearInterval(clock); };
  }, []);

  const fmtAgo = () => {
    if (!updatedAt) return null;
    const s = Math.floor((Date.now() - updatedAt) / 1000);
    return s < 60 ? `${s}s ago` : `${Math.floor(s / 60)}m ago`;
  };

  const mktChange = globalData?.market_cap_change_percentage_24h_usd ?? null;

  const stats = [
    {
      id: 'vol',
      rawVal: globalData ? globalData.total_volume.usd / 1e12 : 2.41,
      decimals: 2,
      prefix: '$',
      suffix: 'T',
      label: '24h Volume',
      sub: 'Global crypto activity',
      live: true,
    },
    {
      id: 'dom',
      rawVal: globalData ? globalData.market_cap_percentage.btc : 54.2,
      decimals: 1,
      prefix: '',
      suffix: '%',
      label: 'BTC Dominance',
      sub: 'Share of total market cap',
      bar: true,
    },
    {
      id: 'coins',
      rawVal: globalData ? globalData.active_cryptocurrencies : 17254,
      decimals: 0,
      prefix: '',
      suffix: '',
      label: 'Active Assets',
      sub: 'Listed & tradeable today',
    },
    {
      id: 'mkt',
      rawVal: mktChange != null ? Math.abs(mktChange) : 1.85,
      decimals: 2,
      prefix: mktChange != null ? (mktChange >= 0 ? '+' : '−') : '+',
      suffix: '%',
      label: 'Market Cap 24h',
      sub: 'Global sentiment shift',
      direction: mktChange != null ? (mktChange >= 0 ? 'up' : 'down') : 'up',
    },
  ];

  // GSAP card stagger entrance
  useLayoutEffect(() => {
    if (!stripRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.spx-header', {
        y: 20, opacity: 0, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: stripRef.current, start: 'top 85%', once: true },
      });
      gsap.from('.spx-card', {
        y: 40, opacity: 0, duration: 0.75,
        stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: stripRef.current, start: 'top 85%', once: true },
      });
    }, stripRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={stripRef} style={{
      background: '#0A0C10',
      position: 'relative',
      overflow: 'hidden',
      padding: 'clamp(3.5rem, 5vw, 5rem) 0',
    }}>
      {/* Full-width ember gradient line at top */}
      <div aria-hidden style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
        background: 'linear-gradient(90deg, transparent 0%, rgba(201,106,63,0.5) 25%, rgba(201,106,63,0.5) 75%, transparent 100%)',
      }} />
      {/* Subtle radial glow */}
      <div aria-hidden style={{
        position: 'absolute', top: '-150px', left: '50%', transform: 'translateX(-50%)',
        width: '700px', height: '350px',
        background: 'radial-gradient(ellipse, rgba(201,106,63,0.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0 clamp(1.5rem, 5vw, 6rem)',
      }}>
        {/* Header row */}
        <div className="spx-header" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '2.5rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <span style={{
              width: '6px', height: '6px', borderRadius: '50%',
              background: '#22C55E', display: 'block', flexShrink: 0,
              animation: 'ember-pulse 2s infinite',
            }} />
            <span style={{
              fontFamily: 'IBM Plex Mono',
              fontSize: '0.68rem',
              letterSpacing: '0.16em',
              color: '#9A9DA6',
              textTransform: 'uppercase',
            }}>
              Live Market Intelligence
            </span>
          </div>
          <span style={{
            fontFamily: 'IBM Plex Mono',
            fontSize: '0.63rem',
            color: '#3A3D46',
            letterSpacing: '0.06em',
          }}>
            {fmtAgo() ? `Updated ${fmtAgo()}` : 'Connecting…'}
          </span>
        </div>

        {/* Stats grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1px',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: '12px',
          overflow: 'hidden',
        }}>
          {stats.map((stat) => (
            <StatCard
              key={stat.id}
              stat={stat}
              btcChart={stat.id === 'dom' ? btcChart : null}
              hasLive={!!globalData}
            />
          ))}
        </div>

        {/* Footer row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '1.5rem',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}>
          <span style={{
            fontFamily: 'Syne, sans-serif',
            fontSize: '0.72rem',
            color: '#2A2D35',
          }}>
            Market data via CoinGecko · Refreshes every 60s
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            {['BTC', 'ETH', 'BNB', 'SOL', 'AVAX', 'MATIC'].map((sym) => (
              <span key={sym} style={{
                fontFamily: 'IBM Plex Mono',
                fontSize: '0.58rem',
                color: '#2E3038',
                letterSpacing: '0.1em',
              }}>
                {sym}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Slot Word — departure-board flip ── */
const WORDS = ['fastest', 'sharpest', 'leanest', 'precise'];
const LONGEST_WORD = WORDS.reduce((a, b) => (a.length > b.length ? a : b));

const SlotWord = () => {
  const [current, setCurrent] = useState(0);
  const [next, setNext] = useState(1);
  const [phase, setPhase] = useState('idle');

  useEffect(() => {
    const startDelay = setTimeout(() => {
      const interval = setInterval(() => {
        setPhase('exit');
        setTimeout(() => {
          setCurrent((c) => (c + 1) % WORDS.length);
          setNext((n) => (n + 1) % WORDS.length);
          setPhase('enter');
          setTimeout(() => setPhase('idle'), 250);
        }, 200);
      }, 2500);
      return () => clearInterval(interval);
    }, 3500);
    return () => clearTimeout(startDelay);
  }, []);

  return (
    <span style={{ display: 'inline-block', verticalAlign: 'text-bottom' }}>
      {/* Word container — width locked to longest word via hidden sizer */}
      <span style={{
        display: 'inline-block',
        overflow: 'hidden',
        height: '1.15em',
        position: 'relative',
        verticalAlign: 'top',
      }}>
        {/* Hidden sizer: establishes stable width = longest word */}
        <span aria-hidden="true" style={{
          visibility: 'hidden',
          display: 'inline-block',
          whiteSpace: 'nowrap',
          color: '#C96A3F',
        }}>
          {LONGEST_WORD}
        </span>
        {/* Current word — always absolute, exits upward */}
        <span style={{
          display: 'block',
          position: 'absolute',
          top: 0, left: 0,
          color: '#C96A3F',
          transform: phase === 'exit' ? 'translateY(-110%)' : 'translateY(0%)',
          opacity: phase === 'exit' ? 0 : 1,
          transition: 'transform 0.2s cubic-bezier(0.55, 0, 1, 0.45), opacity 0.15s ease',
          willChange: 'transform',
          whiteSpace: 'nowrap',
        }}>
          {WORDS[current]}
        </span>
        {/* Next word — enters from below */}
        {phase !== 'idle' && (
          <span style={{
            display: 'block',
            position: 'absolute',
            top: 0, left: 0,
            color: '#C96A3F',
            transform: phase === 'enter' ? 'translateY(0%)' : 'translateY(110%)',
            opacity: phase === 'enter' ? 1 : 0,
            transition: 'transform 0.22s cubic-bezier(0, 0.55, 0.45, 1), opacity 0.15s ease 0.05s',
            willChange: 'transform',
            whiteSpace: 'nowrap',
          }}>
            {WORDS[next]}
          </span>
        )}
      </span>
      {/* Ember underline — remounts on each swap to replay animation */}
      <span
        key={current}
        style={{
          display: 'block',
          height: '2px',
          background: '#C96A3F',
          marginTop: '3px',
          transformOrigin: 'left',
          animation: 'underline-draw 0.35s cubic-bezier(0, 0.55, 0.45, 1) forwards',
        }}
      />
    </span>
  );
};

/* ── Hero ── */
export default function Hero() {
  const heroRef = useRef(null);
  const labelRef = useRef(null);
  const line1Ref = useRef(null);
  const svgTextRef = useRef(null);
  const subtextRef = useRef(null);
  const cta1Ref = useRef(null);
  const cta2Ref = useRef(null);
  const chartRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Label fades up
      gsap.from(labelRef.current, { y: 20, opacity: 0, duration: 0.7, ease: 'power3.out', delay: 0.2 });

      // 2. Line 1 — heading reveal
      gsap.from(line1Ref.current, {
        opacity: 0,
        y: 30,
        duration: 0.7,
        ease: 'power3.out',
        delay: 0.5,
      });

      // 3. Line 2 — SVG stroke-draw then fill
      if (svgTextRef.current) {
        gsap.fromTo(
          svgTextRef.current,
          { strokeDashoffset: 2000, fillOpacity: 0 },
          { strokeDashoffset: 0, fillOpacity: 1, duration: 1.8, ease: 'power2.out', delay: 1.1 }
        );
      }

      // 4. Subtext + CTAs stagger up
      gsap.from([subtextRef.current, cta1Ref.current, cta2Ref.current], {
        y: 24, opacity: 0, duration: 0.8,
        stagger: 0.1, ease: 'power3.out', delay: 2.0,
      });

      // 5. Chart slides in from right
      gsap.from(chartRef.current, {
        x: 60, opacity: 0, duration: 1.2,
        ease: 'expo.out', delay: 0.8,
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section
        ref={heroRef}
        id="hero"
        style={{
          position: 'relative',
          height: '100dvh',
          minHeight: '700px',
          display: 'flex',
          alignItems: 'flex-end',
          overflow: 'hidden',
          background: '#090B0F',
        }}
      >
        {/* Canvas particle grid */}
        <ParticleGrid />

        {/* Radial vignette — fades dots toward edges + left side for text legibility */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 1,
          background: 'radial-gradient(ellipse 70% 70% at 30% 60%, transparent 30%, #090B0F 80%)',
          pointerEvents: 'none',
        }} />

        {/* Main grid: text LEFT / chart RIGHT */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
            alignItems: 'center',
            gap: '3rem',
            width: '100%',
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '8rem clamp(1.5rem, 5vw, 6rem) clamp(3rem, 6vh, 6rem)',
            boxSizing: 'border-box',
          }}
        >
          {/* ── LEFT: Text block ── */}
          <div style={{ minWidth: 0, maxWidth: '100%' }}>
            {/* Label pill */}
            <div ref={labelRef} style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              marginBottom: '2rem',
              padding: '0.35rem 0.875rem',
              borderRadius: '9999px',
              border: '1px solid rgba(201,106,63,0.3)',
              background: 'rgba(201,106,63,0.08)',
            }}>
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#C96A3F', animation: 'ember-pulse 2s infinite', display: 'block', flexShrink: 0 }} />
              <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.7rem', color: '#C96A3F', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Now in early access
              </span>
            </div>

            {/* Line 1 — slot word */}
            <div ref={line1Ref} className="hero-h1-sans">
              The market&apos;s <SlotWord />
            </div>

            {/* Line 2 — SVG stroke-fill draw */}
            <svg
              viewBox="0 0 900 130"
              style={{ width: '100%', overflow: 'visible', marginTop: '-0.5rem', display: 'block' }}
              aria-hidden="true"
            >
              <text
                ref={svgTextRef}
                x="0"
                y="110"
                fontFamily="DM Serif Display"
                fontStyle="italic"
                fontSize="108"
                fill="#C96A3F"
                fillOpacity="0"
                stroke="#C96A3F"
                strokeWidth="0.8"
                strokeDasharray="2000"
                strokeDashoffset="2000"
              >
                instrument.
              </text>
            </svg>

            {/* Subtext */}
            <p
              ref={subtextRef}
              style={{
                fontFamily: 'Syne, sans-serif',
                fontSize: 'clamp(0.9rem, 1.3vw, 1.05rem)',
                color: '#9A9DA6',
                lineHeight: 1.65,
                maxWidth: '460px',
                marginTop: '1.5rem',
              }}
            >
              Real-time execution, zero-fee spot trading, and institutional-grade analytics — in one seamless interface.
            </p>

            {/* CTAs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '2rem' }}>
              <button ref={cta1Ref} className="btn-primary">
                <span className="btn-bg" />
                <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  Get Early Access
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 3l5 5-5 5" />
                  </svg>
                </span>
              </button>
              <a ref={cta2Ref} href="#features" className="btn-ghost">
                See how it works
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 6l5 5 5-5" />
                </svg>
              </a>
            </div>
          </div>

          {/* ── RIGHT: Live chart ── */}
          <div ref={chartRef} style={{ width: '100%', minWidth: 0, maxWidth: '100%' }}>
            <ChartWidget />
          </div>
        </div>
      </section>

      {/* Ticker Bar */}
      <LiveTickerBar />

      <SocialProofStrip />
    </>
  );
}

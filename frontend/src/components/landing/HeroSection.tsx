'use client'
import { useRef, useMemo } from 'react'
import { motion, useInView } from 'framer-motion'
import Link from 'next/link'
import { useCoinChart, formatPrice } from '@/lib/coingecko'

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.10, delayChildren: 0.2 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 28, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
}

function CandlestickChart({ prices }: { prices: [number, number][] }) {
  const candles = useMemo(() => {
    if (!prices || prices.length < 24) return []
    const step = Math.max(1, Math.floor(prices.length / 60))
    const grouped: { o: number; h: number; l: number; c: number }[] = []
    for (let i = 0; i < prices.length - step; i += step) {
      const slice = prices.slice(i, i + step).map(p => p[1])
      grouped.push({ o: slice[0], c: slice[slice.length - 1], h: Math.max(...slice), l: Math.min(...slice) })
    }
    return grouped.slice(-48)
  }, [prices])

  if (candles.length === 0) return null

  const allPrices = candles.flatMap(c => [c.h, c.l])
  const min = Math.min(...allPrices)
  const max = Math.max(...allPrices)
  const range = max - min || 1
  const W = 720, H = 320, padY = 20
  const candleW = (W - 40) / candles.length
  const gap = candleW * 0.25
  const toY = (v: number) => padY + ((max - v) / range) * (H - padY * 2)

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="bull-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22C55E" /><stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
        <linearGradient id="bear-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EF4444" /><stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      {[0.2, 0.4, 0.6, 0.8].map(pct => {
        const y = padY + pct * (H - padY * 2)
        return <line key={pct} x1="20" y1={y} x2={W - 20} y2={y} stroke="rgba(28,25,23,0.04)" strokeWidth="1" />
      })}
      {candles.map((c, i) => {
        const isBull = c.c >= c.o
        const x = 20 + i * candleW
        const bodyTop = toY(Math.max(c.o, c.c))
        const bodyBot = toY(Math.min(c.o, c.c))
        const bodyH = Math.max(1, bodyBot - bodyTop)
        const wickX = x + candleW / 2
        return (
          <motion.g key={i} initial={{ opacity: 0, scaleY: 0 }} animate={{ opacity: 1, scaleY: 1 }}
            transition={{ delay: 0.4 + i * 0.008, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: `${wickX}px ${H}px` }}>
            <line x1={wickX} y1={toY(c.h)} x2={wickX} y2={toY(c.l)} stroke={isBull ? '#22C55E' : '#EF4444'} strokeWidth="1" opacity="0.6" />
            <rect x={x + gap} y={bodyTop} width={Math.max(1, candleW - gap * 2)} height={bodyH} rx="1" fill={isBull ? 'url(#bull-grad)' : 'url(#bear-grad)'} opacity="0.85" />
          </motion.g>
        )
      })}
      {candles.length > 0 && (
        <motion.line x1="20" y1={toY(candles[candles.length - 1].c)} x2={W - 20} y2={toY(candles[candles.length - 1].c)}
          stroke="rgba(255,159,127,0.5)" strokeWidth="1" strokeDasharray="4 4"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 1, duration: 0.8 }} />
      )}
    </svg>
  )
}

function PriceBadge({ price, change }: { price: number; change: number }) {
  const isUp = change >= 0
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-lg"
      style={{ background: 'rgba(255,255,255,0.80)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.6)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <span className="text-[13px] font-semibold text-espresso-700 tracking-tight" style={{ fontFamily: "'Space Grotesk', monospace" }}>
        BTC {formatPrice(price)}
      </span>
      <span className={`text-[12px] font-semibold ${isUp ? 'text-bull' : 'text-bear'}`}>
        {isUp ? '\u2191' : '\u2193'} {Math.abs(change).toFixed(2)}%
      </span>
    </motion.div>
  )
}

export default function HeroSection() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const { data: chartData } = useCoinChart('bitcoin', 7)
  const lastPrice = chartData?.prices?.[chartData.prices.length - 1]?.[1] ?? 0
  const firstPrice = chartData?.prices?.[0]?.[1] ?? 0
  const priceChange = firstPrice > 0 ? ((lastPrice - firstPrice) / firstPrice) * 100 : 0

  return (
    <section ref={ref} className="relative z-10 pt-28 md:pt-36 pb-8 px-5">
      <div className="max-w-[1080px] mx-auto">
        <motion.div variants={stagger} initial="hidden" animate={inView ? 'show' : 'hidden'} className="text-center max-w-[680px] mx-auto">
          <motion.div variants={fadeUp} className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-semibold tracking-[0.04em] uppercase"
              style={{ background: 'rgba(45,212,191,0.08)', color: '#0D9488', border: '1px solid rgba(45,212,191,0.15)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              Now in Early Access
            </span>
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-[clamp(2.8rem,7vw,5.2rem)] font-bold tracking-[-0.045em] leading-[1.02]"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            <span className="text-espresso">Trading </span>
            <span className="relative inline-block">
              <span className="relative z-10 bg-gradient-to-r from-peach-500 via-peach to-teal-400 bg-clip-text text-transparent">just evolved</span>
            </span>
            <span className="text-espresso">.</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-5 text-[17px] md:text-[18px] text-espresso-400 leading-relaxed max-w-[480px] mx-auto">
            Real-time execution, zero-fee spot trading, and institutional-grade analytics -- in one seamless interface.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register" className="group w-full sm:w-auto">
              <motion.span className="relative inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-xl text-[15px] font-semibold text-white overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #1C1917 0%, #292524 100%)', boxShadow: '0 1px 3px rgba(0,0,0,0.15), 0 8px 24px rgba(28,25,23,0.12)' }}
                whileHover={{ boxShadow: '0 1px 3px rgba(0,0,0,0.15), 0 12px 40px rgba(28,25,23,0.18)', scale: 1.015 }}
                whileTap={{ scale: 0.98 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}>
                <span className="relative z-10">Get Early Access</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="relative z-10 transition-transform duration-300 group-hover:translate-x-0.5">
                  <path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: 'linear-gradient(135deg, #44403C 0%, #292524 50%, #1C1917 100%)' }} />
              </motion.span>
            </Link>
            <Link href="#features" className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-[15px] font-medium text-espresso-500 hover:text-espresso-800 transition-all duration-300"
              style={{ border: '1px solid rgba(28,25,23,0.08)', background: 'rgba(255,255,255,0.50)' }}>
              See how it works
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="transition-transform duration-300 group-hover:translate-y-0.5">
                <path d="M7 3V11M7 11L3.5 7.5M7 11L10.5 7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="mt-14 md:mt-16 relative max-w-[780px] mx-auto">
          <div className="relative rounded-2xl overflow-hidden p-1"
            style={{ background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(24px) saturate(130%)', WebkitBackdropFilter: 'blur(24px) saturate(130%)', border: '1px solid rgba(255,255,255,0.65)', boxShadow: '0 1px 2px rgba(0,0,0,0.02), 0 4px 16px rgba(0,0,0,0.04), 0 16px 56px rgba(0,0,0,0.04)' }}>
            <div className="relative rounded-xl overflow-hidden bg-white/40 p-4 md:p-6" style={{ minHeight: 260 }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#F7931A] flex items-center justify-center">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M8.5 4.5C8.5 3.12 7.38 2 6 2C4.62 2 3.5 3.12 3.5 4.5C3.5 5.88 4.62 7 6 7V10M6 2V1M6 7C7.38 7 8.5 8.12 8.5 9.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <span className="text-[14px] font-semibold text-espresso-700">Bitcoin</span>
                  <span className="text-[12px] text-espresso-400">BTC/USD</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {['1D', '1W', '1M', '3M'].map((label, i) => (
                    <span key={label} className="px-2.5 py-1 rounded-md text-[11px] font-medium"
                      style={{ background: i === 1 ? 'rgba(28,25,23,0.06)' : 'transparent', color: i === 1 ? '#1C1917' : '#A8A29E' }}>
                      {label}
                    </span>
                  ))}
                </div>
              </div>
              {chartData?.prices ? (
                <CandlestickChart prices={chartData.prices} />
              ) : (
                <div className="h-[260px] flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-espresso-200 border-t-peach rounded-full animate-spin" />
                </div>
              )}
              {lastPrice > 0 && <PriceBadge price={lastPrice} change={priceChange} />}
            </div>
          </div>
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-[70%] h-16 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(ellipse, rgba(45,212,191,0.08) 0%, rgba(255,159,127,0.06) 40%, transparent 70%)', filter: 'blur(20px)' }} />
        </motion.div>
      </div>
    </section>
  )
}
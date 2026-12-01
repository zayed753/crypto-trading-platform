'use client'
import { useRef, useEffect, useState } from 'react'
import { motion, useInView, animate } from 'framer-motion'

function Counter({ target, prefix = '', suffix = '' }: { target: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState('0')
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })

  useEffect(() => {
    if (!inView) return
    const ctrl = animate(0, target, {
      duration: 2, ease: [0.16, 1, 0.3, 1],
      onUpdate(v) {
        if (target >= 1000) setDisplay(Math.floor(v).toLocaleString())
        else setDisplay(v.toFixed(target < 10 ? 2 : 0))
      },
    })
    return () => ctrl.stop()
  }, [inView, target])

  return <span ref={ref}>{prefix}{display}{suffix}</span>
}

const stats = [
  { value: 2.4, prefix: '$', suffix: 'B+', label: 'Trading Volume' },
  { value: 180, prefix: '', suffix: 'K+', label: 'Active Traders' },
  { value: 99.99, prefix: '', suffix: '%', label: 'Uptime' },
  { value: 48, prefix: '<', suffix: 'ms', label: 'Avg. Execution' },
]

const testimonials = [
  { quote: "Ziton's execution speed completely changed my scalping strategy. Nothing else compares on the market.", name: 'Marcus Chen', role: 'Quantitative Trader', avatar: 'MC' },
  { quote: 'Finally a platform that treats zero fees as a standard, not a gimmick. My PnL improved overnight.', name: 'Sarah Okafor', role: 'DeFi Researcher', avatar: 'SO' },
  { quote: 'The API is rock solid -- 99.99% uptime and sub-5ms ticks. We migrated our entire algo stack to Ziton.', name: 'James Whitford', role: 'CTO, Aegis Capital', avatar: 'JW' },
]

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } } }

export default function StatsTestimonials() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section ref={ref} className="relative z-10 py-20 md:py-28 px-5">
      <div className="max-w-[1080px] mx-auto">
        <motion.div variants={stagger} initial="hidden" animate={inView ? 'show' : 'hidden'}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4 mb-20">
          {stats.map((s) => (
            <motion.div key={s.label} variants={fadeUp} className="text-center">
              <div className="text-[clamp(2rem,5vw,3rem)] font-bold tracking-[-0.04em] text-espresso" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                <Counter target={s.value} prefix={s.prefix} suffix={s.suffix} />
              </div>
              <div className="text-[13px] text-espresso-400 mt-1 font-medium">{s.label}</div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="text-center mb-10">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold tracking-[0.06em] uppercase mb-4"
            style={{ background: 'rgba(28,25,23,0.04)', color: '#78716C' }}>Testimonials</span>
          <h2 className="text-[clamp(1.6rem,3.5vw,2.4rem)] font-bold tracking-[-0.03em] text-espresso"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Trusted by serious traders</h2>
        </motion.div>

        <motion.div variants={stagger} initial="hidden" animate={inView ? 'show' : 'hidden'}
          className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testimonials.map((t) => (
            <motion.div key={t.name} variants={fadeUp} className="relative rounded-2xl p-6 md:p-7"
              style={{ background: 'rgba(255,255,255,0.55)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.65)', boxShadow: '0 1px 3px rgba(0,0,0,0.02), 0 4px 16px rgba(0,0,0,0.02)' }}>
              <svg width="24" height="18" viewBox="0 0 24 18" className="mb-4 text-peach-300">
                <path d="M0 18V10.8C0 4.32 3.36 1.08 10.08 0L10.92 2.16C7.44 3.24 5.52 5.52 5.16 9H9.6V18H0ZM13.44 18V10.8C13.44 4.32 16.8 1.08 23.52 0L24 2.16C20.88 3.24 18.96 5.52 18.6 9H23.04V18H13.44Z" fill="currentColor" />
              </svg>
              <p className="text-[15px] text-espresso-600 leading-relaxed mb-6">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #1C1917, #44403C)' }}>{t.avatar}</div>
                <div>
                  <div className="text-[14px] font-semibold text-espresso-700">{t.name}</div>
                  <div className="text-[12px] text-espresso-400">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

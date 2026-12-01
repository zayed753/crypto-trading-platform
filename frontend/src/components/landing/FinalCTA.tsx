'use client'
import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import Link from 'next/link'

export default function FinalCTA() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section ref={ref} className="relative z-10 py-20 md:py-28 px-5">
      <div className="max-w-[680px] mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[300px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(ellipse, rgba(255,159,127,0.06) 0%, rgba(45,212,191,0.04) 50%, transparent 70%)', filter: 'blur(40px)' }} />
          <h2 className="relative text-[clamp(2rem,5vw,3.2rem)] font-bold tracking-[-0.04em] text-espresso leading-tight mb-5"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Ready to{' '}
            <span className="bg-gradient-to-r from-peach-500 to-teal-400 bg-clip-text text-transparent">evolve</span>?
          </h2>
          <p className="relative text-[16px] md:text-[17px] text-espresso-400 leading-relaxed max-w-[420px] mx-auto mb-8">
            Join 180,000+ traders already using Ziton. Get early access and start trading with zero fees today.
          </p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col sm:flex-row items-center gap-3 max-w-[460px] mx-auto">
            <div className="relative w-full sm:flex-1">
              <input type="email" placeholder="Enter your email"
                className="w-full px-4 py-3.5 rounded-xl text-[15px] text-espresso-700 placeholder:text-espresso-300 outline-none transition-all duration-200 focus:ring-2 focus:ring-peach-200"
                style={{ background: 'rgba(255,255,255,0.70)', border: '1px solid rgba(28,25,23,0.08)', backdropFilter: 'blur(12px)' }} />
            </div>
            <Link href="/register" className="w-full sm:w-auto">
              <motion.span className="group inline-flex items-center justify-center gap-2 w-full px-7 py-3.5 rounded-xl text-[15px] font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #1C1917 0%, #292524 100%)', boxShadow: '0 1px 3px rgba(0,0,0,0.15), 0 8px 24px rgba(28,25,23,0.12)' }}
                whileHover={{ boxShadow: '0 1px 3px rgba(0,0,0,0.15), 0 12px 40px rgba(28,25,23,0.18)', scale: 1.015 }}
                whileTap={{ scale: 0.98 }}>
                Get Early Access
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform duration-300 group-hover:translate-x-0.5">
                  <path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.span>
            </Link>
          </motion.div>
          <p className="relative mt-4 text-[12px] text-espresso-300">
            No credit card required &middot; Get started in under 2 minutes
          </p>
        </motion.div>
      </div>
    </section>
  )
}
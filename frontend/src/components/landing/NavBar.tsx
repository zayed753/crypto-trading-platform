'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from 'framer-motion'
import Link from 'next/link'

/* --- Custom SVG Icons --- */

function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <defs>
        <linearGradient id="lg" x1="0" y1="32" x2="32" y2="0">
          <stop offset="0%" stopColor="#FF9F7F" />
          <stop offset="100%" stopColor="#E06B3A" />
        </linearGradient>
        <linearGradient id="lg2" x1="0" y1="24" x2="32" y2="8">
          <stop offset="0%" stopColor="#FF9F7F" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#E06B3A" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <rect x="3" y="18" width="5" height="11" rx="2.5" fill="url(#lg2)" />
      <rect x="10.5" y="12" width="5" height="17" rx="2.5" fill="url(#lg)" opacity="0.6" />
      <rect x="18" y="7" width="5" height="22" rx="2.5" fill="url(#lg)" opacity="0.85" />
      <rect x="25.5" y="3" width="5" height="26" rx="2.5" fill="url(#lg)" />
    </svg>
  )
}

function ArrowUpRight() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" className="transition-transform duration-300 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]">
      <path d="M3.5 9.5L9.5 3.5M9.5 3.5H4.5M9.5 3.5V8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* --- Nav Link with pill hover --- */
function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false)

  return (
    <a
      href={href}
      className="relative px-3.5 py-1.5 mx-0.5 text-[13px] tracking-[0.01em] font-medium transition-colors duration-500"
      style={{ color: hovered ? '#1C1917' : '#78716C' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="relative z-10">{children}</span>
      <motion.span
        className="absolute inset-0 rounded-lg"
        style={{ backgroundColor: 'rgba(28,25,23,0.045)' }}
        initial={false}
        animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.92 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
      />
    </a>
  )
}

const NAV_LINKS = [
  { label: 'Markets', href: '#markets' },
  { label: 'Features', href: '#features' },
  { label: 'Security', href: '#security' },
  { label: 'Pricing', href: '#pricing' },
]

/* === NAVBAR === */

export default function NavBar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [atTop, setAtTop] = useState(true)
  const { scrollY } = useScroll()
  const lastScrollRef = useRef(0)

  // Hide on scroll down, show on scroll up
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = lastScrollRef.current
    if (latest > 80 && latest > prev + 5) {
      setHidden(true)
    } else if (latest < prev - 5) {
      setHidden(false)
    }
    setAtTop(latest < 10)
    lastScrollRef.current = latest
  })

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const closeMobile = useCallback(() => setMobileOpen(false), [])

  return (
    <>
      <motion.header
        animate={{
          y: hidden && !mobileOpen ? -100 : 0,
          opacity: hidden && !mobileOpen ? 0 : 1,
        }}
        transition={{
          y: { duration: 0.35, ease: [0.32, 0.72, 0, 1] },
          opacity: { duration: 0.25 },
        }}
        className="fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none"
        style={{ paddingTop: 12, paddingLeft: 16, paddingRight: 16 }}
      >
        <motion.nav
          className="pointer-events-auto relative w-full max-w-[880px] flex items-center justify-between"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.15 }}
          style={{
            height: 52,
            paddingLeft: 18,
            paddingRight: 6,
            borderRadius: 16,
            background: atTop
              ? 'rgba(255,255,255,0.35)'
              : 'rgba(255,255,255,0.72)',
            backdropFilter: atTop ? 'blur(16px) saturate(120%)' : 'blur(28px) saturate(180%)',
            WebkitBackdropFilter: atTop ? 'blur(16px) saturate(120%)' : 'blur(28px) saturate(180%)',
            border: `1px solid rgba(255,255,255,${atTop ? '0.45' : '0.35'})`,
            boxShadow: atTop
              ? 'none'
              : '0 1px 2px rgba(0,0,0,0.02), 0 4px 16px rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.03)',
            transition: 'background 0.5s, backdrop-filter 0.5s, border 0.5s, box-shadow 0.5s',
          }}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="relative w-[26px] h-[26px]">
              <LogoMark className="w-full h-full" />
            </div>
            <span
              className="text-[15px] font-semibold tracking-[-0.03em]"
              style={{ fontFamily: "'Space Grotesk', sans-serif", color: '#1C1917' }}
            >
              Ziton
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.label} href={link.href}>
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center gap-1.5">
            <Link
              href="/login"
              className="px-4 py-1.5 text-[13px] font-medium text-espresso-400 hover:text-espresso-700 transition-colors duration-300"
            >
              Log in
            </Link>

            <Link href="/register" className="group">
              <span
                className="relative inline-flex items-center gap-1.5 pl-4 pr-3.5 py-[7px] rounded-[10px] text-[13px] font-semibold text-white overflow-hidden transition-shadow duration-300 hover:shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, #292524 0%, #1C1917 100%)',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.12), 0 0 0 0.5px rgba(255,255,255,0.05) inset',
                }}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  Get Early Access
                  <ArrowUpRight />
                </span>
                <span
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: 'linear-gradient(135deg, #44403C 0%, #292524 100%)' }}
                />
              </span>
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2.5 -mr-0.5 text-espresso-500 hover:text-espresso transition-colors rounded-xl"
            onClick={() => setMobileOpen(prev => !prev)}
            aria-label="Toggle menu"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <motion.path
                d={mobileOpen ? 'M4.5 4.5L13.5 13.5' : 'M3 5.5H15'}
                stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
                animate={{ d: mobileOpen ? 'M4.5 4.5L13.5 13.5' : 'M3 5.5H15' }}
                transition={{ duration: 0.2 }}
              />
              <motion.path
                d={mobileOpen ? 'M4.5 13.5L13.5 4.5' : 'M3 9H11'}
                stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
                animate={{ d: mobileOpen ? 'M4.5 13.5L13.5 4.5' : 'M3 9H11', opacity: 1 }}
                transition={{ duration: 0.2 }}
              />
              <motion.path
                d="M3 12.5H15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
                animate={{ opacity: mobileOpen ? 0 : 1 }}
                transition={{ duration: 0.12 }}
              />
            </svg>
          </button>
        </motion.nav>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-espresso/5 backdrop-blur-sm md:hidden"
              onClick={closeMobile}
            />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              className="fixed top-[76px] left-4 right-4 z-50 md:hidden"
            >
              <div
                className="rounded-2xl overflow-hidden"
                style={{
                  background: 'rgba(255,255,255,0.85)',
                  backdropFilter: 'blur(32px) saturate(160%)',
                  WebkitBackdropFilter: 'blur(32px) saturate(160%)',
                  border: '1px solid rgba(255,255,255,0.4)',
                  boxShadow: '0 8px 40px rgba(28,25,23,0.08), 0 1px 3px rgba(28,25,23,0.04)',
                }}
              >
                <div className="p-1.5">
                  {NAV_LINKS.map((link, i) => (
                    <motion.a
                      key={link.label}
                      href={link.href}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.035, duration: 0.25 }}
                      onClick={closeMobile}
                      className="flex items-center justify-between py-3 px-4 rounded-xl text-[14px] font-medium text-espresso-600 hover:text-espresso hover:bg-espresso-50/60 transition-all duration-200"
                    >
                      {link.label}
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-espresso-300">
                        <path d="M4.5 3L7.5 6L4.5 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </motion.a>
                  ))}
                </div>
                <div className="border-t border-espresso-100/50 mx-3" />
                <div className="p-2.5 flex gap-2">
                  <Link
                    href="/login"
                    onClick={closeMobile}
                    className="flex-1 text-center py-2.5 rounded-xl text-[13px] font-medium text-espresso-500 hover:bg-espresso-50 transition-all"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMobile}
                    className="flex-1 text-center py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all"
                    style={{
                      background: 'linear-gradient(135deg, #292524 0%, #1C1917 100%)',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                    }}
                  >
                    Get Early Access
                  </Link>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

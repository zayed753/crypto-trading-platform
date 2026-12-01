'use client'
import { useRef, useEffect, useState, useCallback } from 'react'
import { motion, useInView, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'

/* ---------------------------------------------------------------------------
   WORLD-CLASS ANIMATED SCENES
   Canvas + GSAP + Framer — every card is its own cinematic micro-experience
   --------------------------------------------------------------------------- */

/* -- helpers ---------------------------------------------------------------- */
function useCanvas(draw: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cvs = ref.current
    if (!cvs) return
    const ctx = cvs.getContext('2d')!
    let raf: number
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      const rect = cvs.parentElement!.getBoundingClientRect()
      cvs.width = rect.width * dpr
      cvs.height = rect.height * dpr
      cvs.style.width = `${rect.width}px`
      cvs.style.height = `${rect.height}px`
      ctx.scale(dpr, dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(cvs.parentElement!)
    const loop = (t: number) => {
      const w = cvs.width / dpr
      const h = cvs.height / dpr
      ctx.clearRect(0, 0, w, h)
      ctx.save()
      draw(ctx, t * 0.001, w, h)
      ctx.restore()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [draw])
  return ref
}

/* -------------------------------------------------------------------------
   1. SPEED — Network topology with racing data packets + live ms counter
   ------------------------------------------------------------------------- */
function SpeedScene() {
  const [ms, setMs] = useState(250)
  const msRef = useRef({ value: 250 })

  useEffect(() => {
    const anim = gsap.to(msRef.current, {
      value: 12,
      duration: 2.2,
      delay: 0.6,
      ease: 'expo.out',
      onUpdate: () => setMs(Math.round(msRef.current.value)),
    })
    return () => { anim.kill() }
  }, [])

  const draw = useCallback((ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    const cx = w / 2, cy = h * 0.42

    // -- Nodes in constellation
    const nodes = [
      { x: cx, y: cy },                          // center
      { x: cx - w * 0.3, y: cy - h * 0.18 },     // top-left
      { x: cx + w * 0.3, y: cy - h * 0.18 },     // top-right
      { x: cx - w * 0.35, y: cy + h * 0.14 },    // bottom-left
      { x: cx + w * 0.35, y: cy + h * 0.14 },    // bottom-right
      { x: cx - w * 0.12, y: cy - h * 0.28 },    // upper-left
      { x: cx + w * 0.12, y: cy - h * 0.28 },    // upper-right
    ]

    const edges: [number, number][] = [
      [0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 6], [5, 6], [1, 3], [2, 4],
    ]

    // -- Draw edges
    edges.forEach(([a, b]) => {
      ctx.beginPath()
      ctx.moveTo(nodes[a].x, nodes[a].y)
      ctx.lineTo(nodes[b].x, nodes[b].y)
      ctx.strokeStyle = 'rgba(232,115,74,0.08)'
      ctx.lineWidth = 1
      ctx.stroke()
    })

    // -- Racing packets along edges
    edges.forEach(([a, b], i) => {
      const speed = 0.7 + (i % 3) * 0.3
      const progress = ((t * speed + i * 0.4) % 2) / 2
      if (progress < 1) {
        const px = nodes[a].x + (nodes[b].x - nodes[a].x) * progress
        const py = nodes[a].y + (nodes[b].y - nodes[a].y) * progress
        // Trail
        const tp = Math.max(0, progress - 0.15)
        const tx = nodes[a].x + (nodes[b].x - nodes[a].x) * tp
        const ty = nodes[a].y + (nodes[b].y - nodes[a].y) * tp
        const grad = ctx.createLinearGradient(tx, ty, px, py)
        grad.addColorStop(0, 'rgba(232,115,74,0)')
        grad.addColorStop(1, 'rgba(232,115,74,0.5)')
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(px, py)
        ctx.strokeStyle = grad
        ctx.lineWidth = 2
        ctx.stroke()
        // Packet dot
        ctx.beginPath()
        ctx.arc(px, py, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = '#E8734A'
        ctx.fill()
        ctx.beginPath()
        ctx.arc(px, py, 5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(232,115,74,0.15)'
        ctx.fill()
      }
    })

    // -- Draw nodes
    nodes.forEach((n, i) => {
      const r = i === 0 ? 6 : 3.5
      const pulse = Math.sin(t * 3 + i) * 0.3 + 1
      // Glow
      if (i === 0) {
        ctx.beginPath()
        ctx.arc(n.x, n.y, 18 * pulse, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(232,115,74,0.06)'
        ctx.fill()
      }
      ctx.beginPath()
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2)
      ctx.fillStyle = i === 0 ? '#E8734A' : 'rgba(232,115,74,0.35)'
      ctx.fill()
    })
  }, [])

  const cvs = useCanvas(draw)

  return (
    <div className="relative w-full h-full">
      <canvas ref={cvs} className="absolute inset-0" />
      {/* Latency counter overlay */}
      <motion.div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-2"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.5 }}>
        <div className="flex items-baseline gap-0.5">
          <span className="text-4xl font-extrabold tracking-[-0.04em]"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: '#E8734A' }}>
            {ms}
          </span>
          <span className="text-sm font-semibold text-espresso-400 opacity-50">ms</span>
        </div>
        <motion.div className="w-1.5 h-1.5 rounded-full bg-green-400"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }} />
      </motion.div>
    </div>
  )
}

/* -------------------------------------------------------------------------
   2. SECURITY — Hexagonal grid matrix + glowing shield + scanning wave
   ------------------------------------------------------------------------- */
function SecurityScene() {
  const draw = useCallback((ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    const cx = w / 2, cy = h * 0.45

    // -- Hex grid background
    const hexR = 14
    const hexH = hexR * Math.sqrt(3)
    for (let row = -2; row < h / hexH + 2; row++) {
      for (let col = -2; col < w / (hexR * 1.5) + 2; col++) {
        const hx = col * hexR * 3 + (row % 2 ? hexR * 1.5 : 0)
        const hy = row * hexH * 0.5
        const dist = Math.hypot(hx - cx, hy - cy)
        const wave = Math.sin(t * 1.5 - dist * 0.02)
        const alpha = Math.max(0, 0.03 + wave * 0.025)
        ctx.beginPath()
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i - Math.PI / 6
          const px = hx + hexR * 0.8 * Math.cos(angle)
          const py = hy + hexR * 0.8 * Math.sin(angle)
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
        }
        ctx.closePath()
        ctx.strokeStyle = `rgba(13,148,136,${alpha})`
        ctx.lineWidth = 0.6
        ctx.stroke()
      }
    }

    // -- Scanning wave ring expanding from center
    const scanRadius = ((t * 40) % (w * 0.8))
    ctx.beginPath()
    ctx.arc(cx, cy, scanRadius, 0, Math.PI * 2)
    const scanAlpha = Math.max(0, 0.2 - scanRadius / (w * 1.2))
    ctx.strokeStyle = `rgba(45,212,191,${scanAlpha})`
    ctx.lineWidth = 2
    ctx.stroke()

    // -- Shield shape (filled with translucent gradient)
    const shieldScale = 0.38
    const shieldH = h * shieldScale
    const shieldW = shieldH * 0.72
    const sy = cy - shieldH * 0.38

    ctx.save()
    ctx.translate(cx, sy)
    ctx.beginPath()
    ctx.moveTo(0, -shieldH * 0.45)
    ctx.bezierCurveTo(-shieldW * 0.8, -shieldH * 0.3, -shieldW, -shieldH * 0.05, -shieldW * 0.75, shieldH * 0.25)
    ctx.quadraticCurveTo(-shieldW * 0.3, shieldH * 0.55, 0, shieldH * 0.58)
    ctx.quadraticCurveTo(shieldW * 0.3, shieldH * 0.55, shieldW * 0.75, shieldH * 0.25)
    ctx.bezierCurveTo(shieldW, -shieldH * 0.05, shieldW * 0.8, -shieldH * 0.3, 0, -shieldH * 0.45)
    ctx.closePath()

    const shieldGrad = ctx.createLinearGradient(0, -shieldH * 0.45, 0, shieldH * 0.58)
    shieldGrad.addColorStop(0, 'rgba(45,212,191,0.12)')
    shieldGrad.addColorStop(0.5, 'rgba(13,148,136,0.08)')
    shieldGrad.addColorStop(1, 'rgba(45,212,191,0.03)')
    ctx.fillStyle = shieldGrad
    ctx.fill()
    ctx.strokeStyle = 'rgba(13,148,136,0.5)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // -- Lock icon inside shield
    const lockW = 14, lockH = 12, lockY = shieldH * 0.05
    // Shackle
    ctx.beginPath()
    ctx.arc(0, lockY - lockH * 0.3, lockW * 0.38, Math.PI, 0, false)
    ctx.strokeStyle = 'rgba(13,148,136,0.7)'
    ctx.lineWidth = 2
    ctx.stroke()
    // Body
    ctx.beginPath()
    ctx.roundRect(-lockW * 0.5, lockY, lockW, lockH, 2)
    ctx.fillStyle = 'rgba(13,148,136,0.15)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(13,148,136,0.6)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    // Keyhole
    ctx.beginPath()
    ctx.arc(0, lockY + lockH * 0.4, 2, 0, Math.PI * 2)
    ctx.fillStyle = '#0D9488'
    ctx.fill()

    ctx.restore()

    // -- Floating security particles
    for (let i = 0; i < 5; i++) {
      const angle = t * 0.5 + (i * Math.PI * 2) / 5
      const orbit = shieldH * 0.7 + Math.sin(t + i) * 8
      const px = cx + Math.cos(angle) * orbit
      const py = cy + Math.sin(angle) * orbit * 0.5
      ctx.beginPath()
      ctx.arc(px, py, 2, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(45,212,191,${0.3 + Math.sin(t * 2 + i) * 0.2})`
      ctx.fill()
      // tiny tail
      const tx = cx + Math.cos(angle - 0.15) * orbit
      const ty = cy + Math.sin(angle - 0.15) * orbit * 0.5
      ctx.beginPath()
      ctx.moveTo(tx, ty)
      ctx.lineTo(px, py)
      ctx.strokeStyle = 'rgba(45,212,191,0.15)'
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }, [])

  const cvs = useCanvas(draw)
  return (
    <div className="relative w-full h-full">
      <canvas ref={cvs} className="absolute inset-0" />
    </div>
  )
}

/* -------------------------------------------------------------------------
   3. ZERO FEES — Striking: competitor fee bars shatter, yours stays at 0
   ------------------------------------------------------------------------- */
function ZeroFeeScene() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const timeout = setTimeout(() => setAnimated(true), 600)
    return () => clearTimeout(timeout)
  }, [])

  const competitors = [
    { name: 'Others', fee: 0.40, color: 'rgba(28,25,23,0.12)' },
    { name: 'Typical', fee: 0.25, color: 'rgba(28,25,23,0.10)' },
    { name: 'Best', fee: 0.10, color: 'rgba(28,25,23,0.08)' },
  ]

  return (
    <div ref={containerRef} className="relative w-full h-full flex flex-col items-center justify-center gap-5 overflow-hidden">
      {/* Background radial */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(circle at 50% 60%, rgba(255,159,127,0.06) 0%, transparent 60%)'
      }} />

      {/* Competitor fee bars */}
      <div className="relative z-10 w-full max-w-[240px] space-y-2.5">
        {competitors.map((c, i) => (
          <motion.div key={c.name} className="flex items-center gap-2.5"
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.12, duration: 0.5 }}>
            <span className="text-[10px] text-espresso-400 w-10 text-right shrink-0 opacity-50">{c.name}</span>
            <div className="flex-1 h-5 rounded-full overflow-hidden" style={{ background: 'rgba(28,25,23,0.03)' }}>
              <motion.div className="h-full rounded-full relative"
                style={{ background: c.color }}
                initial={{ width: 0 }}
                animate={animated ? { width: `${c.fee * 200}%` } : {}}
                transition={{ delay: 0.5 + i * 0.15, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
                <motion.span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-semibold text-espresso-600 opacity-50"
                  initial={{ opacity: 0 }} animate={animated ? { opacity: 0.5 } : {}}
                  transition={{ delay: 1 + i * 0.15 }}>
                  {c.fee.toFixed(2)}%
                </motion.span>
              </motion.div>
            </div>
          </motion.div>
        ))}

        {/* Ours — the hero */}
        <motion.div className="flex items-center gap-2.5 mt-1"
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}>
          <span className="text-[10px] font-bold text-peach-600 w-10 text-right shrink-0">Ours</span>
          <div className="flex-1 h-7 rounded-full overflow-hidden relative" style={{ background: 'rgba(255,159,127,0.06)', border: '1px solid rgba(255,159,127,0.2)' }}>
            {/* Zero-width bar — empty */}
            <div className="absolute left-2.5 top-1/2 -translate-y-1/2 flex items-baseline gap-0.5">
              <motion.span className="text-lg font-extrabold tracking-tighter text-peach-600"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={animated ? { opacity: 1, scale: 1 } : {}}
                transition={{ delay: 1.2, duration: 0.4, type: 'spring', stiffness: 300 }}>
                0.00%
              </motion.span>
            </div>
            {/* Shimmer */}
            <motion.div className="absolute inset-0 rounded-full"
              style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,159,127,0.15) 50%, transparent 100%)', backgroundSize: '200% 100%' }}
              animate={{ backgroundPosition: ['200% 0', '-200% 0'] }}
              transition={{ delay: 1.5, duration: 2, repeat: Infinity, repeatDelay: 3 }}
            />
          </div>
        </motion.div>
      </div>

      {/* Floating savings particles */}
      {[
        { x: '8%', y: '10%', delay: 1.6 },
        { x: '85%', y: '15%', delay: 2 },
        { x: '90%', y: '75%', delay: 2.3 },
        { x: '5%', y: '80%', delay: 1.8 },
      ].map((p, i) => (
        <motion.div key={i} className="absolute text-peach-400/30 text-[10px] font-bold"
          style={{ left: p.x, top: p.y }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 0.5, 0], scale: [0.5, 1, 0.5], y: [0, -8, -16] }}
          transition={{ delay: p.delay, duration: 2.5, repeat: Infinity, repeatDelay: 3 }}>
          $0
        </motion.div>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------
   4. ANALYTICS — Live canvas heatmap + order-book depth
   ------------------------------------------------------------------------- */
function AnalyticsScene() {
  const draw = useCallback((ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    // -- Heatmap grid
    const cols = 24
    const rows = 12
    const cellW = w / cols
    const cellH = (h * 0.55) / rows

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Simulate intensity: wave-based pattern that shifts over time
        const noise = Math.sin(c * 0.5 + t * 0.8) * Math.cos(r * 0.7 - t * 0.5)
        const peak = Math.exp(-Math.pow(c - 12 - Math.sin(t * 0.3) * 5, 2) / 40 - Math.pow(r - 6, 2) / 20)
        const intensity = Math.max(0, Math.min(1, noise * 0.3 + peak * 0.8 + 0.1))

        // Map intensity to teal color spectrum
        const red = Math.round(13 + intensity * 32)
        const green = Math.round(148 + intensity * 64)
        const blue = Math.round(136 + intensity * 55)
        ctx.fillStyle = `rgba(${red},${green},${blue},${0.05 + intensity * 0.4})`
        ctx.fillRect(c * cellW, r * cellH, cellW - 0.5, cellH - 0.5)
      }
    }

    // -- Depth chart (bottom half)
    const depthY = h * 0.58
    const depthH = h * 0.38
    const mid = w * 0.5

    // Bid side (left, green-teal)
    ctx.beginPath()
    ctx.moveTo(0, depthY + depthH)
    const bidPoints: [number, number][] = []
    for (let i = 0; i <= 20; i++) {
      const x = mid - (i / 20) * mid
      const depth = Math.pow(i / 20, 1.5) * depthH * (0.85 + Math.sin(t * 0.5 + i * 0.2) * 0.1)
      bidPoints.push([x, depthY + depthH - depth])
    }
    bidPoints.reverse().forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.lineTo(mid, depthY + depthH)
    ctx.closePath()
    const bidGrad = ctx.createLinearGradient(0, depthY, 0, depthY + depthH)
    bidGrad.addColorStop(0, 'rgba(45,212,191,0.25)')
    bidGrad.addColorStop(1, 'rgba(45,212,191,0.03)')
    ctx.fillStyle = bidGrad
    ctx.fill()

    // Bid outline
    ctx.beginPath()
    bidPoints.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y))
    ctx.strokeStyle = 'rgba(45,212,191,0.6)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // Ask side (right, peach-red)
    ctx.beginPath()
    ctx.moveTo(w, depthY + depthH)
    const askPoints: [number, number][] = []
    for (let i = 0; i <= 20; i++) {
      const x = mid + (i / 20) * mid
      const depth = Math.pow(i / 20, 1.4) * depthH * (0.8 + Math.sin(t * 0.5 + i * 0.3) * 0.08)
      askPoints.push([x, depthY + depthH - depth])
    }
    askPoints.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.lineTo(mid, depthY + depthH)
    ctx.closePath()
    const askGrad = ctx.createLinearGradient(0, depthY, 0, depthY + depthH)
    askGrad.addColorStop(0, 'rgba(232,115,74,0.2)')
    askGrad.addColorStop(1, 'rgba(232,115,74,0.02)')
    ctx.fillStyle = askGrad
    ctx.fill()

    // Ask outline
    ctx.beginPath()
    askPoints.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y))
    ctx.strokeStyle = 'rgba(232,115,74,0.5)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // -- Midpoint price line
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(mid, depthY - 4)
    ctx.lineTo(mid, depthY + depthH)
    ctx.strokeStyle = 'rgba(28,25,23,0.12)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.setLineDash([])

    // -- Floating data labels
    const fontSize = Math.max(8, Math.min(10, w * 0.03))
    ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`
    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(13,148,136,0.5)'
    ctx.fillText('BID', mid * 0.5, depthY + depthH - 6)
    ctx.fillStyle = 'rgba(232,115,74,0.5)'
    ctx.fillText('ASK', mid * 1.5, depthY + depthH - 6)
  }, [])

  const cvs = useCanvas(draw)
  return (
    <div className="relative w-full h-full">
      <canvas ref={cvs} className="absolute inset-0" />
      {/* Overlay label */}
      <motion.div className="absolute top-2 right-3 flex items-center gap-1.5"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
        <motion.div className="w-1.5 h-1.5 rounded-full bg-teal-400"
          animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
        <span className="text-[9px] font-medium text-espresso-400 opacity-40">LIVE</span>
      </motion.div>
    </div>
  )
}

/* -------------------------------------------------------------------------
   5. MOBILE — 3D perspective phone with live animated trading screen
   ------------------------------------------------------------------------- */
function MobileScene() {
  const phoneRef = useRef<HTMLDivElement>(null)
  const [priceIdx, setPriceIdx] = useState(0)
  const prices = ['67,842', '67,856', '67,831', '67,869', '67,890']
  const changes = ['+2.34%', '+2.36%', '+2.32%', '+2.38%', '+2.41%']

  useEffect(() => {
    if (!phoneRef.current) return
    gsap.fromTo(phoneRef.current,
      { opacity: 0, y: 30, rotateX: 15, rotateY: -12 },
      { opacity: 1, y: 0, rotateX: 8, rotateY: -5, duration: 1, delay: 0.3, ease: 'expo.out' }
    )
    // Hovering float
    gsap.to(phoneRef.current, {
      y: -4, duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.3
    })

    const interval = setInterval(() => {
      setPriceIdx(prev => (prev + 1) % prices.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative w-full h-full flex items-center justify-center" style={{ perspective: '600px' }}>
      {/* Ambient glow */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at 50% 70%, rgba(255,159,127,0.08) 0%, transparent 50%)'
      }} />

      <div ref={phoneRef} className="relative opacity-0" style={{ transformStyle: 'preserve-3d' }}>
        {/* Phone body */}
        <div className="w-[110px] h-[220px] rounded-[22px] relative overflow-hidden"
          style={{
            background: 'linear-gradient(145deg, #2a2a2a 0%, #1C1917 50%, #111 100%)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.05), inset 0 1px 0 rgba(255,255,255,0.06)'
          }}>
          {/* Dynamic island */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-14 h-[7px] bg-black rounded-full z-20" />
          {/* Screen */}
          <div className="absolute inset-[3px] rounded-[19px] overflow-hidden" style={{ background: '#0c1424' }}>
            {/* Status bar */}
            <div className="flex justify-between items-center px-2.5 pt-[14px] pb-1">
              <span className="text-[5px] text-white/30 font-medium">9:41</span>
              <div className="flex gap-0.5 items-center">
                <div className="w-3 h-1.5 rounded-[1px] border border-white/20 relative">
                  <div className="absolute inset-[1px] bg-green-400/60 rounded-[0.5px]" style={{ width: '70%' }} />
                </div>
              </div>
            </div>

            {/* Pair selector */}
            <div className="px-2.5 pt-0.5 flex items-center gap-1">
              <div className="w-3.5 h-3.5 rounded-full bg-orange-400/80 flex items-center justify-center">
                <span className="text-[4px] font-bold text-white">?</span>
              </div>
              <span className="text-[7px] font-semibold text-white/90">BTC/USD</span>
              <svg width="5" height="5" viewBox="0 0 5 5" className="text-white/30">
                <path d="M1 2L2.5 3.5L4 2" stroke="currentColor" strokeWidth="0.8" fill="none" />
              </svg>
            </div>

            {/* Price */}
            <div className="px-2.5 pt-1.5">
              <motion.div key={priceIdx}
                initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                <div className="text-[13px] font-bold text-white tracking-tight" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  ${prices[priceIdx]}
                </div>
                <span className="text-[6px] font-semibold text-green-400">{changes[priceIdx]}</span>
              </motion.div>
            </div>

            {/* Mini chart area */}
            <div className="px-1.5 pt-1.5 relative">
              <svg viewBox="0 0 100 45" className="w-full" fill="none">
                <defs>
                  <linearGradient id="mobileGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22C55E" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Grid */}
                {[10, 20, 30].map(y => (
                  <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                ))}
                {/* Chart line */}
                <motion.path d="M0 32 C10 30, 15 28, 20 26 S30 30, 35 24 S45 20, 50 18 S60 22, 65 16 S75 14, 80 12 S90 10, 100 6"
                  stroke="#22C55E" strokeWidth="1.2" strokeLinecap="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                  transition={{ delay: 0.8, duration: 2, ease: 'easeOut' }} />
                <path d="M0 32 C10 30, 15 28, 20 26 S30 30, 35 24 S45 20, 50 18 S60 22, 65 16 S75 14, 80 12 S90 10, 100 6 L100 45 L0 45 Z"
                  fill="url(#mobileGrad)" />
              </svg>
            </div>

            {/* Quick action buttons */}
            <div className="px-2 pt-2 flex gap-1.5">
              <div className="flex-1 py-1 rounded-md text-center text-[5.5px] font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #16A34A, #22C55E)' }}>BUY</div>
              <div className="flex-1 py-1 rounded-md text-center text-[5.5px] font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #DC2626, #EF4444)' }}>SELL</div>
            </div>

            {/* Bottom nav */}
            <div className="absolute bottom-1.5 left-0 right-0 flex justify-around px-3">
              {['?', '?', '?', '?'].map((dot, i) => (
                <div key={i} className="w-5 h-3 flex items-center justify-center">
                  <div className={`w-1 h-1 rounded-full ${i === 0 ? 'bg-peach-400' : 'bg-white/10'}`} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Notification toast */}
        <motion.div className="absolute -top-3 -right-6 w-[90px] rounded-lg p-1.5"
          style={{ background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 8px 20px rgba(0,0,0,0.3)' }}
          initial={{ opacity: 0, scale: 0.7, x: 10, y: 10 }}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          transition={{ delay: 2, duration: 0.4, type: 'spring', stiffness: 260, damping: 20 }}>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400/80 shrink-0" />
            <span className="text-[5px] text-white/70 font-medium">BTC +$25.40</span>
          </div>
        </motion.div>

        {/* Reflection / shadow */}
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[80%] h-4 rounded-full"
          style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.1) 0%, transparent 70%)' }} />
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------
   6. API — Terminal typing animation (KEPT AS-IS per user request)
   ------------------------------------------------------------------------- */
function ApiScene() {
  const [lines, setLines] = useState<string[]>([])
  const termRef = useRef<HTMLDivElement>(null)
  const codeLines = [
    '$ curl api.nexo/v1/ticker',
    '{"BTC": "$67,842.30",',
    ' "latency": "4.2ms",',
    ' "status": "OK"}',
  ]

  useEffect(() => {
    const timers: NodeJS.Timeout[] = []
    codeLines.forEach((line, i) => {
      timers.push(setTimeout(() => setLines(prev => [...prev, line]), 1200 + i * 500))
    })
    return () => timers.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    if (!termRef.current) return
    gsap.fromTo(termRef.current,
      { opacity: 0, y: 16, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.7, delay: 0.3, ease: 'expo.out' }
    )
  }, [])

  return (
    <div className="relative w-full h-full flex items-center justify-center p-3">
      <div className="absolute inset-0 opacity-20" style={{
        background: 'radial-gradient(circle at 50% 50%, rgba(45,212,191,0.25) 0%, transparent 55%)'
      }} />
      {/* Terminal window */}
      <div ref={termRef} className="relative w-full max-w-[320px] rounded-xl overflow-hidden opacity-0"
        style={{ background: '#1C1917', boxShadow: '0 12px 50px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.04)' }}>
        {/* Title bar */}
        <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/5">
          <div className="w-2 h-2 rounded-full bg-red-400/60" />
          <div className="w-2 h-2 rounded-full bg-yellow-400/60" />
          <div className="w-2 h-2 rounded-full bg-green-400/60" />
          <span className="ml-2 text-[9px] text-white/25">terminal — zsh</span>
        </div>
        {/* Code body */}
        <div className="px-3.5 py-3 min-h-[90px]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          {lines.map((line, i) => (
            <motion.div key={i} className="text-[9.5px] leading-[18px]"
              initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
              {i === 0 ? (
                <span className="text-teal-400">{line}</span>
              ) : (
                <span className="text-white/60">{line}</span>
              )}
            </motion.div>
          ))}
          {/* Blinking cursor */}
          <motion.span className="inline-block w-[7px] h-[14px] ml-0.5 rounded-[1px]"
            style={{ background: '#2DD4BF' }}
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
          />
        </div>
        {/* Bottom status bar */}
        <div className="flex items-center justify-between px-3.5 py-1.5 border-t border-white/5">
          <div className="flex items-center gap-1.5">
            <motion.div className="w-1.5 h-1.5 rounded-full bg-green-400"
              animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
            <span className="text-[7px] text-green-400/50">connected</span>
          </div>
          <motion.span className="text-[7px] text-white/20"
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 2, repeat: Infinity }}>
            ws://live
          </motion.span>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------------
   FEATURE DATA
   --------------------------------------------------------------------------- */

const features = [
  {
    id: 'speed',
    title: 'Sub-50ms Execution',
    desc: 'Co-located matching engine nearest to major exchanges. Your orders hit the book in microseconds.',
    accent: 'peach' as const,
    icon: '?',
    Scene: SpeedScene,
  },
  {
    id: 'security',
    title: 'Institutional Security',
    desc: 'Multi-sig cold storage, SOC 2 Type II, and real-time threat monitoring protect every satoshi.',
    accent: 'teal' as const,
    icon: '??',
    Scene: SecurityScene,
  },
  {
    id: 'zerofee',
    title: 'Zero Spot Fees',
    desc: 'No maker fees on spot markets — ever. Keep 100% of your alpha without hidden cost structures.',
    accent: 'peach' as const,
    icon: '?',
    Scene: ZeroFeeScene,
  },
  {
    id: 'analytics',
    title: 'Pro Analytics',
    desc: 'On-chain flow, whale tracking, order-book heatmaps, and 200+ technical indicators in one view.',
    accent: 'teal' as const,
    icon: '??',
    Scene: AnalyticsScene,
  },
  {
    id: 'mobile',
    title: 'Trade Anywhere',
    desc: 'Native iOS & Android apps with biometric auth, push alerts, and full charting on the go.',
    accent: 'peach' as const,
    icon: '??',
    Scene: MobileScene,
  },
  {
    id: 'api',
    title: 'Developer API',
    desc: 'REST + WebSocket with <5ms tick data, FIX protocol, and comprehensive SDK for algo traders.',
    accent: 'teal' as const,
    icon: '?',
    Scene: ApiScene,
  },
]

/* ---------------------------------------------------------------------------
   MAIN SECTION — Single Card Showcase with Tab Navigation
   --------------------------------------------------------------------------- */

export default function FeatureBento() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [active, setActive] = useState(0)
  const [direction, setDirection] = useState(1) // 1 = forward, -1 = back
  const current = features[active]

  const goTo = useCallback((idx: number) => {
    setDirection(idx > active ? 1 : -1)
    setActive(idx)
  }, [active])

  // Auto-cycle every 6s (pauses on hover)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      setDirection(1)
      setActive(prev => (prev + 1) % features.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [paused])

  const cardBorder = current.accent === 'peach'
    ? 'rgba(255,159,127,0.15)'
    : 'rgba(45,212,191,0.15)'
  const cardGlow = current.accent === 'peach'
    ? '0 0 0 1px rgba(255,159,127,0.12), 0 20px 80px rgba(255,159,127,0.06), 0 4px 16px rgba(0,0,0,0.03)'
    : '0 0 0 1px rgba(45,212,191,0.12), 0 20px 80px rgba(45,212,191,0.06), 0 4px 16px rgba(0,0,0,0.03)'

  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? 60 : -60, opacity: 0, scale: 0.97 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (d: number) => ({ x: d > 0 ? -60 : 60, opacity: 0, scale: 0.97 }),
  }

  return (
    <section ref={ref} id="features" className="relative z-10 py-24 md:py-32 px-5">
      <div className="max-w-[1100px] mx-auto">
        {/* -- Header ----------------------------------------------- */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="text-center mb-14 md:mb-18">
          <motion.span className="inline-block px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.08em] uppercase mb-5"
            style={{ background: 'rgba(28,25,23,0.04)', color: '#78716C', border: '1px solid rgba(28,25,23,0.06)' }}
            initial={{ opacity: 0, scale: 0.9 }} animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.1, duration: 0.5 }}>
            Why traders choose us
          </motion.span>
          <h2 className="text-[clamp(2rem,4.5vw,3.2rem)] font-bold tracking-[-0.04em] text-espresso leading-[1.1]"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Every edge,{' '}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-peach-500 via-peach-400 to-teal-400 bg-clip-text text-transparent">
                engineered
              </span>
              <motion.span className="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-gradient-to-r from-peach-400 to-teal-400"
                initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}}
                transition={{ delay: 0.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
              />
            </span>
          </h2>
          <p className="mt-4 text-[17px] text-espresso-400 max-w-[480px] mx-auto leading-relaxed">
            From execution speed to analytical depth — infrastructure built for those who move markets.
          </p>
        </motion.div>

        {/* -- Feature Showcase ------------------------------------- */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-stretch"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* -- Left: Tab Nav ------------------------------------ */}
          <div className="lg:w-[280px] shrink-0 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 scrollbar-hide">
            {features.map((f, i) => {
              const isActive = i === active
              const accentColor = f.accent === 'peach' ? '#E8734A' : '#0D9488'
              const accentBg = f.accent === 'peach' ? 'rgba(255,159,127,0.08)' : 'rgba(45,212,191,0.08)'
              const accentBorder = f.accent === 'peach' ? 'rgba(255,159,127,0.25)' : 'rgba(45,212,191,0.25)'

              return (
                <motion.button
                  key={f.id}
                  onClick={() => goTo(i)}
                  className="relative text-left shrink-0 rounded-2xl px-4 py-3.5 lg:px-5 lg:py-4 transition-all duration-300 group"
                  style={{
                    background: isActive ? accentBg : 'transparent',
                    border: `1px solid ${isActive ? accentBorder : 'transparent'}`,
                  }}
                  whileHover={{ x: isActive ? 0 : 4 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Active indicator bar (desktop) */}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="hidden lg:block absolute left-0 top-3 bottom-3 w-[3px] rounded-full"
                      style={{ background: accentColor }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}

                  <div className="flex items-center gap-3">
                    <span className="text-base shrink-0 opacity-60 group-hover:opacity-100 transition-opacity"
                      style={{ opacity: isActive ? 1 : undefined }}>
                      {f.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] lg:text-[14px] font-semibold tracking-tight whitespace-nowrap transition-colors duration-300"
                        style={{
                          color: isActive ? accentColor : '#78716C',
                          fontFamily: "'Space Grotesk', sans-serif"
                        }}>
                        {f.title}
                      </div>
                      {/* Description only on desktop, only for active */}
                      <AnimatePresence>
                        {isActive && (
                          <motion.p
                            className="hidden lg:block text-[12px] text-espresso-400 leading-relaxed mt-1"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            {f.desc}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Active dot indicator (mobile) */}
                  {isActive && (
                    <motion.div
                      layoutId="activeDot"
                      className="lg:hidden absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                      style={{ background: accentColor }}
                    />
                  )}
                </motion.button>
              )
            })}

            {/* Progress bar under tabs */}
            <div className="hidden lg:block mt-auto pt-4">
              <div className="h-[2px] rounded-full w-full" style={{ background: 'rgba(28,25,23,0.04)' }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: current.accent === 'peach'
                      ? 'linear-gradient(90deg, #FFB9A0, #E8734A)'
                      : 'linear-gradient(90deg, #5EEAD4, #0D9488)',
                  }}
                  key={`${active}-${paused}`}
                  initial={{ width: '0%' }}
                  animate={{ width: paused ? undefined : '100%' }}
                  transition={paused ? { duration: 0 } : { duration: 6, ease: 'linear' }}
                />
              </div>
            </div>
          </div>

          {/* -- Right: Scene Card -------------------------------- */}
          <div className="flex-1 min-h-[380px] md:min-h-[420px] relative">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
                className="absolute inset-0 rounded-3xl overflow-hidden"
                style={{
                  background: 'rgba(255,255,255,0.5)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  border: `1px solid ${cardBorder}`,
                  boxShadow: cardGlow,
                }}
              >
                <div className="h-full flex flex-col">
                  {/* Scene area */}
                  <div className="flex-1 relative min-h-0">
                    <current.Scene />
                  </div>
                  {/* Mobile-only text (hidden on lg since sidebar has it) */}
                  <div className="lg:hidden p-5 pt-0">
                    <h3 className="text-[18px] font-semibold text-espresso-800 tracking-tight mb-1"
                      style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {current.title}
                    </h3>
                    <p className="text-[13px] text-espresso-400 leading-relaxed">{current.desc}</p>
                  </div>
                  {/* Step indicator */}
                  <div className="flex items-center justify-between px-5 pb-4 pt-2">
                    <div className="flex gap-1.5">
                      {features.map((_, i) => (
                        <button key={i} onClick={() => goTo(i)}
                          className="relative h-1.5 rounded-full transition-all duration-300 hover:opacity-80"
                          style={{
                            width: i === active ? 24 : 8,
                            background: i === active
                              ? (current.accent === 'peach' ? '#E8734A' : '#0D9488')
                              : 'rgba(28,25,23,0.08)',
                          }}
                        />
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => goTo((active - 1 + features.length) % features.length)}
                        className="w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200 hover:bg-espresso-100/60"
                        style={{ border: '1px solid rgba(28,25,23,0.08)' }}
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-espresso-400">
                          <path d="M8.5 3.5L5 7L8.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <button
                        onClick={() => goTo((active + 1) % features.length)}
                        className="w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-200 hover:bg-espresso-100/60"
                        style={{ border: '1px solid rgba(28,25,23,0.08)' }}
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-espresso-400">
                          <path d="M5.5 3.5L9 7L5.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
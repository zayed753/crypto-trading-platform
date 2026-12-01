'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export default function CustomCursor() {
  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)
  const isPointer = useRef(false)
  const isOnChart = useRef(false)
  const [mounted, setMounted] = useState(false)
  const [isTouch, setIsTouch] = useState(false)

  const springX = useSpring(cursorX, { stiffness: 500, damping: 40, mass: 0.2 })
  const springY = useSpring(cursorY, { stiffness: 500, damping: 40, mass: 0.2 })

  const trailX = useSpring(cursorX, { stiffness: 120, damping: 28, mass: 0.5 })
  const trailY = useSpring(cursorY, { stiffness: 120, damping: 28, mass: 0.5 })

  const scale = useMotionValue(1)
  const springScale = useSpring(scale, { stiffness: 400, damping: 30 })

  useEffect(() => {
    setMounted(true)
    setIsTouch(window.matchMedia('(hover: none)').matches || window.innerWidth < 768)

    const move = (e: MouseEvent) => {
      cursorX.set(e.clientX)
      cursorY.set(e.clientY)
    }

    const onPointerOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const link = target.closest('a, button, [role="button"], input, label, [data-cursor="pointer"]')
      const chart = target.closest('[data-cursor="chart"]')

      isPointer.current = !!link
      isOnChart.current = !!chart
      scale.set(link ? 2.5 : chart ? 1.4 : 1)
    }

    window.addEventListener('mousemove', move)
    window.addEventListener('mouseover', onPointerOver)

    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', onPointerOver)
    }
  }, [cursorX, cursorY, scale])

  // Suppress until mounted (avoids SSR/hydration mismatch), hide on touch devices
  if (!mounted || isTouch) return null

  return (
    <>
      {/* Trail dot */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9998] mix-blend-difference"
        style={{ x: trailX, y: trailY, translateX: '-50%', translateY: '-50%' }}
      >
        <div className="w-4 h-4 rounded-full bg-espresso opacity-30" />
      </motion.div>
      {/* Main cursor */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{ x: springX, y: springY, translateX: '-50%', translateY: '-50%', scale: springScale }}
      >
        <motion.div
          className="relative flex items-center justify-center"
          animate={{
            borderColor: isOnChart.current ? 'rgba(255,159,127,0.9)' : isPointer.current ? 'rgba(255,159,127,0.7)' : 'rgba(28,25,23,0.4)',
          }}
          transition={{ duration: 0.15 }}
        >
          <div
            className="w-5 h-5 rounded-full border"
            style={{
              borderColor: 'rgba(28,25,23,0.3)',
              boxShadow: '0 0 8px rgba(255,159,127,0.25)',
            }}
          />
          {/* Crosshair lines for chart */}
          {isOnChart.current && (
            <>
              <div className="absolute w-px h-3 bg-peach top-1/2 left-1/2 -translate-x-1/2 -translate-y-full" />
              <div className="absolute w-px h-3 bg-peach top-1/2 left-1/2 -translate-x-1/2 translate-y-0" />
              <div className="absolute h-px w-3 bg-peach top-1/2 left-1/2 -translate-y-1/2 -translate-x-full" />
              <div className="absolute h-px w-3 bg-peach top-1/2 left-1/2 -translate-y-1/2 translate-x-0" />
            </>
          )}
          {/* Fill dot on pointer */}
          {isPointer.current && (
            <div className="absolute w-1.5 h-1.5 rounded-full bg-peach" />
          )}
        </motion.div>
      </motion.div>
    </>
  )
}

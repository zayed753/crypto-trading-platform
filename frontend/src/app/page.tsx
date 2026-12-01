import CustomCursor from '@/components/landing/CustomCursor'
import NavBar from '@/components/landing/NavBar'
import HeroSection from '@/components/landing/HeroSection'
import TickerBar from '@/components/landing/TickerBar'
import FeatureBento from '@/components/landing/FeatureBento'
import StatsTestimonials from '@/components/landing/StatsTestimonials'
import FinalCTA from '@/components/landing/FinalCTA'
import Footer from '@/components/landing/Footer'

/* ─── Warm Grain Background ──────────────────────────────────────── */
function WarmGrain() {
  return (
    <>
      <div className="warm-drift" aria-hidden />
      <div className="warm-grain" aria-hidden />
    </>
  )
}

/* ─── Page ───────────────────────────────────────────────────────────── */
export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: '#F9F7F4' }}>
      <CustomCursor />
      <WarmGrain />
      <NavBar />
      <main>
        <HeroSection />
        <TickerBar />
        <FeatureBento />
        <StatsTestimonials />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  )
}

'use client'
import { useTopCoins, formatPrice } from '@/lib/coingecko'

export default function TickerBar() {
  const { data: coins } = useTopCoins(12)
  const items = coins ?? []

  return (
    <section className="relative z-10 py-5 overflow-hidden">
      <div className="max-w-[1080px] mx-auto">
        <div className="relative py-3.5" style={{ borderTop: '1px solid rgba(28,25,23,0.04)', borderBottom: '1px solid rgba(28,25,23,0.04)' }}>
          <div className="absolute inset-y-0 left-0 w-20 z-10 pointer-events-none" style={{ background: 'linear-gradient(to right, #F9F7F4, transparent)' }} />
          <div className="absolute inset-y-0 right-0 w-20 z-10 pointer-events-none" style={{ background: 'linear-gradient(to left, #F9F7F4, transparent)' }} />
          <div className="flex animate-ticker gap-10 w-max">
            {[...items, ...items].map((coin, i) => {
              const isUp = coin.price_change_percentage_24h >= 0
              return (
                <div key={`${coin.id}-${i}`} className="flex items-center gap-2.5 shrink-0">
                  <img src={coin.image} alt={coin.name} width={20} height={20} className="rounded-full" loading="lazy" />
                  <span className="text-[13px] font-semibold text-espresso-700 tracking-tight uppercase">{coin.symbol}</span>
                  <span className="text-[13px] text-espresso-500 tabular-nums" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    {formatPrice(coin.current_price)}
                  </span>
                  <span className={`text-[12px] font-medium tabular-nums ${isUp ? 'text-bull' : 'text-bear'}`}>
                    {isUp ? '+' : ''}{coin.price_change_percentage_24h?.toFixed(2)}%
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
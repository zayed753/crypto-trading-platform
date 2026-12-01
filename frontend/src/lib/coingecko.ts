'use client'

import { useQuery } from '@tanstack/react-query'

const BASE = 'https://api.coingecko.com/api/v3'

export interface CoinMarket {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  market_cap: number
  total_volume: number
  price_change_percentage_24h: number
  price_change_percentage_7d_in_currency?: number
  sparkline_in_7d?: { price: number[] }
  market_cap_rank: number
}

export interface GlobalData {
  total_market_cap: { usd: number }
  total_volume: { usd: number }
  market_cap_percentage: { btc: number; eth: number }
  active_cryptocurrencies: number
  market_cap_change_percentage_24h_usd: number
}

export interface ChartData {
  prices: [number, number][]
  market_caps: [number, number][]
  total_volumes: [number, number][]
}

async function geckoFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { accept: 'application/json' },
    next: { revalidate: 60 },
  })
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`)
  return res.json()
}

export function useTopCoins(count = 20) {
  return useQuery<CoinMarket[]>({
    queryKey: ['coins-markets', count],
    queryFn: () =>
      geckoFetch(
        `/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${count}&page=1&sparkline=true&price_change_percentage=7d`
      ),
    staleTime: 60_000,
    refetchInterval: 60_000,
  })
}

export function useCoinChart(coinId: string, days = 7) {
  return useQuery<ChartData>({
    queryKey: ['coin-chart', coinId, days],
    queryFn: () =>
      geckoFetch(`/coins/${encodeURIComponent(coinId)}/market_chart?vs_currency=usd&days=${days}`),
    staleTime: 120_000,
    refetchInterval: 120_000,
    enabled: !!coinId,
  })
}

export function useGlobalData() {
  return useQuery<GlobalData>({
    queryKey: ['global'],
    queryFn: async () => {
      const res = await geckoFetch<{ data: GlobalData }>('/global')
      return res.data
    },
    staleTime: 120_000,
    refetchInterval: 120_000,
  })
}

export function useTrendingCoins() {
  return useQuery({
    queryKey: ['trending'],
    queryFn: () =>
      geckoFetch<{
        coins: { item: { id: string; name: string; symbol: string; thumb: string; data: { price_change_percentage_24h: { usd: number } } } }[]
      }>('/search/trending'),
    staleTime: 300_000,
  })
}

// Format helpers
export function formatPrice(n: number): string {
  if (n >= 1) return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 6 })
}

export function formatCompact(n: number): string {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  return `$${n.toLocaleString()}`
}

export function formatPercent(n: number | null | undefined): string {
  if (n == null) return '—'
  return `${n >= 0 ? '+' : ''}${n.toFixed(2)}%`
}

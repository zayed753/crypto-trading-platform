# CryptoTrade — Cinematic Landing Page v2 Plan

> **Philosophy:** Not a landing page. A *visual experience*. Every pixel intentional, every frame animated, every section an event. Inspired by bleap.finance's bold minimal sections, linear.app's product storytelling, and the raw energy of real trading — but completely unique.

---

## 1. Design Language

### 1.1 Color System Overhaul

Throw out the generic cyan-navy palette. New system:

| Token | Hex | Usage |
|---|---|---|
| `--void` | `#050508` | True background. Not navy. Pure void black. |
| `--surface` | `#0D0D14` | Card/section surfaces |
| `--surface-2` | `#14141F` | Elevated surfaces |
| `--border` | `rgba(255,255,255,0.06)` | Subtle borders |
| `--gold` | `#F0A500` | THE primary accent — burnished market gold |
| `--gold-glow` | `#F0A50040` | Glow halos around gold elements |
| `--bull` | `#22C55E` | Price up / gain states |
| `--bear` | `#FF3B5C` | Price down / loss states |
| `--white` | `#F8FAFF` | Headlines |
| `--muted` | `#8888A0` | Secondary text |
| `--violet` | `#6D28D9` | Background accent glow only |

**Rationale:** Gold is the color of wealth, trade, and value since ancient times. Every premium financial brand uses it. Our current cyan is overused in crypto. One powerful accent (gold) vs. many competing colors creates authority and memorability.

### 1.2 Typography System

```
Display/Hero:   "Clash Display"  (variable weight 400-700)
                Fallback → "Space Grotesk"
Body:           "Inter" (already installed)
Data/Numbers:   "JetBrains Mono" or "IBM Plex Mono"  ← for price tickers
```

**Hero treatment:** Giant display text (clamp 64px → 120px) with:
- Individual letter animation (staggered y-axis reveal from below)
- Clip-path mask reveal per word
- Gold gradient on key words only

### 1.3 Custom Icons — Zero Lucide

Every icon is a custom inline SVG with 3 properties:
1. **Stroke-only** (no fill) at 1.5px weight — feels premium
2. **Animated on hover** — lines draw themselves (stroke-dashoffset)
3. **Unique to trading** — chart icons, vault icons, signal icons

Icon set needed: `ChartCandle`, `VaultLock`, `SignalArrow`, `LayersStack`, `SpeedBolt`, `GlobalNetwork`, `LinkChain`, `ShieldCheck`, `CoinSpin`, `TrendArrow`

---

## 2. New Section Architecture (14 Cinematic Sections)

### Section 1 — Announcement Bar
- **Type:** Static strip, no change needed
- **Animation:** None, keep minimal

### Section 2 — Navigation
- **Design:** Pure transparent initially. On scroll >80px, glass blur `backdrop-filter: blur(20px) saturate(180%)` with `background: rgba(5,5,8,0.85)` fades in
- **Logo:** Wordmark only — "CRYPTOTRADE" in Clash Display caps, light weight, no icon
- **Links:** On hover → gold underline draws left-to-right via `scaleX(0→1)` transform
- **CTA Button:** Gold border only (outline), on hover fills with gold + text flips to black
- **Mobile menu:** Full-screen overlay that slides in from top with staggered link reveals

### Section 3 — HERO: "The Signal"
**This is the centerpiece. 100vh. Full attention.**

**Background:**
- Absolute-fill Canvas element running custom particle simulation
- 120 particles floating in void, each representing a price point
- Particles form loose constellation — some connected by faint gold lines
- Mouse parallax: particles drift subtly toward cursor

**Left side (60% width):**
- Badge: `[LIVE MARKETS]` — small capsule with a pulsing green dot
- Headline (staggered word reveal, 0.08s per word):
  ```
  TRADE
  WITHOUT
  LIMITS
  ```
  Each word on its own line, gigantic (clamp 72px, 10vw, 120px). Third word "LIMITS" gets a horizontal gold line through it — struck through — making it "TRADE WITHOUT [LIMITS]" → implies limitless
- Sub-headline appears after (delay 0.6s): "Execute trades. Copy the best. Build wealth."
- CTA row: Two buttons — `[Start Trading →]` (gold fill) + `[Watch Demo]` (text only, muted)
- Trust line: `→ Used by 2.4M traders in 180+ countries` with tiny avatar stack

**Right side (40% width):**
- **The Live Candle Chart** — fullscreen-height canvas rendering a realistic BTC/USDT candle chart
- Candles render one by one from left to right on page load (draw animation)
- After initial draw, live candles tick in real-time (simulated)
- Overlaid: a subtle "trading interface" minimal HUD — current price in large mono font, bid/ask spread, 24h high/low
- Canvas has edge fade to blend into void background

**Entry animation sequence (timeline):**
1. `0ms` — hero mounts, all invisible
2. `200ms` — canvas particles fade in
3. `400ms` — badge slides down
4. `500-900ms` — words stagger in from below (clip-path reveal)
5. `1000ms` — sub-headline fades up
6. `1100ms` — CTA buttons fade up
7. `1200ms` — candle chart begins drawing left-to-right

### Section 4 — Live Ticker Bar
- Infinite marquee moving right-to-left
- Each item: `[coin logo] BTC $94,210 +2.4%` — monospace font for numbers
- Bull prices in `--bull` green, bear in `--bear` red
- On hover over the bar: **pause marquee**, item lifts on y-axis with gold border glow
- Add a second slower marquee below going left-to-right (creates layered parallax depth feel)

### Section 5 — "Built Different" Features Bento
**Bleap-inspired: large cards, not icon+text grids**

Layout: 2-column bento grid, cards of varying heights
- **Card 1 (tall, left):** Zero fees — full visual of a fee comparison table with competitor strikethroughs. As you scroll into view, competitor lines strike through one by one
- **Card 2 (small, top-right):** Execution speed — a speedometer SVG that animates from 0 to 285ms
- **Card 3 (small, bottom-right):** Security — animated vault door that swings open revealing green checkmarks inside
- **Card 4 (wide, full-width bottom):** Copy Trading teaser — horizontal scroller of live trader cards (ROI, win rate, followers)

Cards enter via scroll: `y: 40px → 0, opacity: 0 → 1` with `filter: blur(4px) → blur(0)`

### Section 6 — "The Chart Room" ← KEY SECTION

**This is the showstopper. Nothing like this exists on trading landing pages.**

**Concept:** Full-viewport sticky section. As you scroll through a 300vh container, the pinned canvas animates through 3 phases:

**Phase 1 (scroll 0-33%): Dawn**
- A single candle appears center-screen, tiny
- More candles draw in from both sides — a market forming
- Background transitions from void black → deep midnight blue
- Text overlay fades in: *"Every trade has a story"*

**Phase 2 (scroll 33-66%): Momentum**
- Price action simulates a bull run — candles getting taller, greener
- Candles ripple with a subtle glow on each new high
- Moving average lines draw across — orange 50MA, white 200MA
- Volume bars pulse at the bottom in sync
- Text overlay: *"Read the market before it moves"*

**Phase 3 (scroll 66-100%): Execute**
- A buy order fires — animated crosshair targets a candle
- Entry arrow SVG draws itself into the chart
- Take-profit and stop-loss lines extend horizontally from entry
- P&L counter ticks up in the corner
- Text overlay: *"Precision without hesitation"*

**Implementation:** `useScroll` from Framer Motion + `scrollYProgress` driving all canvas state transitions. No GSAP needed.

### Section 7 — Stats Pulse
**Background:** Radial blur of the gold glow, very subtle

4 stats in a row. Each one:
- Large number in Clash Display, white
- CountUp animation on viewport entry
- Gold slash `/` divider between items
- Micro sparkline below each stat (tiny SVG path, draws on enter)

```
$2.4B    |    180+     |    0.03%    |    285ms
 Volume  |  Countries  |   Avg Fee   |  Execution
```

On viewport enter: numbers count up + gold line sweeps under each

### Section 8 — "Ways to Trade" Horizontal Feature Scroll

**Mobile experience:** Full-width cards stacked vertically
**Desktop:** Horizontal scroll container with snap — 4 feature screens

Each screen = full viewport width, almost full viewport height:
1. **Spot Trading** — minimal trading interface mockup (order book, chart, buy/sell)
2. **Copy Trading** — leaderboard + live feed of copied trades
3. **Investments** — portfolio donut chart, allocation breakdown
4. **Affiliates** — network graph of referrals, commission calculator

Navigation: small pill indicators at bottom that fill on hover/scroll. Arrow buttons with custom SVG (not Lucide arrows).

### Section 9 — Social Proof + Trust
**Design:** Two-panel layout

**Left (sticky as you scroll right panel):**
- Big quote: *"The only exchange that actually makes sense"*
- Star rating (5 gold stars, custom SVG — not Lucide star)
- Attribution: name, platform, verified badge

**Right (scrollable list):**
- 6-8 testimonials in card format, staggered on scroll enter
- Each card has: quote, name, coin they mainly trade, ROI badge

Custom SVG checkmark for "verified" — animated stroke reveal on entry

### Section 10 — The Security Vault
**Full-width section with custom animated illustration**

Center: A stylized vault door illustration (pure SVG, not an image):
- Concentric circles for vault wheel
- On viewport entry: vault wheel spins 360° before "locking"
- Vault door swings open to reveal security pillars inside

4 security pillars floating below the vault (stagger in):
1. Cold Storage — icon: custom snowflake+lock SVG
2. 2FA Required — icon: custom shield+key SVG
3. Audit Trail — icon: custom ledger SVG
4. FDIC Equivalent — icon: custom bank+check SVG

### Section 11 — Copy Trading: "Follow the Signals"
**Distinct from section 8 — this is the focused pitch**

Layout: Full-width with diagonal cut dividing two halves
- Left (dark): Stats and explanation
- Right (gold-tinted): 3 trader profile cards

Each trader card:
- Trader avatar (geometric shape, not a photo — privacy-respectful design)
- `+284% ROI` in large bull-green text
- Mini equity curve — animated line chart (canvas, 80px tall)
- Win rate badge
- `[Copy This Trader]` button with gold fill

Cards enter with stagger + subtle 3D tilt effect on hover (transform: perspective(800px) rotateX rotateY)

### Section 12 — Global Liquidity Map (UNIQUE)
**Nothing like this on other crypto sites**

A stylized world map (SVG paths for continents) in the background.
- Pulsing dots on major financial hubs: New York, London, Tokyo, Singapore, Dubai, São Paulo
- Gold connection lines animate between hubs (SVG stroke-dashoffset)
- Floating stats pop up near each city: trade volume, latency
- Text: *"Your trades execute where the liquidity is"*

This replaces the generic "app download" section.

### Section 13 — Learn + Resources Marquee

**Design:** Alternating row layout (not cards)
- Large horizontal dividers between topics
- Topic title in large muted text, gets bright on hover
- Hover reveals: estimated read time + article preview text slides out from right

Topics: Understanding Crypto, Technical Analysis, Risk Management, Copy Trading Basics, Tax Optimization, Portfolio Diversification

### Section 14 — Final CTA: "Begin Your Edge"
**Full viewport height. Centered. Minimal.**

Background: The particle canvas from Hero section — but now with more gold particles converging toward the CTA button

- Overline: `[SIGN UP FREE — 30 SECOND SETUP]`
- Headline (huge): "Begin Your Edge"
- Sub: "No deposit required. No hidden fees. Just the market."
- Input field: email only, full-width pill, gold glow on focus
- Submit: "Start Trading →" gold fill button

Button micro-animation on click: fills with white > ripple out > "Welcome →" text morph

---

## 3. Animation System

### 3.1 Global Entry Pattern (Framer Motion)

All sections use a common wrapper:
```tsx
// Every element enters with this pattern:
initial: { y: 30, opacity: 0, filter: "blur(4px)" }
animate: { y: 0, opacity: 1, filter: "blur(0px)" }
transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }  // Expo ease out
```

Use `useInView` + `whileInView` so animations only fire when visible.

### 3.2 Custom Candle Chart Animation (Canvas API)

**No recharts.** Native Canvas 2D context for maximum animation control.

```
type Candle = {
  open: number
  high: number
  low: number
  close: number
  timestamp: number
  volume: number
}
```

Draw sequence on mount:
1. Generate 60 candles with realistic OHLC data (seeded random walk)
2. `requestAnimationFrame` loop draws 1 candle per frame (60fps = 1 second for full chart)
3. Each candle: first draw wick (line), then body rectangle grows from open to close
4. Bull candles: `#22C55E` with `rgba(34,197,94,0.15)` glow
5. Bear candles: `#FF3B5C` with `rgba(255,59,92,0.15)` glow
6. After initial draw: last candle ticks "live" (updates randomly every 1200ms)

**The Chart Room (Section 6):**
Canvas state is driven by `scrollYProgress` (0→1):
- All canvas operations inside a `useEffect` watching `scrollY`
- Interpolate candle count, colors, overlays based on progress

### 3.3 Cursor Effect
Custom cursor component (desktop only):
```
Default:     12px white circle outline
On link:     Expands to 36px, fills with gold at 30% opacity
On chart:    Morphs to crosshair (+) shape
```
Uses `useMousePosition` hook + `motion.div` with spring physics

### 3.4 Particle System (Hero + CTA)
Native Canvas2D:
- 120 particles, each: `{ x, y, vx, vy, size, alpha, color }`
- 80% are white/gray at opacity 0.3-0.8
- 20% are gold (`#F0A500`) at higher intensity
- Physics: gentle brownian motion + mouse repulsion within 100px radius
- Connections: gold line between particles within 80px of each other, opacity fades with distance

### 3.5 Scroll-Triggered Counter (Stats)
```tsx
// Already have react-countup — enhance with:
// - Gold shimmer sweep over number as it counts
// - Mono font (JetBrains Mono) for number
// - Gold + sign prefix animates in after count completes
```

### 3.6 Text Stagger (Hero)
```tsx
// Split text into words array
// Each word: clip-path from below + y translateY
const wordVariants = {
  hidden: { y: "110%", clipPath: "inset(0 0 100% 0)" },
  show: { y: "0%", clipPath: "inset(0 0 0% 0)" }
}
// Parent uses staggerChildren: 0.08s
```

---

## 4. New Libraries Needed

| Library | Purpose | Install |
|---|---|---|
| `@fontsource/clash-display` | Display font OR use CSS @import | `npm i @fontsource/clash-display` |
| `@fontsource/jetbrains-mono` | Mono font for price data | `npm i @fontsource/jetbrains-mono` |
| `gsap` | ScrollTrigger for "Chart Room" pin | `npm i gsap` |

> **Note:** framer-motion handles 90% of animations. GSAP is only for the scroll-pinned "Chart Room" section (Section 6) as `useScroll` + viewport pinning in framer-motion is limited vs ScrollTrigger.

**No GSAP if you want to stay framer-only:** The Chart Room can be implemented as a pure CSS `position: sticky` container with framer-motion `useScroll` + `useTransform`. This avoids GSAP entirely.

Already installed and used:
- `framer-motion` ✅
- `react-countup` ✅
- `react-intersection-observer` ✅
- `react-fast-marquee` ✅
- `swiper` ✅ (only testimonials)

---

## 5. File Structure

```
frontend/src/app/
├── page.tsx               ← Main landing (replace entirely)
├── globals.css            ← Minor updates (Clash Display import, custom properties)
├── layout.tsx             ← Add JetBrains Mono + Clash Display fonts
└── components/
    └── landing/           ← NEW: split into focused components
        ├── HeroCanvas.tsx          (particle + candle canvas)
        ├── ChartRoom.tsx           (scroll-pinned chart section)
        ├── TickerBar.tsx           (enhanced dual ticker)
        ├── FeatureBento.tsx        (bleap-style cards)
        ├── StatsBar.tsx            (counters + sparklines)
        ├── TradeFeatures.tsx       (horizontal scroll)
        ├── CopyTradingSection.tsx  (3D tilt cards)
        ├── SecurityVault.tsx       (SVG vault animation)
        ├── GlobalMap.tsx           (SVG world map)
        ├── Testimonials.tsx        (revised)
        ├── FinalCTA.tsx            (particle canvas + email)
        ├── NavBar.tsx              (glass scroll nav)
        └── CustomCursor.tsx        (desktop cursor)
```

---

## 6. What Gets Deleted from v1

| v1 Element | Why Remove | Replacement |
|---|---|---|
| All `lucide-react` imports | Generic icons | Custom inline SVGs |
| Recharts `AreaChart` | Can't animate candles | Native Canvas2D |
| Cyan/navy color palette | Overused in crypto | Gold + void system |
| `HowItWorks` 4-step section | Too generic/informational | Horizontal scroll features |
| `AppDownload` section | Not relevant (no app, just "notify") | Global Liquidity Map |
| `LearnSection` cards | Too much, reduces focus | Hover-reveal list (section 13) |
| `PlatformPreview` mock | Too static | Horizontal snap scroll (section 8) |

---

## 7. Performance Strategy

- All canvas animations: `will-change: transform` + run off main thread where possible
- Particle system: cap at 120 particles, use `requestAnimationFrame` cancellation on unmount
- Images: none. Everything is SVG, Canvas, or CSS gradient
- Code splitting: each landing component is lazy-loaded below the fold
- Font: `display: swap` for all custom fonts
- Reduced motion: `prefers-reduced-motion` → disable all canvas animations, keep only fade-in

---

## 8. Mobile Strategy

- Particle canvas: disabled on mobile (performance) → replaced with static CSS radial gradient
- Chart Room (Section 6): on mobile becomes a standard vertically stacked sequence (not pinned scroll)
- Custom cursor: desktop only (pointer media query)
- Horizontal scroll features: becomes vertical cards stack on mobile
- Candle chart: simplified SVG version (not canvas) on mobile

---

## 9. TypeScript Patterns

Every component:
```tsx
'use client'  // required for canvas, motion, scroll hooks

// No `any` types
// useRef<HTMLCanvasElement>(null)
// useRef<number>(null) for RAF IDs

// Strict null checks on canvas context:
const ctx = canvasRef.current?.getContext('2d')
if (!ctx) return
```

---

## 10. Execution Sequence (Order to Build)

1. Update `tailwind.config.js` — new color tokens (void, gold, bull, bear)
2. Update `globals.css` — Clash Display + JetBrains Mono imports, CSS custom properties
3. Update `layout.tsx` — font loading
4. Build `CustomCursor.tsx` — standalone, testable
5. Build `HeroCanvas.tsx` — particles + candle draw (most complex, do first)
6. Build `NavBar.tsx` — glass scroll nav
7. Build `TickerBar.tsx` — dual marquee
8. Build remaining sections in order (3→14)
9. Assemble `page.tsx` — imports all components
10. `npx tsc --noEmit` — verify zero errors
11. Visual QA → fix any spacing/animation issues

---

## 11. The "Bleap Feel" Decoded

What bleap.finance does that we replicate:
1. **Bold isolated taglines** — "Beyond control" takes up 80% of viewport. We do: "TRADE WITHOUT LIMITS"
2. **Product screenshots as art** — Their feature cards ARE the visual. We do the same with our trading UI mockups
3. **White space is intentional** — Not every pixel filled. Breathing room makes content feel premium
4. **Scroll reveals content** — Nothing is shown until you reach it. Everything has a reveal
5. **One dominant CTA per section** — Not 3 buttons. One clear action
6. **Color discipline** — They use almost no color. We use one (gold) plus price colors only

---

## Result Vision

A user landing on this page should feel:
> *"This isn't a startup. This is the future of trading."*

Every section answers a different objection or emotion:
- Hero: **Aspiration** → "I want to trade like this"
- Bento: **Logic** → "The features are genuinely better"
- Chart Room: **Authority** → "These people understand trading"
- Stats: **Trust** → "The numbers don't lie"
- Copy Trading: **Accessibility** → "Even I can do this"
- Security: **Safety** → "My money is protected"
- CTA: **Action** → "Let me start right now"

---

*Status: PLAN COMPLETE — awaiting approval to begin implementation*

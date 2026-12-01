'use client'
import Link from 'next/link'

const columns = [
  { title: 'Product', links: [{ label: 'Spot Trading', href: '#' }, { label: 'Futures', href: '#' }, { label: 'Analytics', href: '#' }, { label: 'API Docs', href: '#' }, { label: 'Mobile App', href: '#' }] },
  { title: 'Company', links: [{ label: 'About', href: '#' }, { label: 'Careers', href: '#' }, { label: 'Blog', href: '#' }, { label: 'Press Kit', href: '#' }] },
  { title: 'Support', links: [{ label: 'Help Center', href: '#' }, { label: 'Status', href: '#' }, { label: 'Contact', href: '#' }, { label: 'Bug Bounty', href: '#' }] },
  { title: 'Legal', links: [{ label: 'Privacy', href: '/privacy' }, { label: 'Terms', href: '/terms' }, { label: 'Cookies', href: '#' }, { label: 'Licenses', href: '#' }] },
]

const socials = [
  { label: 'X', href: '#', d: 'M12.6 2H14.8L10.2 7.3L15.5 14H11.3L8 9.7L4.2 14H2L6.9 8.3L1.8 2H6.1L9.1 5.9L12.6 2ZM11.9 12.8H13L5.4 3.2H4.2L11.9 12.8Z' },
  { label: 'GitHub', href: '#', d: 'M8 1C4.1 1 1 4.1 1 8C1 11.1 3 13.7 5.8 14.6C6.2 14.7 6.3 14.4 6.3 14.2V13C4.3 13.4 3.9 12 3.9 12C3.5 11.2 3 11 3 11C2.2 10.5 3 10.5 3 10.5C3.8 10.6 4.2 11.3 4.2 11.3C4.9 12.5 6 12 6.3 11.8C6.4 11.3 6.6 11 6.8 10.8C5.2 10.6 3.5 10 3.5 7.4C3.5 6.6 3.8 6 4.2 5.5C4.1 5.3 3.8 4.5 4.3 3.5C4.3 3.5 5 3.3 6.3 4.2C6.9 4 7.5 4 8 4C8.5 4 9.1 4.1 9.7 4.2C11 3.3 11.7 3.5 11.7 3.5C12.2 4.5 11.9 5.3 11.8 5.5C12.2 6 12.5 6.6 12.5 7.4C12.5 10 10.8 10.6 9.2 10.8C9.5 11.1 9.7 11.5 9.7 12.2V14.2C9.7 14.4 9.8 14.7 10.2 14.6C13 13.7 15 11.1 15 8C15 4.1 11.9 1 8 1Z' },
  { label: 'Discord', href: '#', d: 'M13.2 3.4A12 12 0 0010.2 2.5C9.9 3 9.7 3.6 9.5 4.1A11.2 11.2 0 006.5 4.1C6.3 3.6 6 3 5.8 2.5A12 12 0 002.8 3.4C.9 6.6.4 9.7.7 12.8A12.1 12.1 0 004.4 14.7C4.8 14.2 5.1 13.6 5.4 13A7.9 7.9 0 014 12.4L4.3 12.2A8.6 8.6 0 0012 12.2L12.2 12.4A7.7 7.7 0 0110.8 13 11 11 0 0011.8 14.7 12 12 0 0015.5 12.8C15.8 9.3 14.9 6.3 13.2 3.4ZM5.7 11C5 11 4.5 10.4 4.5 9.7S5 8.4 5.7 8.4 6.9 9 6.9 9.7 6.4 11 5.7 11ZM10.5 11C9.8 11 9.3 10.4 9.3 9.7S9.8 8.4 10.5 8.4 11.7 9 11.7 9.7 11.2 11 10.5 11Z' },
  { label: 'Telegram', href: '#', d: 'M14.3 2.3L1.6 7.3C.8 7.6.8 8.3 1.5 8.5L4.6 9.5 12 4.5C12.3 4.3 12.6 4.4 12.4 4.6L6.2 10.3 6 13.4C6.3 13.4 6.5 13.2 6.7 13L8.2 11.6 11.3 13.9C11.8 14.2 12.2 14 12.3 13.4L14.8 3.2C15 2.5 14.5 2.1 14.3 2.3Z' },
]

export default function Footer() {
  return (
    <footer className="relative z-10 pt-16 pb-8 px-5" style={{ borderTop: '1px solid rgba(28,25,23,0.06)' }}>
      <div className="max-w-[1080px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-14">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex gap-[3px]">
                {[16, 22, 14].map((h, i) => (
                  <div key={i} className="w-[3px] rounded-full" style={{ height: h, background: i === 1 ? '#FF9F7F' : '#1C1917' }} />
                ))}
              </div>
              <span className="text-[20px] font-bold text-espresso tracking-[-0.02em]" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Ziton</span>
            </div>
            <p className="text-[14px] text-espresso-400 leading-relaxed mb-5 max-w-[280px]">
              Next-generation crypto trading with institutional-grade tools and zero spot fees.
            </p>
            <div className="flex gap-2">
              <input type="email" placeholder="Your email"
                className="flex-1 px-3.5 py-2.5 rounded-lg text-[13px] text-espresso-700 placeholder:text-espresso-300 outline-none transition-all focus:ring-2 focus:ring-peach-200"
                style={{ background: 'rgba(255,255,255,0.60)', border: '1px solid rgba(28,25,23,0.06)' }} />
              <button className="px-4 py-2.5 rounded-lg text-[13px] font-semibold text-white shrink-0"
                style={{ background: 'linear-gradient(135deg, #1C1917, #292524)' }}>Subscribe</button>
            </div>
          </div>
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {columns.map((col) => (
              <div key={col.title}>
                <h4 className="text-[12px] font-semibold text-espresso-500 uppercase tracking-[0.06em] mb-3">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-[14px] text-espresso-400 hover:text-espresso-700 transition-colors duration-200">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="h-px mb-6" style={{ background: 'rgba(28,25,23,0.05)' }} />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[12px] text-espresso-300">&copy; {new Date().getFullYear()} Ziton. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium text-espresso-500"
              style={{ background: 'rgba(28,25,23,0.03)', border: '1px solid rgba(28,25,23,0.05)' }}>
              <svg width="12" height="14" viewBox="0 0 12 14" fill="none"><path d="M9.6 7.4C9.6 5.6 10.9 4.8 11 4.7C10.2 3.5 9 3.3 8.5 3.3C7.4 3.2 6.4 4 5.8 4C5.2 4 4.3 3.3 3.4 3.3C2.2 3.4 1.1 4.1.5 5.2C-.7 7.5.2 10.8 1.4 12.7C2 13.6 2.6 14.7 3.5 14.7C4.3 14.6 4.6 14.2 5.7 14.2C6.7 14.2 7 14.7 7.9 14.6C8.8 14.6 9.4 13.7 9.9 12.7C10.5 11.7 10.7 10.7 10.7 10.7C10.7 10.7 9.6 10.2 9.6 7.4Z" fill="currentColor" /></svg>
              App Store
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium text-espresso-500"
              style={{ background: 'rgba(28,25,23,0.03)', border: '1px solid rgba(28,25,23,0.05)' }}>
              <svg width="12" height="13" viewBox="0 0 12 13" fill="none"><path d="M.7 1L6.4 6.5.7 12C.3 11.6 0 11 0 10.2V2.8C0 2 .3 1.4.7 1ZM7.3 7.4L8.9 5.8 2 1.6C1.6 1.4 1.2 1.3.9 1.4L7.3 7.4ZM7.3 5.6L.9 11.6C1.2 11.7 1.6 11.6 2 11.4L8.9 7.2 7.3 5.6ZM11.1 5.8L9.6 5 7.8 6.5 9.6 8 11.1 7.2C11.7 6.8 11.7 6.2 11.1 5.8Z" fill="currentColor" /></svg>
              Google Play
            </span>
          </div>
          <div className="flex items-center gap-2">
            {socials.map((s) => (
              <a key={s.label} href={s.href} aria-label={s.label}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-espresso-400 hover:text-espresso-700 transition-colors duration-200"
                style={{ background: 'rgba(28,25,23,0.03)' }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d={s.d} fill="currentColor" /></svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

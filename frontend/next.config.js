/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  // Speed up dev server — skip type-checking during compilation (tsc runs separately)
  typescript: {
    ignoreBuildErrors: false,
  },
  experimental: {
    // Optimize barrel-file imports so Next.js only bundles what's actually used
    optimizePackageImports: [
      'framer-motion',
      'lucide-react',
      'recharts',
      '@tanstack/react-query',
    ],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'assets.coingecko.com',
      },
      {
        protocol: 'https',
        hostname: 'coin-images.coingecko.com',
      },
    ],
  },
}

module.exports = nextConfig

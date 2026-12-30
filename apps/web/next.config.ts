import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Keep agent instructions in the repository root.
  agentRules: false,
  experimental: { agentUpgrade: false },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // The standard build needs very recent browsers. Older ones lose the fonts inside a PDF.
    resolveAlias: { 'pdfjs-dist': 'pdfjs-dist/legacy/build/pdf.mjs' },
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig

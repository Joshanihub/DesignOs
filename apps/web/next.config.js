const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Transpile 3D dependencies
  transpilePackages: ['@react-three/fiber', '@react-three/drei', 'three'],
  
  // Only expose NEXT_PUBLIC_ variables to the client bundle.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL
  },
  
  // Next.js 16: serverComponentsExternalPackages moved to top-level
  serverExternalPackages: ['@prisma/client', '@supabase/supabase-js'],
  
  // Turbopack config (Next.js 16 default bundler)
  turbopack: {},
  
  // Keep webpack config for fallback compatibility
  webpack: (config) => {
    // Skip database initialization during build
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      config.externals = {
        ...config.externals,
        '@prisma/client': 'commonjs @prisma/client',
        '@designos/db': 'commonjs @designos/db',
        '@designos/types': 'commonjs @designos/types',
        '@designos/ui': 'commonjs @designos/ui'
      }
    }
    
    return config
  },
}

module.exports = nextConfig

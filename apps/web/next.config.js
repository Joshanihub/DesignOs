const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.resolve('../..'),
  
    
  // Explicitly load environment variables
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    JWT_SECRET: process.env.JWT_SECRET,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI,
    GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
    GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET,
    GITHUB_REDIRECT_URI: process.env.GITHUB_REDIRECT_URI,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL
  },
  
  // Next.js 15: serverExternalPackages moved from experimental
  serverExternalPackages: ['@prisma/client', '@supabase/supabase-js'],
  
  // Disable SWC minification to avoid patching issues
  experimental: {
    swcMinifyVersion: 'legacy',
    forceSwcTransforms: false,
  },
  
  webpack: (config, { isServer }) => {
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

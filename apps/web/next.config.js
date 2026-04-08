const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['@prisma/client'],
  outputFileTracingRoot: path.resolve('../..'),
  
  webpack: (config, { isServer }) => {
    // Skip database initialization during build
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      config.externals = {
        ...config.externals,
        '@prisma/client': 'commonjs @prisma/client',
        '@designos/db': 'commonjs @designos/db',
      }
    }
    
    return config
  },
}

module.exports = nextConfig

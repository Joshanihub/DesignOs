const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Transpile 3D dependencies and icon libraries
  transpilePackages: ['@react-three/fiber', '@react-three/drei', 'three', 'lucide-react'],
  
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
  
  async headers() {
    return [
      {
        source: '/animation-studio/:path*',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'require-corp',
          },
        ],
      },
    ]
  },

  // Keep webpack config for fallback compatibility
  webpack: (config) => {
    // Fix lucide-react module resolution
    config.resolve.alias = {
      ...config.resolve.alias,
      'lucide-react': path.resolve(__dirname, 'node_modules/lucide-react')
    }
    
    // Ensure proper module federation for lucide-react
    config.module.rules.push({
      test: /\.js$/,
      include: /node_modules\/lucide-react/,
      use: {
        loader: 'babel-loader',
        options: {
          presets: ['@babel/preset-env'],
          plugins: ['@babel/plugin-transform-runtime']
        }
      }
    })
    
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

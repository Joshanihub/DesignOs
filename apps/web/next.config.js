const path = require('path')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    '@react-three/fiber', 
    '@react-three/drei', 
    'three', 
    'lucide-react', 
    '@tensorflow-models/body-segmentation',
    '@mediapipe/selfie_segmentation'
  ],
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  serverExternalPackages: ['@prisma/client', '@supabase/supabase-js'],
  turbopack: {
    resolveAlias: {
      '@mediapipe/selfie_segmentation': './src/lib/mediapipe-shim.ts',
    },
  },

  async headers() {
    return [
      {
        source: '/animation-studio/:path*',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
        ],
      },
    ]
  },

  webpack: (config, { isServer }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      'lucide-react': path.resolve(__dirname, 'node_modules/lucide-react'),
    }

    config.resolve.fallback = {
      ...config.resolve.fallback,
      canvas: false,
    }

    if (isServer) {
      config.externals = [...(config.externals || []), 'canvas']
    }

    config.module.rules.push({
      test: /\.js$/,
      include: /node_modules\/lucide-react/,
      use: {
        loader: 'babel-loader',
        options: {
          presets: ['@babel/preset-env'],
          plugins: ['@babel/plugin-transform-runtime'],
        },
      },
    })

    if (process.env.NEXT_PHASE === 'phase-production-build') {
      config.externals = {
        ...config.externals,
        '@prisma/client': 'commonjs @prisma/client',
        '@designos/db': 'commonjs @designos/db',
        '@designos/types': 'commonjs @designos/types',
        '@designos/ui': 'commonjs @designos/ui',
      }
    }

    return config
  },
}

module.exports = nextConfig

import path from 'path'
import webpack from 'webpack'

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.resolve('.'),
  serverExternalPackages: ['@prisma/client'],
  // Set the correct directory for the monorepo structure
  // The app directory is at apps/web/src/app
  // But Next.js needs to know where to find it
  dir: './src',
  
  // ESLint configuration
  eslint: {
    ignoreDuringBuilds: false,
    dirs: ['src'], // Only run ESLint on the src directory
  },
  
  // Explicit Turbopack configuration
  turbopack: {
    rules: {
      '*.svg': ['@svgr/webpack'],
    },
  },
  
  // Experimental features
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },

  // Use webpack explicitly to avoid Turbopack warning
  webpack: (config, { isServer }) => {
    // Fix for CommonJS/ES module compatibility
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        process: false,
      }
      
      // Define process.env for client-side
      config.plugins = [
        ...config.plugins,
        new webpack.DefinePlugin({
          'process.env': JSON.stringify(process.env),
        }),
      ]
    }
    
    // Simplified optimization to avoid vendor chunk issues
    if (config.optimization && config.optimization.splitChunks) {
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          default: {
            minChunks: 2,
            priority: -20,
            reuseExistingChunk: true,
          },
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            priority: -10,
            chunks: 'all',
          },
        },
      }
    }
    
    return config
  },
  
  reactStrictMode: true,
}

export default nextConfig

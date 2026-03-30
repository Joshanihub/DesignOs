/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: '.',
  serverExternalPackages: ['@prisma/client'],
  
  // Experimental features
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },

  // Disable Turbopack for stability
  // turbopack: {},
  
  webpack: (config, { isServer, runtime }) => {
    // Fix for edge runtime CommonJS issue
    if (runtime === 'edge' || runtime === 'edge-server') {
      config.output = {
        ...config.output,
        library: {
          type: 'module',
        },
      }
    }
    
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      }
    }
    
    // Optimize bundle size
    config.optimization = {
      ...config.optimization,
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            chunks: 'all',
          },
        },
      },
    }
    
    return config
  },
  
  reactStrictMode: true,
}

module.exports = nextConfig

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js 16.x compatible configuration
  serverExternalPackages: ['@prisma/client'],
  
  // Experimental features for Next.js 16
  experimental: {
    optimizePackageImports: ['lucide-react', '@clerk/nextjs'],
  },
  
  // Turbopack configuration for Next.js 16
  turbopack: {
    // Add any Turbopack-specific configuration here
    // For now, using default configuration which works for most cases
  },
  
  webpack: (config, { isServer }) => {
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
  
  // Performance optimizations (swcMinify is now default in Next.js 16)
  reactStrictMode: true,
}

module.exports = nextConfig

import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://designos.app'
  
  return {
    name: 'DesignOS - AI-Powered Design Platform',
    short_name: 'DesignOS',
    description: 'Create stunning designs with AI. Generate, edit, and export professional websites and applications in minutes.',
    start_url: '/',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#FFD700',
    orientation: 'portrait-primary',
    scope: '/',
    lang: 'en',
    categories: ['productivity', 'design', 'development'],
    icons: [
      {
        src: '/icons/icon-72x72.png',
        sizes: '72x72',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-96x96.png',
        sizes: '96x96',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-128x128.png',
        sizes: '128x128',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-144x144.png',
        sizes: '144x144',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-152x152.png',
        sizes: '152x152',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-384x384.png',
        sizes: '384x384',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
    screenshots: [
      {
        src: '/screenshots/desktop-dashboard.png',
        sizes: '1280x720',
        type: 'image/png',
      },
      {
        src: '/screenshots/mobile-generator.png',
        sizes: '375x667',
        type: 'image/png',
      },
    ],
    shortcuts: [
      {
        name: 'Generate Design',
        short_name: 'Generate',
        description: 'Create a new AI-powered design',
        url: '/ai-generator',
        icons: [
          {
            src: '/icons/shortcut-generate.png',
            sizes: '96x96',
            type: 'image/png',
          },
        ],
      },
      {
        name: 'My Projects',
        short_name: 'Projects',
        description: 'View and manage your design projects',
        url: '/projects',
        icons: [
          {
            src: '/icons/shortcut-projects.png',
            sizes: '96x96',
            type: 'image/png',
          },
        ],
      },
      {
        name: 'Dashboard',
        short_name: 'Dashboard',
        description: 'Access your design dashboard',
        url: '/dashboard',
        icons: [
          {
            src: '/icons/shortcut-dashboard.png',
            sizes: '96x96',
            type: 'image/png',
          },
        ],
      },
    ],
  }
}

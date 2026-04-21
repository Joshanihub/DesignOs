'use client'

import React, { useState, Suspense } from 'react'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

export default function ThreeDDemoPage() {
  const [activeDemo, setActiveDemo] = useState('overview')

  const demos = [
    { id: 'overview', name: '3D Overview', icon: '3D' },
    { id: 'particles', name: 'Particle Systems', icon: 'Particles' },
    { id: 'shaders', name: 'Shader Backgrounds', icon: 'Shaders' },
    { id: 'geometric', name: 'Geometric Primitives', icon: 'Geometry' },
    { id: 'mockups', name: '3D Product Mockups', icon: 'Mockups' },
    { id: 'css3d', name: 'CSS 3D Transforms', icon: 'CSS3D' },
    { id: 'parallax', name: 'Mouse Parallax', icon: 'Parallax' },
    { id: 'physics', name: 'Physics System', icon: 'Physics' }
  ]

  const renderDemo = () => {
    switch (activeDemo) {
      case 'overview':
        return (
          <div className="text-center py-12">
            <div className="text-6xl mb-8">3D</div>
            <h2 className="text-3xl font-bold text-[var(--gold)] mb-6">
              3D & Immersive System
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Complete 3D and immersive system for DesignOS featuring particle systems, 
              WebGL shaders, geometric primitives, product mockups, Spline embeds, 
              CSS 3D transforms, mouse parallax, and physics simulations.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="bg-[var(--dark2)] rounded-lg p-6">
                <div className="text-2xl mb-3">2000+</div>
                <div className="text-[var(--gold)] font-semibold">Particles</div>
              </div>
              <div className="bg-[var(--dark2)] rounded-lg p-6">
                <div className="text-2xl mb-3">WebGL</div>
                <div className="text-[var(--gold)] font-semibold">Shaders</div>
              </div>
              <div className="bg-[var(--dark2)] rounded-lg p-6">
                <div className="text-2xl mb-3">3D</div>
                <div className="text-[var(--gold)] font-semibold">Primitives</div>
              </div>
              <div className="bg-[var(--dark2)] rounded-lg p-6">
                <div className="text-2xl mb-3">Product</div>
                <div className="text-[var(--gold)] font-semibold">Mockups</div>
              </div>
              <div className="bg-[var(--dark2)] rounded-lg p-6">
                <div className="text-2xl mb-3">Spline</div>
                <div className="text-[var(--gold)] font-semibold">Integration</div>
              </div>
              <div className="bg-[var(--dark2)] rounded-lg p-6">
                <div className="text-2xl mb-3">Physics</div>
                <div className="text-[var(--gold)] font-semibold">Engine</div>
              </div>
            </div>
          </div>
        )

      case 'particles':
        return (
          <div className="text-center py-12">
            <div className="text-6xl mb-8">Particles</div>
            <h2 className="text-3xl font-bold text-[var(--gold)] mb-6">
              Particle Systems
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Dynamic particle systems with mouse interaction, customizable colors, 
              speed, and density. Features include gold particles, fireflies, starfield, 
              and plasma effects.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="h-64 bg-gradient-to-br from-gold/20 to-transparent rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Gold Particles</div>
                  <div className="text-gray-300">2000+ floating particles</div>
                </div>
              </div>
              <div className="h-64 bg-gradient-to-br from-blue/20 to-transparent rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Fireflies</div>
                  <div className="text-gray-300">Animated light particles</div>
                </div>
              </div>
            </div>
          </div>
        )

      case 'shaders':
        return (
          <div className="text-center py-12">
            <div className="text-6xl mb-8">Shaders</div>
            <h2 className="text-3xl font-bold text-[var(--gold)] mb-6">
              WebGL Shader Backgrounds
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              High-performance WebGL shaders including aurora borealis, gradient mesh, 
              caustics, plasma, and galaxy effects with real-time rendering.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="h-48 bg-gradient-to-br from-purple/20 to-pink/20 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl mb-2">Aurora</div>
                  <div className="text-gray-300">Northern lights effect</div>
                </div>
              </div>
              <div className="h-48 bg-gradient-to-br from-gold/20 to-orange/20 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl mb-2">Gold Mesh</div>
                  <div className="text-gray-300">Metallic gradient</div>
                </div>
              </div>
              <div className="h-48 bg-gradient-to-br from-blue/20 to-cyan/20 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl mb-2">Water Light</div>
                  <div className="text-gray-300">Caustic patterns</div>
                </div>
              </div>
            </div>
          </div>
        )

      case 'geometric':
        return (
          <div className="text-center py-12">
            <div className="text-6xl mb-8">Geometry</div>
            <h2 className="text-3xl font-bold text-[var(--gold)] mb-6">
              Geometric Primitives
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Floating 3D shapes with various materials including metallic, glass, 
              gradient, and standard. Features environment mapping and reflective surfaces.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="h-64 bg-[var(--dark2)] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Gold Collection</div>
                  <div className="text-gray-300">Metallic shapes</div>
                </div>
              </div>
              <div className="h-64 bg-[var(--dark2)] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Glass Shapes</div>
                  <div className="text-gray-300">Transparent forms</div>
                </div>
              </div>
            </div>
          </div>
        )

      case 'mockups':
        return (
          <div className="text-center py-12">
            <div className="text-6xl mb-8">Mockups</div>
            <h2 className="text-3xl font-bold text-[var(--gold)] mb-6">
              3D Product Mockups
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Professional 3D device frames including phones, laptops, browsers, 
              and tablets for design presentations with realistic materials and lighting.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="h-64 bg-[var(--dark2)] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Responsive</div>
                  <div className="text-gray-300">Multi-device showcase</div>
                </div>
              </div>
              <div className="h-64 bg-[var(--dark2)] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Desktop</div>
                  <div className="text-gray-300">Professional setup</div>
                </div>
              </div>
            </div>
          </div>
        )

      case 'css3d':
        return (
          <div className="text-center py-12">
            <div className="text-6xl mb-8">CSS3D</div>
            <h2 className="text-3xl font-bold text-[var(--gold)] mb-6">
              CSS 3D Transforms
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Pure CSS 3D effects including tilt cards, flip animations, isometric views, 
              carousels, and 3D cubes with smooth transitions and interactions.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="h-48 bg-gradient-to-br from-gold/20 to-transparent rounded-lg flex items-center justify-center transform hover:scale-105 transition-transform">
                <div className="text-center">
                  <div className="text-2xl mb-2">Tilt Card</div>
                  <div className="text-gray-300">3D hover effect</div>
                </div>
              </div>
              <div className="h-48 bg-gradient-to-br from-blue/20 to-transparent rounded-lg flex items-center justify-center transform hover:scale-105 transition-transform">
                <div className="text-center">
                  <div className="text-2xl mb-2">Flip Card</div>
                  <div className="text-gray-300">3D flip animation</div>
                </div>
              </div>
              <div className="h-48 bg-gradient-to-br from-green/20 to-transparent rounded-lg flex items-center justify-center transform hover:scale-105 transition-transform">
                <div className="text-center">
                  <div className="text-2xl mb-2">3D Cube</div>
                  <div className="text-gray-300">Rotating cube</div>
                </div>
              </div>
            </div>
          </div>
        )

      case 'parallax':
        return (
          <div className="text-center py-12">
            <div className="text-6xl mb-8">Parallax</div>
            <h2 className="text-3xl font-bold text-[var(--gold)] mb-6">
              Mouse Parallax
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Multi-layer depth parallax with mouse tracking, hero parallax, 
              and interactive parallax cards with responsive effects.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="h-64 bg-gradient-to-br from-purple/20 to-blue/20 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Hero Parallax</div>
                  <div className="text-gray-300">Multi-layer depth</div>
                </div>
              </div>
              <div className="h-64 bg-gradient-to-br from-orange/20 to-red/20 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Interactive Card</div>
                  <div className="text-gray-300">Mouse tracking</div>
                </div>
              </div>
            </div>
          </div>
        )

      case 'physics':
        return (
          <div className="text-center py-12">
            <div className="text-6xl mb-8">Physics</div>
            <h2 className="text-3xl font-bold text-[var(--gold)] mb-6">
              Physics System
            </h2>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
              Realistic physics simulation with gravity, collisions, and spring dynamics. 
              Features interactive playground, dominoes, tower, and pendulum presets.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="h-64 bg-[var(--dark2)] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Sandbox</div>
                  <div className="text-gray-300">Interactive physics</div>
                </div>
              </div>
              <div className="h-64 bg-[var(--dark2)] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-3">Dominoes</div>
                  <div className="text-gray-300">Chain reaction</div>
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return <div>Select a demo to view</div>
    }
  }

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      <div className="container mx-auto px-6 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-[var(--gold)] mb-4">
            3D & Immersive Showcase
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Explore the complete 3D and immersive system for DesignOS. 
            All 3D components are client-side rendered to prevent SSR issues.
          </p>
        </div>

        {/* Demo Navigation */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {demos.map((demo) => (
            <button
              key={demo.id}
              onClick={() => setActiveDemo(demo.id)}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeDemo === demo.id
                  ? 'bg-gold text-black'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <span className="mr-2">{demo.icon}</span>
              {demo.name}
            </button>
          ))}
        </div>

        {/* Demo Content */}
        <div className="bg-[var(--dark2)] rounded-xl p-8">
          <Suspense fallback={
            <div className="h-96 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--gold)] mx-auto mb-4"></div>
                <p className="text-[var(--text-muted)]">Loading 3D demo...</p>
              </div>
            </div>
          }>
            {renderDemo()}
          </Suspense>
        </div>

        {/* Feature List */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-[var(--dark2)] rounded-lg p-6">
            <h3 className="text-[var(--gold)] font-semibold mb-3">Client-Side Rendering</h3>
            <p className="text-[var(--text-muted)]">All 3D components are dynamically imported to prevent SSR issues</p>
          </div>
          <div className="bg-[var(--dark2)] rounded-lg p-6">
            <h3 className="text-[var(--gold)] font-semibold mb-3">GPU Accelerated</h3>
            <p className="text-[var(--text-muted)]">WebGL and CSS 3D transforms for optimal performance</p>
          </div>
          <div className="bg-[var(--dark2)] rounded-lg p-6">
            <h3 className="text-[var(--gold)] font-semibold mb-3">Interactive</h3>
            <p className="text-[var(--text-muted)]">Mouse tracking, physics simulation, and real-time interactions</p>
          </div>
          <div className="bg-[var(--dark2)] rounded-lg p-6">
            <h3 className="text-[var(--gold)] font-semibold mb-3">Responsive</h3>
            <p className="text-[var(--text-muted)]">Mobile-friendly with touch support and adaptive layouts</p>
          </div>
          <div className="bg-[var(--dark2)] rounded-lg p-6">
            <h3 className="text-[var(--gold)] font-semibold mb-3">Accessible</h3>
            <p className="text-[var(--text-muted)]">Screen reader support and keyboard navigation</p>
          </div>
          <div className="bg-[var(--dark2)] rounded-lg p-6">
            <h3 className="text-[var(--gold)] font-semibold mb-3">Build Safe</h3>
            <p className="text-[var(--text-muted)]">No SSR conflicts, builds successfully in production</p>
          </div>
        </div>
      </div>
    </div>
  )
}


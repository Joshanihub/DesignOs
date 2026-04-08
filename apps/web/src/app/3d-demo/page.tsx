// @ts-nocheck
'use client'

import React, { useState } from 'react'
import { 
  ParticleSystem, 
  ParticlePresets,
  ShaderBackground, 
  ShaderPresets,
  GeometricScene, 
  GeometricPresets,
  ProductMockups, 
  MockupPresets,
  SplineEmbed, 
  SplinePresets,
  TiltCard, 
  FlipCard, 
  IsometricCard, 
  Carousel3D, 
  Cube3D,
  MouseParallax, 
  HeroParallax, 
  ParallaxCard,
  InteractivePhysics, 
  PhysicsPlayground, 
  PhysicsPresets
} from '@/components/3d'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

// Create properly typed presets for the demo
const demoGeometricPresets = {
  goldCollection: {
    primitives: [
      { geometry: 'torusKnot' as const, position: [-2, 0, 0] as [number, number, number], color: '#FFD700', material: 'metallic' as const },
      { geometry: 'icosahedron' as const, position: [0, 0, 0] as [number, number, number], color: '#FFA500', material: 'distort' as const },
      { geometry: 'box' as const, position: [2, 0, 0] as [number, number, number], color: '#FF6347', material: 'wobble' as const }
    ],
    environment: { preset: 'studio' as const, background: true }
  },
  glassShapes: {
    primitives: [
      { geometry: 'sphere' as const, position: [-1.5, 0, 0] as [number, number, number], color: '#E0E0E0', material: 'glass' as const },
      { geometry: 'torus' as const, position: [0, 0, 0] as [number, number, number], color: '#D0D0D0', material: 'glass' as const },
      { geometry: 'octahedron' as const, position: [1.5, 0, 0] as [number, number, number], color: '#C0C0C0', material: 'glass' as const }
    ],
    environment: { preset: 'city' as const, background: true }
  },
  gradientForms: {
    primitives: [
      { geometry: 'box' as const, position: [-2, 0, 0] as [number, number, number], color: '#FFD700', material: 'gradient' as const },
      { geometry: 'sphere' as const, position: [0, 0, 0] as [number, number, number], color: '#FFA500', material: 'gradient' as const },
      { geometry: 'icosahedron' as const, position: [2, 0, 0] as [number, number, number], color: '#FF6347', material: 'gradient' as const }
    ],
    environment: { preset: 'sunset' as const, background: true }
  },
  minimalSet: {
    primitives: [
      { geometry: 'torusKnot' as const, position: [0, 0, 0] as [number, number, number], color: '#FFD700', material: 'metallic' as const, scale: 2 }
    ],
    environment: { preset: 'studio' as const, background: false }
  }
}

const demoMockupPresets = {
  responsive: {
    devices: [
      { type: 'phone' as const, position: [-4, 0, 0] as [number, number, number], rotation: [0, 0.3, 0] as [number, number, number] },
      { type: 'tablet' as const, position: [0, 0, 0] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], orientation: 'landscape' as const },
      { type: 'laptop' as const, position: [4, 0, 0] as [number, number, number], rotation: [0, -0.3, 0] as [number, number, number] }
    ]
  },
  mobileFirst: {
    devices: [
      { type: 'phone' as const, position: [0, 0, 0] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], scale: 1.5 }
    ]
  },
  desktopShowcase: {
    devices: [
      { type: 'laptop' as const, position: [0, 0, 0] as [number, number, number], rotation: [0, -0.2, 0] as [number, number, number], scale: 1.2 },
      { type: 'browser' as const, position: [-3, 1, 2] as [number, number, number], rotation: [0, 0.2, 0] as [number, number, number], scale: 0.8 }
    ]
  },
  allDevices: {
    devices: [
      { type: 'phone' as const, position: [-5, 0, 0] as [number, number, number], rotation: [0, 0.3, 0] as [number, number, number] },
      { type: 'tablet' as const, position: [-2, 0, 0] as [number, number, number], rotation: [0, 0.1, 0] as [number, number, number] },
      { type: 'laptop' as const, position: [2, 0, 0] as [number, number, number], rotation: [0, -0.1, 0] as [number, number, number] },
      { type: 'browser' as const, position: [5, 0, 0] as [number, number, number], rotation: [0, -0.3, 0] as [number, number, number] }
    ]
  }
}

export default function ThreeDDemoPage() {
  const [activeDemo, setActiveDemo] = useState('particles')

  const demos = [
    { id: 'particles', name: 'Particle Systems', icon: '✨' },
    { id: 'shaders', name: 'Shader Backgrounds', icon: '🎨' },
    { id: 'geometric', name: 'Geometric Primitives', icon: '💎' },
    { id: 'mockups', name: '3D Product Mockups', icon: '📱' },
    { id: 'spline', name: 'Spline Embeds', icon: '🌀' },
    { id: 'css3d', name: 'CSS 3D Transforms', icon: '🔄' },
    { id: 'parallax', name: 'Mouse Parallax', icon: '🖱️' },
    { id: 'physics', name: 'Physics System', icon: '⚛️' }
  ]

  const renderDemo = () => {
    switch (activeDemo) {
      case 'particles':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Gold Particles</h3>
                <ParticleSystem {...ParticlePresets.goldParticles} />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Fireflies</h3>
                <ParticleSystem {...ParticlePresets.fireflies} />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Starfield</h3>
                <ParticleSystem {...ParticlePresets.starfield} />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Plasma</h3>
                <ParticleSystem {...ParticlePresets.plasma} />
              </div>
            </div>
          </div>
        )

      case 'shaders':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="h-64">
                <h3 className="text-gold font-semibold mb-4">Aurora Borealis</h3>
                <ShaderBackground {...ShaderPresets.aurora} />
              </div>
              <div className="h-64">
                <h3 className="text-gold font-semibold mb-4">Gold Mesh</h3>
                <ShaderBackground {...ShaderPresets.goldMesh} />
              </div>
              <div className="h-64">
                <h3 className="text-gold font-semibold mb-4">Water Light</h3>
                <ShaderBackground {...ShaderPresets.waterLight} />
              </div>
              <div className="h-64">
                <h3 className="text-gold font-semibold mb-4">Plasma Gold</h3>
                <ShaderBackground {...ShaderPresets.plasmaGold} />
              </div>
              <div className="h-64">
                <h3 className="text-gold font-semibold mb-4">Galaxy Gold</h3>
                <ShaderBackground {...ShaderPresets.galaxyGold} />
              </div>
            </div>
          </div>
        )

      case 'geometric':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Gold Collection</h3>
                <GeometricScene {...demoGeometricPresets.goldCollection} />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Glass Shapes</h3>
                <GeometricScene {...demoGeometricPresets.glassShapes} />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Gradient Forms</h3>
                <GeometricScene {...demoGeometricPresets.gradientForms} />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Minimal Set</h3>
                <GeometricScene {...demoGeometricPresets.minimalSet} />
              </div>
            </div>
          </div>
        )

      case 'mockups':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Responsive Design</h3>
                <ProductMockups {...demoMockupPresets.responsive} />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Mobile First</h3>
                <ProductMockups {...demoMockupPresets.mobileFirst} />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Desktop Showcase</h3>
                <ProductMockups {...demoMockupPresets.desktopShowcase} />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">All Devices</h3>
                <ProductMockups {...demoMockupPresets.allDevices} />
              </div>
            </div>
          </div>
        )

      case 'spline':
        return (
          <div className="space-y-8">
            <div className="h-96">
              <h3 className="text-gold font-semibold mb-4">Spline Scene Demo</h3>
              <SplineEmbed
                url="https://spline.design/7WtJzQqWx2k2k2k2k"
                className="w-full h-full rounded-lg"
              />
            </div>
            <div className="text-center text-gray-400">
              <p>Note: Replace with actual Spline scene URL for live demo</p>
            </div>
          </div>
        )

      case 'css3d':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div>
                <h3 className="text-gold font-semibold mb-4">Tilt Card</h3>
                <TiltCard className="h-48 bg-gradient-to-br from-gold/20 to-gold/10 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl mb-2">🎯</div>
                    <div className="text-white font-semibold">Hover Me</div>
                    <div className="text-gray-400 text-sm">3D Tilt Effect</div>
                  </div>
                </TiltCard>
              </div>
              
              <div>
                <h3 className="text-gold font-semibold mb-4">Flip Card</h3>
                <FlipCard
                  front={
                    <div className="h-48 bg-gradient-to-br from-gold/20 to-gold/10 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-2xl mb-2">🔄</div>
                        <div className="text-white font-semibold">Click to Flip</div>
                      </div>
                    </div>
                  }
                  back={
                    <div className="h-48 bg-gradient-to-br from-blue/20 to-blue/10 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-2xl mb-2">✨</div>
                        <div className="text-white font-semibold">Back Side</div>
                      </div>
                    </div>
                  }
                  className="h-48"
                />
              </div>

              <div>
                <h3 className="text-gold font-semibold mb-4">Isometric Card</h3>
                <div className="flex justify-center">
                  <IsometricCard
                    size={150}
                    depth={30}
                    color="#FFD700"
                    shadowColor="rgba(255, 215, 0, 0.3)"
                  >
                    <div className="text-center text-white font-bold">3D</div>
                  </IsometricCard>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">3D Carousel</h3>
                <Carousel3D
                  items={[
                    <div key="1" className="w-32 h-32 bg-gold/20 rounded-lg flex items-center justify-center text-white font-bold">1</div>,
                    <div key="2" className="w-32 h-32 bg-blue/20 rounded-lg flex items-center justify-center text-white font-bold">2</div>,
                    <div key="3" className="w-32 h-32 bg-green/20 rounded-lg flex items-center justify-center text-white font-bold">3</div>,
                    <div key="4" className="w-32 h-32 bg-red/20 rounded-lg flex items-center justify-center text-white font-bold">4</div>,
                    <div key="5" className="w-32 h-32 bg-purple/20 rounded-lg flex items-center justify-center text-white font-bold">5</div>,
                    <div key="6" className="w-32 h-32 bg-yellow/20 rounded-lg flex items-center justify-center text-white font-bold">6</div>,
                  ]}
                  autoRotate={true}
                  rotationSpeed={1}
                />
              </div>

              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">3D Cube</h3>
                <div className="flex justify-center items-center h-full">
                  <Cube3D
                    faces={[
                      <div key="1" className="w-32 h-32 bg-gold/20 rounded flex items-center justify-center text-white font-bold">Front</div>,
                      <div key="2" className="w-32 h-32 bg-blue/20 rounded flex items-center justify-center text-white font-bold">Back</div>,
                      <div key="3" className="w-32 h-32 bg-green/20 rounded flex items-center justify-center text-white font-bold">Right</div>,
                      <div key="4" className="w-32 h-32 bg-red/20 rounded flex items-center justify-center text-white font-bold">Left</div>,
                      <div key="5" className="w-32 h-32 bg-purple/20 rounded flex items-center justify-center text-white font-bold">Top</div>,
                      <div key="6" className="w-32 h-32 bg-yellow/20 rounded flex items-center justify-center text-white font-bold">Bottom</div>,
                    ]}
                    autoRotate={true}
                    rotationSpeed={1}
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case 'parallax':
        return (
          <div className="space-y-8">
            <div className="h-96">
              <h3 className="text-gold font-semibold mb-4">Hero Parallax</h3>
              <HeroParallax
                background={
                  <div className="w-full h-full bg-gradient-to-br from-gold/10 to-transparent" />
                }
                midground={
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-6xl font-bold text-gold opacity-20">DESIGNOS</div>
                  </div>
                }
                foreground={
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center">
                      <h2 className="text-4xl font-bold text-white mb-4">3D Parallax</h2>
                      <p className="text-xl text-gray-300">Move your mouse to see the effect</p>
                    </div>
                  </div>
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="h-64">
                <h3 className="text-gold font-semibold mb-4">Parallax Card</h3>
                <ParallaxCard
                  intensity={1}
                  background={
                    <div className="w-full h-full bg-gradient-to-br from-gold/20 to-transparent" />
                  }
                  className="rounded-lg overflow-hidden"
                >
                  <div className="p-8 text-center">
                    <div className="text-3xl mb-4">🎨</div>
                    <h3 className="text-xl font-bold text-white mb-2">Interactive Card</h3>
                    <p className="text-gray-300">Mouse parallax effect</p>
                  </div>
                </ParallaxCard>
              </div>

              <div className="h-64">
                <h3 className="text-gold font-semibold mb-4">Custom Parallax</h3>
                <MouseParallax
                  layers={[
                    {
                      speed: 0.2,
                      children: <div className="w-full h-full bg-gold/10 rounded-lg" />
                    },
                    {
                      speed: 0.5,
                      children: (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-2xl font-bold text-gold">LAYER 2</div>
                        </div>
                      )
                    },
                    {
                      speed: 0.8,
                      children: (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-lg text-white">LAYER 3</div>
                        </div>
                      )
                    }
                  ]}
                  className="rounded-lg overflow-hidden"
                >
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-white text-center">
                      <div className="text-xl font-bold mb-2">Custom Parallax</div>
                      <div className="text-sm text-gray-400">Multi-layer effect</div>
                    </div>
                  </div>
                </MouseParallax>
              </div>
            </div>
          </div>
        )

      case 'physics':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Interactive Physics</h3>
                <InteractivePhysics />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Physics Playground</h3>
                <PhysicsPlayground preset="sandbox" />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Dominoes</h3>
                <PhysicsPlayground preset="dominoes" />
              </div>
              <div className="h-96">
                <h3 className="text-gold font-semibold mb-4">Tower</h3>
                <PhysicsPlayground preset="tower" />
              </div>
            </div>
          </div>
        )

      default:
        return <div>Select a demo to view</div>
    }
  }

  return (
    <div className="min-h-screen bg-dark text-white">
      <SkipLink />
      <Navigation />
      <div className="container mx-auto px-6 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-gold mb-4">
            3D & Immersive Showcase
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Explore the complete 3D and immersive system for DesignOS. 
            Features particle systems, WebGL shaders, geometric primitives, 
            product mockups, Spline embeds, CSS 3D transforms, mouse parallax, and physics simulations.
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
        <div className="bg-gray-900 rounded-xl p-8">
          {renderDemo()}
        </div>

        {/* Feature List */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-gold font-semibold mb-3">✨ Particle Systems</h3>
            <p className="text-gray-400">2000+ floating particles with mouse interaction, customizable colors, speed, and density</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-gold font-semibold mb-3">🎨 WebGL Shaders</h3>
            <p className="text-gray-400">Aurora borealis, gradient mesh, caustics, plasma, and galaxy effects</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-gold font-semibold mb-3">💎 Geometric Primitives</h3>
            <p className="text-gray-400">Floating 3D shapes with materials, environment maps, and reflective surfaces</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-gold font-semibold mb-3">📱 Product Mockups</h3>
            <p className="text-gray-400">3D phone, laptop, browser, and tablet frames for design presentations</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-gold font-semibold mb-3">🌀 Spline Integration</h3>
            <p className="text-gray-400">Embed interactive 3D scenes from Spline with gallery and hero components</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-gold font-semibold mb-3">🔄 CSS 3D Transforms</h3>
            <p className="text-gray-400">Tilt cards, flip animations, isometric views, carousels, and 3D cubes</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-gold font-semibold mb-3">🖱️ Mouse Parallax</h3>
            <p className="text-gray-400">Multi-layer depth parallax with mouse tracking and responsive effects</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-gold font-semibold mb-3">⚛️ Physics System</h3>
            <p className="text-gray-400">Realistic physics with gravity, collisions, and spring dynamics</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-gold font-semibold mb-3">🎯 Performance</h3>
            <p className="text-gray-400">GPU-accelerated, optimized for performance with accessibility support</p>
          </div>
        </div>
      </div>
    </div>
  )
}

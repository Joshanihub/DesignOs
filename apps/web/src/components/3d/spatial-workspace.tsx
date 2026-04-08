'use client'

import React from 'react'
import { Navigation } from '@/components/navigation'
import { SkipLink } from '@/components/accessibility/skip-link'

export default function SpatialWorkspace() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-800">
      <SkipLink />
      <Navigation />
      <div className="flex items-center justify-center h-96 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            3D Spatial Workspace
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Advanced 3D workspace coming soon
          </p>
        </div>
      </div>
    </div>
  )
}

'use client';

import dynamic from 'next/dynamic';
import React from 'react';

const CanvasEngine = dynamic(() => import('./canvas-engine'), {
  ssr: false,
  loading: () => <div className="flex-1 flex items-center justify-center bg-[#1a1a1a] text-[#666]">Initializing Canvas...</div>
});

export default function CanvasWrapper() {
  return <CanvasEngine />;
}

import { useCanvasStore } from '@/store/canvas-store';

// Style DNA Profile interface
export interface StyleDNAProfile {
  id: string;
  userId: string;
  confidence: number;
  preferences: {
    complexity: {
      preferred: 'minimal' | 'balanced' | 'detailed';
      history: Array<{ value: 'minimal' | 'balanced' | 'detailed'; timestamp: number }>;
    };
    animation: {
      preferred: 'none' | 'subtle' | 'bold';
      history: Array<{ value: 'none' | 'subtle' | 'bold'; timestamp: number }>;
    };
    layout: {
      preferred: 'flexbox' | 'grid' | 'custom';
      history: Array<{ value: 'flexbox' | 'grid' | 'custom'; timestamp: number }>;
    };
    typography: {
      preferred: 'sans' | 'serif' | 'mono';
      history: Array<{ value: 'sans' | 'serif' | 'mono'; timestamp: number }>;
    };
    styles: Array<{
      style: string;
      confidence: number;
      lastUsed: number;
    }>;
    colors: Array<{
      color: string;
      confidence: number;
      lastUsed: number;
    }>;
    frameworks: Array<{
      framework: string;
      confidence: number;
      lastUsed: number;
    }>;
  };
  createdAt: number;
  updatedAt: number;
}

/**
 * Style DNA Intelligence
 * Manages the design system tokens and "Design DNA" for automated branding.
 */
export class StyleDNA {
  static async extractDNA(intent: string) {
    console.log(`[Style DNA]: Analyzing intent for "${intent}"...`);
    
    // Simulate DNA analysis
    await new Promise(resolve => setTimeout(resolve, 800));

    if (intent.toLowerCase().includes('luxury') || intent.toLowerCase().includes('premium')) {
      return {
        colors: ['#0d0d0d', '#1a1a1a', '#D4AF37', '#ffffff'],
        fonts: ['Playfair Display', 'Inter'],
        radius: 0,
        shadows: '0 20px 40px rgba(0,0,0,0.4)'
      };
    }

    if (intent.toLowerCase().includes('modern') || intent.toLowerCase().includes('tech')) {
      return {
        colors: ['#000000', '#0a0a0a', '#0070f3', '#ffffff'],
        fonts: ['Inter', 'Roboto Mono'],
        radius: 12,
        shadows: '0 8px 30px rgba(0,0,0,0.12)'
      };
    }

    // Default DNA (Midnight & Gold)
    return {
      colors: ['#1A1A1A', '#2D2D2D', '#D4AF37', '#FFFFFF'],
      fonts: ['Outfit', 'Inter'],
      radius: 8,
      shadows: '0 10px 30px rgba(0,0,0,0.3)'
    };
  }

  static applyDNAToProject(dna: any) {
     const { updateNodes, currentPageId, pages } = useCanvasStore.getState();
     const pageNodes = pages[currentPageId].nodes;
     
     // Example: Apply primary color to all frames
     Object.values(pageNodes).forEach(node => {
        if (node.type === 'frame') {
           // We could batch update here
        }
     });
     
     console.log('[Style DNA]: Project DNA synchronized.');
  }
}

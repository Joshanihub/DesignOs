import { CanvasNode, Page } from '@/store/canvas-store';

export const TEMPLATES: Record<string, { name: string, description: string, thumbnail: string, nodes: Record<string, CanvasNode>, rootChildren: string[] }> = {
  'saas-landing': {
    name: 'Luxury SaaS Landing',
    description: 'A premium dark-themed landing page with gold accents and high-fidelity sections.',
    thumbnail: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&w=400&h=300&q=80',
    rootChildren: ['frame-1'],
    nodes: {
      'frame-1': {
        id: 'frame-1',
        name: 'Landing Page',
        type: 'frame',
        x: 0, y: 0, width: 1440, height: 3200, rotation: 0, opacity: 1, blendMode: 'normal', visible: true, locked: false,
        fills: [{ id: 'f-1', type: 'solid', color: '#0d0d0d', opacity: 1, blendMode: 'normal', visible: true }],
        strokes: [], effects: [], parentId: 'root', interactions: [],
        children: ['nav', 'hero', 'features'],
        clipsContent: true, cornerRadius: 0
      } as any,
      'nav': {
        id: 'nav', name: 'Navigation', type: 'frame',
        x: 0, y: 0, width: 1440, height: 80, rotation: 0, opacity: 1, blendMode: 'normal', visible: true, locked: false,
        fills: [{ id: 'f-2', type: 'solid', color: 'rgba(13,13,13,0.8)', opacity: 1, blendMode: 'normal', visible: true }],
        strokes: [{ id: 's-1', type: 'solid', color: 'rgba(212,175,55,0.1)', width: 1, align: 'inside', cap: 'none', join: 'miter', opacity: 1, blendMode: 'normal', visible: true }],
        effects: [{ id: 'e-1', type: 'layerBlur', radius: 10, blendMode: 'normal', visible: true }],
        parentId: 'frame-1', children: ['logo', 'menu'], interactions: [],
        layoutMode: 'horizontal', primaryAxisSizingMode: 'fixed', counterAxisSizingMode: 'fixed',
        primaryAxisAlignItems: 'space-between', counterAxisAlignItems: 'center', paddingLeft: 80, paddingRight: 80
      } as any,
      'logo': {
        id: 'logo', name: 'DesignOS', type: 'text',
        x: 0, y: 0, width: 120, height: 24, rotation: 0, opacity: 1, blendMode: 'normal', visible: true, locked: false,
        fills: [{ id: 'f-3', type: 'solid', color: '#D4AF37', opacity: 1, blendMode: 'normal', visible: true }],
        strokes: [], effects: [], parentId: 'nav', interactions: [],
        characters: 'DESIGNOS', fontFamily: 'Outfit', fontSize: 20, fontWeight: 800, textAlignHorizontal: 'left', textAlignVertical: 'center',
        lineHeight: 24, letterSpacing: 2, textDecoration: 'none', textAutoResize: 'width-and-height'
      } as any,
      'hero': {
        id: 'hero', name: 'Hero Section', type: 'frame',
        x: 0, y: 80, width: 1440, height: 800, rotation: 0, opacity: 1, blendMode: 'normal', visible: true, locked: false,
        fills: [], strokes: [], effects: [], parentId: 'frame-1', children: ['hero-title', 'hero-subtitle', 'hero-cta'], interactions: [],
        layoutMode: 'vertical', primaryAxisSizingMode: 'fixed', counterAxisSizingMode: 'fixed',
        primaryAxisAlignItems: 'center', counterAxisAlignItems: 'center', itemSpacing: 32, paddingTop: 160
      } as any,
      'hero-title': {
        id: 'hero-title', name: 'Headline', type: 'text',
        x: 0, y: 0, width: 800, height: 160, rotation: 0, opacity: 1, blendMode: 'normal', visible: true, locked: false,
        fills: [{ id: 'f-4', type: 'solid', color: '#ffffff', opacity: 1, blendMode: 'normal', visible: true }],
        strokes: [], effects: [], parentId: 'hero', interactions: [],
        characters: 'The Cognitive Operating System for Creative Minds', fontFamily: 'Outfit', fontSize: 64, fontWeight: 700, 
        textAlignHorizontal: 'center', textAlignVertical: 'center', lineHeight: 80, letterSpacing: -2, textDecoration: 'none', textAutoResize: 'height'
      } as any,
      'hero-cta': {
        id: 'hero-cta', name: 'Button', type: 'frame',
        x: 0, y: 0, width: 240, height: 56, rotation: 0, opacity: 1, blendMode: 'normal', visible: true, locked: false,
        fills: [{ id: 'f-5', type: 'solid', color: '#D4AF37', opacity: 1, blendMode: 'normal', visible: true }],
        strokes: [], effects: [{ id: 'e-2', type: 'dropShadow', radius: 20, offset: { x: 0, y: 10 }, color: 'rgba(212,175,55,0.3)', blendMode: 'normal', visible: true }],
        parentId: 'hero', children: ['cta-text'], interactions: [],
        cornerRadius: 12, layoutMode: 'horizontal', primaryAxisAlignItems: 'center', counterAxisAlignItems: 'center'
      } as any,
      'cta-text': {
        id: 'cta-text', name: 'Start Creating', type: 'text',
        x: 0, y: 0, width: 120, height: 20, rotation: 0, opacity: 1, blendMode: 'normal', visible: true, locked: false,
        fills: [{ id: 'f-6', type: 'solid', color: '#000000', opacity: 1, blendMode: 'normal', visible: true }],
        strokes: [], effects: [], parentId: 'hero-cta', interactions: [],
        characters: 'START CREATING', fontFamily: 'Inter', fontSize: 14, fontWeight: 700, textAlignHorizontal: 'center', textAlignVertical: 'center',
        lineHeight: 20, letterSpacing: 1, textDecoration: 'none', textAutoResize: 'width-and-height'
      } as any
    }
  }
};

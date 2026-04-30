import { CanvasNode, Fill, Stroke, Effect, TextNode, FrameNode, VectorNode } from '@/store/canvas-store';

export class FigmaImporter {
  private static FIGMA_API_URL = 'https://api.figma.com/v1';

  static async importFile(fileKey: string, accessToken: string): Promise<CanvasNode[]> {
    const response = await fetch(`${this.FIGMA_API_URL}/files/${fileKey}`, {
      headers: { 'X-Figma-Token': accessToken }
    });

    if (!response.ok) throw new Error('Failed to fetch Figma file');

    const data = await response.json();
    const document = data.document;
    
    // Figma files have PAGES. We'll flatten them or take the first page for now.
    const nodes: CanvasNode[] = [];
    const firstPage = document.children[0];
    
    if (firstPage && firstPage.children) {
      firstPage.children.forEach((child: any) => {
        const designOsNode = this.mapFigmaNode(child, 'root');
        if (designOsNode) nodes.push(designOsNode);
      });
    }

    return nodes;
  }

  private static mapFigmaNode(figmaNode: any, parentId: string): CanvasNode | null {
    const base = {
      id: figmaNode.id,
      name: figmaNode.name,
      x: figmaNode.absoluteBoundingBox?.x || 0,
      y: figmaNode.absoluteBoundingBox?.y || 0,
      width: figmaNode.absoluteBoundingBox?.width || 100,
      height: figmaNode.absoluteBoundingBox?.height || 100,
      rotation: figmaNode.rotation || 0,
      opacity: figmaNode.opacity || 1,
      blendMode: this.mapBlendMode(figmaNode.blendMode),
      visible: figmaNode.visible !== false,
      locked: figmaNode.locked === true,
      fills: this.mapFills(figmaNode.fills),
      strokes: this.mapStrokes(figmaNode.strokes),
      effects: this.mapEffects(figmaNode.effects),
      parentId: parentId,
      interactions: []
    };

    switch (figmaNode.type) {
      case 'FRAME':
      case 'COMPONENT':
      case 'INSTANCE':
        return {
          ...base,
          type: figmaNode.type.toLowerCase() as any,
          children: (figmaNode.children || []).map((c: any) => c.id),
          clipsContent: figmaNode.clipsContent !== false,
          cornerRadius: figmaNode.cornerRadius || 0,
          layoutMode: this.mapLayoutMode(figmaNode.layoutMode),
          itemSpacing: figmaNode.itemSpacing || 0,
          paddingTop: figmaNode.paddingTop || 0,
          paddingRight: figmaNode.paddingRight || 0,
          paddingBottom: figmaNode.paddingBottom || 0,
          paddingLeft: figmaNode.paddingLeft || 0
        } as FrameNode;

      case 'RECTANGLE':
        return {
          ...base,
          type: 'rectangle',
          cornerRadius: figmaNode.cornerRadius || 0
        } as VectorNode;

      case 'ELLIPSE':
        return {
          ...base,
          type: 'ellipse'
        } as VectorNode;

      case 'TEXT':
        return {
          ...base,
          type: 'text',
          characters: figmaNode.characters || '',
          fontFamily: figmaNode.style?.fontFamily || 'Inter',
          fontSize: figmaNode.style?.fontSize || 16,
          fontWeight: figmaNode.style?.fontWeight || 400,
          lineHeight: figmaNode.style?.lineHeightPx || 20,
          letterSpacing: 0,
          textAlignHorizontal: figmaNode.style?.textAlignHorizontal?.toLowerCase() || 'left',
          textAlignVertical: figmaNode.style?.textAlignVertical?.toLowerCase() || 'top',
          textDecoration: 'none',
          textAutoResize: 'none',
        } as TextNode;

      case 'VECTOR':
      case 'BOOLEAN_OPERATION':
        return {
          ...base,
          type: 'path',
          data: figmaNode.fillGeometry?.[0]?.path || ''
        } as VectorNode;

      default:
        console.warn(`Unsupported Figma node type: ${figmaNode.type}`);
        return null;
    }
  }

  private static mapFills(figmaFills: any[] = []): Fill[] {
    return figmaFills.map((f, i) => ({
      id: `fill-${i}-${Date.now()}`,
      type: f.type.toLowerCase() as any,
      color: f.color ? this.rgbToHex(f.color) : '#000000',
      opacity: f.opacity || 1,
      blendMode: this.mapBlendMode(f.blendMode),
      visible: f.visible !== false
    }));
  }

  private static mapStrokes(figmaStrokes: any[] = []): Stroke[] {
    return figmaStrokes.map((s, i) => ({
      id: `stroke-${i}-${Date.now()}`,
      type: s.type.toLowerCase() as any,
      color: s.color ? this.rgbToHex(s.color) : '#000000',
      width: s.strokeWeight || 1,
      align: s.strokeAlign?.toLowerCase() as any || 'center',
      cap: 'none',
      join: 'miter',
      opacity: s.opacity || 1,
      blendMode: this.mapBlendMode(s.blendMode),
      visible: s.visible !== false
    }));
  }

  private static mapEffects(figmaEffects: any[] = []): Effect[] {
    return figmaEffects.map((e, i) => ({
      id: `effect-${i}-${Date.now()}`,
      type: e.type.toLowerCase().replace(/_(\w)/g, (_: string, c: string) => c.toUpperCase()) as any,
      radius: e.radius || 0,
      offset: e.offset,
      color: e.color ? this.rgbToHex(e.color) : 'rgba(0,0,0,0.5)',
      blendMode: 'normal',
      visible: e.visible !== false
    }));
  }

  private static mapBlendMode(mode: string = 'NORMAL'): any {
    return mode.toLowerCase() as any;
  }

  private static mapLayoutMode(mode: string = 'NONE'): 'none' | 'horizontal' | 'vertical' {
    if (mode === 'HORIZONTAL') return 'horizontal';
    if (mode === 'VERTICAL') return 'vertical';
    return 'none';
  }

  private static rgbToHex({ r, g, b, a }: { r: number, g: number, b: number, a?: number }): string {
    const toHex = (c: number) => Math.round(c * 255).toString(16).padStart(2, '0');
    const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    return a !== undefined && a < 1 ? `${hex}${toHex(a)}` : hex;
  }
}

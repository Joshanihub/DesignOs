import { CanvasNode, Page } from '@/store/canvas-store';

export class FigmaExporter {
  static exportProject(projectName: string, pages: Record<string, Page>): any {
    const figmaDocument = {
      name: projectName,
      type: 'DOCUMENT',
      children: Object.values(pages).map(page => this.exportPage(page))
    };

    return figmaDocument;
  }

  private static exportPage(page: Page): any {
    return {
      id: page.id,
      name: page.name,
      type: 'CANVAS',
      children: page.rootChildren.map(id => this.exportNode(page.nodes[id], page.nodes))
    };
  }

  private static exportNode(node: CanvasNode, allNodes: Record<string, CanvasNode>): any {
    const base = {
      id: node.id,
      name: node.name,
      visible: node.visible,
      locked: node.locked,
      blendMode: node.blendMode.toUpperCase(),
      opacity: node.opacity,
      absoluteBoundingBox: {
        x: node.x,
        y: node.y,
        width: node.width,
        height: node.height
      },
      fills: node.fills.map(f => ({
        type: f.type.toUpperCase(),
        visible: f.visible,
        opacity: f.opacity,
        blendMode: f.blendMode.toUpperCase(),
        color: f.color ? this.hexToRgb(f.color) : { r: 0, g: 0, b: 0 }
      })),
      strokes: node.strokes.map(s => ({
        type: s.type.toUpperCase(),
        visible: s.visible,
        opacity: s.opacity,
        blendMode: s.blendMode.toUpperCase(),
        color: s.color ? this.hexToRgb(s.color) : { r: 0, g: 0, b: 0 },
        strokeWeight: s.width,
        strokeAlign: s.align.toUpperCase()
      })),
      effects: node.effects.map(e => ({
        type: e.type.toUpperCase().replace(/([A-Z])/g, '_$1'),
        visible: e.visible,
        radius: e.radius,
        offset: e.offset,
        color: e.color ? this.hexToRgb(e.color) : { r: 0, g: 0, b: 0, a: 0.5 }
      }))
    };

    switch (node.type) {
      case 'frame':
      case 'component':
      case 'instance':
        return {
          ...base,
          type: node.type.toUpperCase(),
          children: node.children.map(cid => this.exportNode(allNodes[cid], allNodes)),
          clipsContent: node.clipsContent,
          cornerRadius: typeof node.cornerRadius === 'number' ? node.cornerRadius : 0
        };

      case 'text':
        return {
          ...base,
          type: 'TEXT',
          characters: node.characters,
          style: {
            fontFamily: node.fontFamily,
            fontWeight: node.fontWeight,
            fontSize: node.fontSize,
            textAlignHorizontal: node.textAlignHorizontal.toUpperCase(),
            textAlignVertical: node.textAlignVertical.toUpperCase(),
          }
        };

      case 'rectangle':
        return { ...base, type: 'RECTANGLE', cornerRadius: typeof node.cornerRadius === 'number' ? node.cornerRadius : 0 };

      case 'ellipse':
        return { ...base, type: 'ELLIPSE' };

      case 'path':
        return { ...base, type: 'VECTOR', fillGeometry: [{ path: node.data || '' }] };

      default:
        return { ...base, type: 'FRAME' };
    }
  }

  private static hexToRgb(hex: string): { r: number, g: number, b: number, a?: number } {
    let r = 0, g = 0, b = 0, a = 1;
    hex = hex.replace('#', '');
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16) / 255;
      g = parseInt(hex[1] + hex[1], 16) / 255;
      b = parseInt(hex[2] + hex[2], 16) / 255;
    } else if (hex.length === 6) {
      r = parseInt(hex.substring(0, 2), 16) / 255;
      g = parseInt(hex.substring(2, 4), 16) / 255;
      b = parseInt(hex.substring(4, 6), 16) / 255;
    } else if (hex.length === 8) {
      r = parseInt(hex.substring(0, 2), 16) / 255;
      g = parseInt(hex.substring(2, 4), 16) / 255;
      b = parseInt(hex.substring(4, 6), 16) / 255;
      a = parseInt(hex.substring(6, 8), 16) / 255;
    }
    return { r, g, b, a };
  }
}

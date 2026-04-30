import { CanvasNode, Fill, Stroke, Effect, TextNode, FrameNode } from '@/store/canvas-store';

export function generateTailwind(node: CanvasNode): string {
  const classes: string[] = [];
  
  // Basic positioning
  classes.push('absolute');
  classes.push(`left-[${Math.round(node.x)}px]`);
  classes.push(`top-[${Math.round(node.y)}px]`);
  classes.push(`w-[${Math.round(node.width)}px]`);
  classes.push(`h-[${Math.round(node.height)}px]`);
  
  if (node.rotation !== 0) {
    classes.push(`rotate-[${node.rotation}deg]`);
  }
  
  if (node.opacity < 1) {
    classes.push(`opacity-[${node.opacity}]`);
  }

  // Fills
  const visibleFill = node.fills?.find(f => f.visible);
  if (visibleFill && visibleFill.type === 'solid' && visibleFill.color) {
    const color = visibleFill.color.toLowerCase();
    if (color === '#000000') classes.push('bg-black');
    else if (color === '#ffffff') classes.push('bg-white');
    else classes.push(`bg-[${visibleFill.color}]`);
  }

  // Strokes
  const visibleStroke = node.strokes?.find(s => s.visible);
  if (visibleStroke) {
    classes.push(`border-[${visibleStroke.width}px]`);
    if (visibleStroke.color) classes.push(`border-[${visibleStroke.color}]`);
    classes.push('border-solid');
  }

  // Corner Radius
  if ('cornerRadius' in node && (node as any).cornerRadius !== undefined) {
    const cr = (node as any).cornerRadius;
    if (typeof cr === 'number') {
      if (cr > 0) classes.push(`rounded-[${cr}px]`);
    }
  }

  // Text specific
  if (node.type === 'text') {
    const tn = node as TextNode;
    classes.push(`text-[${tn.fontSize}px]`);
    classes.push(`font-[${tn.fontWeight}]`);
    if (tn.textAlignHorizontal === 'center') classes.push('text-center');
    else if (tn.textAlignHorizontal === 'right') classes.push('text-right');
    else classes.push('text-left');
  }

  return classes.join(' ');
}

export class CodeGenerator {
  static generateCSS(node: CanvasNode): string {
    const styles: string[] = [];
    
    styles.push(`width: ${node.width}px;`);
    styles.push(`height: ${node.height}px;`);
    
    if (node.rotation !== 0) {
      styles.push(`transform: rotate(${node.rotation}deg);`);
    }
    
    if (node.opacity < 1) {
      styles.push(`opacity: ${node.opacity};`);
    }

    // Fills
    node.fills.filter(f => f.visible).forEach(fill => {
      if (fill.type === 'solid') {
        styles.push(`background: ${fill.color};`);
      }
    });

    // Strokes
    node.strokes.filter(s => s.visible).forEach(stroke => {
      styles.push(`border: ${stroke.width}px solid ${stroke.color};`);
    });

    // Corner Radius
    if ('cornerRadius' in node && (node as any).cornerRadius !== undefined) {
       const cr = (node as any).cornerRadius;
       if (typeof cr === 'number') {
         styles.push(`border-radius: ${cr}px;`);
       } else {
         styles.push(`border-radius: ${cr.tl}px ${cr.tr}px ${cr.br}px ${cr.bl}px;`);
       }
    }

    // Text specific
    if (node.type === 'text') {
      const text = node as TextNode;
      styles.push(`font-family: '${text.fontFamily}';`);
      styles.push(`font-size: ${text.fontSize}px;`);
      styles.push(`font-weight: ${text.fontWeight};`);
      styles.push(`line-height: ${typeof text.lineHeight === 'number' ? text.lineHeight + 'px' : 'normal'};`);
      styles.push(`text-align: ${text.textAlignHorizontal};`);
    }

    return styles.join('\n');
  }

  static generateSwiftUI(node: CanvasNode): string {
    // Basic SwiftUI implementation
    let code = '';
    if (node.type === 'rectangle') {
       code = `RoundedRectangle(cornerRadius: ${typeof (node as any).cornerRadius === 'number' ? (node as any).cornerRadius : 0})\n`;
       code += `    .fill(Color(hex: "${node.fills[0]?.color || '#000000'}"))\n`;
       code += `    .frame(width: ${node.width}, height: ${node.height})`;
    } else if (node.type === 'text') {
       const text = node as TextNode;
       code = `Text("${text.characters}")\n`;
       code += `    .font(.custom("${text.fontFamily}", size: ${text.fontSize}))\n`;
       code += `    .foregroundColor(Color(hex: "${text.fills[0]?.color || '#000000'}"))`;
    }
    return code;
  }
}

import React from 'react';
import { CanvasElement } from '@/lib/canvas/canvas-engine';

interface NodeProps {
  element: CanvasElement;
  isSelected: boolean;
  onSelect: (e: React.PointerEvent, id: string) => void;
}

export const FrameNode: React.FC<NodeProps> = ({ element, isSelected, onSelect }) => {
  return (
    <div
      onPointerDown={(e) => onSelect(e, element.id)}
      style={{
        position: 'absolute',
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        transform: `rotate(${element.rotation || 0}deg)`,
        backgroundColor: element.fill || '#1a1a1a', // Figma artboard standard dark background
        border: isSelected ? '2px solid var(--gold)' : `1px solid ${element.stroke || '#333'}`,
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
        opacity: element.opacity ?? 1,
        pointerEvents: 'auto',
      }}
    >
      <div className="absolute -top-6 left-0 text-xs text-[var(--text-muted)] font-mono truncate max-w-full pointer-events-none">
        {element.name}
      </div>
      {/* Children elements would be rendered inside or overlaid */}
    </div>
  );
};

export const RectangleNode: React.FC<NodeProps> = ({ element, isSelected, onSelect }) => {
  return (
    <div
      onPointerDown={(e) => onSelect(e, element.id)}
      style={{
        position: 'absolute',
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        transform: `rotate(${element.rotation || 0}deg)`,
        backgroundColor: element.fill || '#d4af37', // Gold default
        border: isSelected ? '2px solid #2563eb' : element.strokeWidth ? `${element.strokeWidth}px solid ${element.stroke || '#000'}` : 'none',
        borderRadius: '2px',
        opacity: element.opacity ?? 1,
        pointerEvents: 'auto',
      }}
    />
  );
};

export const EllipseNode: React.FC<NodeProps> = ({ element, isSelected, onSelect }) => {
  return (
    <div
      onPointerDown={(e) => onSelect(e, element.id)}
      style={{
        position: 'absolute',
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        transform: `rotate(${element.rotation || 0}deg)`,
        backgroundColor: element.fill || '#d4af37',
        border: isSelected ? '2px solid #2563eb' : element.strokeWidth ? `${element.strokeWidth}px solid ${element.stroke || '#000'}` : 'none',
        borderRadius: '50%',
        opacity: element.opacity ?? 1,
        pointerEvents: 'auto',
      }}
    />
  );
};

export const TextNode: React.FC<NodeProps> = ({ element, isSelected, onSelect }) => {
  return (
    <div
      onPointerDown={(e) => onSelect(e, element.id)}
      style={{
        position: 'absolute',
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        transform: `rotate(${element.rotation || 0}deg)`,
        color: element.fill || '#ffffff',
        fontSize: `${element.fontSize || 16}px`,
        fontWeight: element.fontWeight || 'normal',
        fontFamily: element.fontFamily || 'Inter, sans-serif',
        border: isSelected ? '2px solid #2563eb' : '2px solid transparent',
        opacity: element.opacity ?? 1,
        pointerEvents: 'auto',
        whiteSpace: 'pre-wrap',
        overflow: 'hidden', // or visible based on text bounding box
      }}
    >
      {element.text || 'Text Node'}
    </div>
  );
};

export const ImageNode: React.FC<NodeProps> = ({ element, isSelected, onSelect }) => {
  return (
    <div
      onPointerDown={(e) => onSelect(e, element.id)}
      style={{
        position: 'absolute',
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        transform: `rotate(${element.rotation || 0}deg)`,
        border: isSelected ? '3px solid #2563eb' : 'none',
        opacity: element.opacity ?? 1,
        pointerEvents: 'auto',
        overflow: 'hidden',
        backgroundColor: '#111',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {element.src ? (
        <img src={element.src} alt={element.name} className="w-full h-full object-cover pointer-events-none" />
      ) : (
        <div className="text-[var(--text-muted)] text-[10px] uppercase font-black opacity-20">Image Node</div>
      )}
    </div>
  );
};

export const AINode: React.FC<NodeProps> = ({ element, isSelected, onSelect }) => {
  return (
    <div
      onPointerDown={(e) => onSelect(e, element.id)}
      style={{
        position: 'absolute',
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        transform: `rotate(${element.rotation || 0}deg)`,
        backgroundColor: 'rgba(212, 175, 55, 0.1)', // Subtle Gold tint
        border: isSelected ? '2px solid var(--gold)' : '1px dashed var(--gold)',
        borderRadius: '12px',
        opacity: element.opacity ?? 1,
        pointerEvents: 'auto',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div className="bg-gradient-to-r from-[var(--gold)] to-yellow-600 text-black px-3 py-1 text-xs font-bold rounded-t-[10px]">
        🪄 AI Intelligence Agent
      </div>
      <div className="p-3 text-sm text-[var(--text)] flex-1 overflow-hidden">
        {element.text || "Hello! I am an AI node capable of rendering sub-components. How can I assist this frame?"}
      </div>
    </div>
  );
};

export const NodeRenderer: React.FC<NodeProps> = (props) => {
  switch (props.element.type) {
    case 'FRAME':
      return <FrameNode {...props} />;
    case 'RECTANGLE':
      return <RectangleNode {...props} />;
    case 'ELLIPSE':
      return <EllipseNode {...props} />;
    case 'TEXT':
      return <TextNode {...props} />;
    case 'IMAGE':
      return <ImageNode {...props} />;
    case 'AI_NODE':
      return <AINode {...props} />;
    default:
      return null;
  }
};

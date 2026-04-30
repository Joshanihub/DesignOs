import React, { useState } from 'react';
import { useCanvasStore } from '@/store/canvas-store';
import { 
  MousePointer2, 
  Square, 
  Circle, 
  Type, 
  Hand, 
  Frame, 
  Scaling, 
  PenTool,
  MessageSquare,
  Combine,
  Scissors,
  Component,
  CopyPlus,
  Layout,
  Play,
  Wand2,
  GripVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DesignSynthesizer } from '@/lib/ai/design-synthesizer';
import { performBooleanOperation } from '@/lib/vector-operations';
import { VectorNode } from '@/store/canvas-store';
import { Triangle, Hexagon, Star, ChevronDown, Minus as LineIcon, MoveRight as ArrowIcon, Pencil, Pipette } from 'lucide-react';

interface FigmaToolbarProps {
  onPlay?: () => void;
}

export const FigmaToolbar: React.FC<FigmaToolbarProps> = ({ onPlay }) => {
  const { activeTool, setActiveTool, selection, pages, currentPageId, addNode, updateNode, removeNodes, createComponent, createInstance } = useCanvasStore();
  const nodes = pages[currentPageId]?.nodes || {};
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleBooleanOperation = (op: 'union' | 'subtract' | 'intersect' | 'exclude') => {
    if (selection.selectedIds.length !== 2) return;
    
    const node1 = nodes[selection.selectedIds[0]] as VectorNode;
    const node2 = nodes[selection.selectedIds[1]] as VectorNode;
    
    if (!node1 || !node2) return;
    
    const result = performBooleanOperation(node1, node2, op);
    if (result) {
      // Create new node with result
      const newNodeId = `node-${Date.now()}`;
      addNode({
        ...node1, // Inherit styles from first node
        id: newNodeId,
        type: 'path',
        data: result.data,
        points: result.points,
        closed: true,
      });
      // Delete old nodes
      removeNodes(selection.selectedIds);
    }
  };

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [dropdownSide, setDropdownSide] = useState<'top' | 'bottom' | 'left' | 'right'>('bottom');
  const toolbarRef = React.useRef<HTMLDivElement>(null);

  const updateDropdownSide = () => {
    if (!toolbarRef.current) return;
    const rect = toolbarRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;

    // Logic: Choose the side with the most space
    if (centerY > windowHeight * 0.7) {
      setDropdownSide('top');
    } else if (centerX < windowWidth * 0.3) {
      setDropdownSide('right');
    } else if (centerX > windowWidth * 0.7) {
      setDropdownSide('left');
    } else {
      setDropdownSide('bottom');
    }
  };

  const tools = [
    { id: 'move', icon: MousePointer2, label: 'Move (V)', shortcut: 'v' },
    { id: 'scale', icon: Scaling, label: 'Scale (K)', shortcut: 'k' },
    { id: 'frame', icon: Frame, label: 'Frame (F)', shortcut: 'f' },
    { id: 'section', icon: Layout, label: 'Section (S)', shortcut: 's' },
    { 
      id: 'shapes', 
      icon: Square, 
      label: 'Shapes', 
      hasDropdown: true,
      subTools: [
        { id: 'rectangle', icon: Square, label: 'Rectangle (R)', shortcut: 'r' },
        { id: 'ellipse', icon: Circle, label: 'Ellipse (O)', shortcut: 'o' },
        { id: 'line', icon: LineIcon, label: 'Line (L)', shortcut: 'l' },
        { id: 'arrow', icon: ArrowIcon, label: 'Arrow (Shift+L)', shortcut: 'L' },
        { id: 'triangle', icon: Triangle, label: 'Triangle' },
        { id: 'polygon', icon: Hexagon, label: 'Polygon' },
        { id: 'star', icon: Star, label: 'Star' },
      ]
    },
    { id: 'pencil', icon: Pencil, label: 'Pencil (Shift+P)', shortcut: 'P' },
    { id: 'text', icon: Type, label: 'Text (T)', shortcut: 't' },
    { id: 'pen', icon: PenTool, label: 'Pen (P)', shortcut: 'p' },
    { id: 'eyedropper', icon: Pipette, label: 'Eyedropper (I)', shortcut: 'i' },
    { id: 'hand', icon: Hand, label: 'Hand (H)', shortcut: 'h' },
    { id: 'comment', icon: MessageSquare, label: 'Comment (C)', shortcut: 'c' },
  ];

  const getDropdownClass = () => {
    switch (dropdownSide) {
      case 'top': return 'bottom-full mb-2 left-1/2 -translate-x-1/2';
      case 'right': return 'left-full ml-2 top-1/2 -translate-y-1/2';
      case 'left': return 'right-full mr-2 top-1/2 -translate-y-1/2';
      case 'bottom': default: return 'top-full mt-2 left-1/2 -translate-x-1/2';
    }
  };

  return (
    <motion.div 
      ref={toolbarRef}
      drag
      dragConstraints={{ left: -1000, right: 1000, top: -20, bottom: 1000 }}
      dragMomentum={false}
      dragElastic={0.1}
      onDrag={updateDropdownSide}
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="absolute top-20 left-1/2 -translate-x-1/2 z-[1001] bg-[var(--dark2)]/90 backdrop-blur-xl border border-[var(--border)] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] px-2 py-2 flex items-center gap-1.5 cursor-grab active:cursor-grabbing"
    >
      <div className="px-1 text-[var(--text-muted)] opacity-50">
        <GripVertical className="w-4 h-4" />
      </div>
      {tools.map(tool => (
        <div key={tool.id} className="relative">
          <button
            onClick={() => {
              if ((tool as any).hasDropdown) {
                setOpenDropdown(openDropdown === tool.id ? null : tool.id);
                updateDropdownSide();
              } else {
                setActiveTool(tool.id as any);
                setOpenDropdown(null);
              }
            }}
            className={`p-2.5 rounded-lg transition-colors relative group flex items-center gap-0.5 ${
              activeTool === tool.id || (openDropdown === tool.id)
                ? 'bg-blue-500/20 text-blue-500' 
                : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--dark)]'
            }`}
            title={tool.label}
          >
            <tool.icon className="w-4 h-4" />
            {(tool as any).hasDropdown && <ChevronDown className="w-3 h-3 opacity-50" />}
            
            {/* Tooltip */}
            {!openDropdown && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity">
                {tool.label}
              </div>
            )}
          </button>

          <AnimatePresence>
            {openDropdown === tool.id && (tool as any).hasDropdown && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 5 }}
                className={`absolute z-[1002] bg-[var(--dark2)] border border-[var(--border)] rounded-xl shadow-2xl p-1.5 min-w-[160px] flex flex-col gap-0.5 ${getDropdownClass()}`}
              >
                {(tool as any).subTools.map((sub: any) => (
                  <button
                    key={sub.id}
                    onClick={() => {
                      setActiveTool(sub.id);
                      setOpenDropdown(null);
                    }}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--mid)]/50 text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                  >
                    <sub.icon className="w-4 h-4" />
                    <span>{sub.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}

      {selection.selectedIds.length === 2 && (
        <>
          <div className="w-px h-6 bg-[var(--border)] mx-1" />
          <button onClick={() => handleBooleanOperation('union')} className="p-2.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--dark)]" title="Union">
            <Combine className="w-4 h-4" />
          </button>
          <button onClick={() => handleBooleanOperation('subtract')} className="p-2.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--dark)]" title="Subtract">
            <Scissors className="w-4 h-4" />
          </button>
        </>
      )}

      {selection.selectedIds.length === 1 && nodes[selection.selectedIds[0]] && (
        <>
          <div className="w-px h-6 bg-[var(--border)] mx-1" />
          {(() => {
            const selectedNode = nodes[selection.selectedIds[0]];
            if (!selectedNode) return null;
            
            return selectedNode.type !== 'component' && selectedNode.type !== 'instance' ? (
              <button 
                onClick={() => createComponent(selection.selectedIds[0])} 
                className="p-2.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--dark)]" 
                title="Create Component"
              >
                <Component className="w-4 h-4" />
              </button>
            ) : selectedNode.type === 'component' ? (
              <button 
                onClick={() => {
                  const node = nodes[selection.selectedIds[0]];
                  if (node) {
                    createInstance(node.id, node.x + node.width + 20, node.y);
                  }
                }} 
                className="p-2.5 rounded-lg text-[var(--gold)] hover:bg-[var(--gold)]/10" 
                title="Create Instance"
              >
                <CopyPlus className="w-4 h-4" />
              </button>
            ) : null;
          })()}
        </>
      )}

      <div className="w-px h-6 bg-[var(--border)] mx-1" />
      
      <button 
        onClick={onPlay}
        className="p-2.5 rounded-lg text-[var(--gold)] hover:bg-[var(--gold)]/10 transition-colors"
        title="Present Prototype"
      >
        <Play className="w-4 h-4 fill-[var(--gold)]" />
      </button>

      <div className="w-px h-6 bg-[var(--border)] mx-1" />

      <button 
        onClick={async () => {
           const prompt = window.prompt("What should I design for you? (e.g. 'a dark gold button', 'a luxury card')");
           if (prompt) {
              setIsAiLoading(true);
              const nodes = await DesignSynthesizer.synthesizeFromPrompt(prompt);
              nodes.forEach(node => addNode(node, node.parentId));
              setIsAiLoading(false);
           }
        }}
        disabled={isAiLoading}
        className={`p-2.5 rounded-lg text-[var(--gold)] hover:bg-[var(--gold)]/10 transition-colors ${isAiLoading ? 'animate-pulse' : ''}`}
        title="AI Design Synthesis"
      >
        <Wand2 className="w-4 h-4" />
      </button>
    </motion.div>
  );
};

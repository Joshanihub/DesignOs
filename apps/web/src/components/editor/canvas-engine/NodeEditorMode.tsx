import React from 'react';
import { Circle, Line, Group } from 'react-konva';
import { useCanvasStore, VectorNode } from '@/store/canvas-store';
import Konva from 'konva';

export const NodeEditorMode: React.FC = () => {
  const { nodeEditMode, editingNodeId, selectedPointIndices, pages, currentPageId, updateNode, setSelectedPoints } = useCanvasStore();
  const nodes = pages[currentPageId]?.nodes || {};

  if (!nodeEditMode || !editingNodeId) return null;

  const node = nodes[editingNodeId] as VectorNode;
  if (!node || node.type !== 'path' || !node.points) return null;

  const handlePointDragMove = (index: number, e: Konva.KonvaEventObject<DragEvent>) => {
    // Deep clone to break all Immer proxy links
    const newPoints = JSON.parse(JSON.stringify(node.points!));
    const dx = e.target.x() - newPoints[index].x;
    const dy = e.target.y() - newPoints[index].y;

    newPoints[index].x = e.target.x();
    newPoints[index].y = e.target.y();
    
    if (newPoints[index].handleIn) {
      newPoints[index].handleIn.x += dx;
      newPoints[index].handleIn.y += dy;
    }
    if (newPoints[index].handleOut) {
      newPoints[index].handleOut.x += dx;
      newPoints[index].handleOut.y += dy;
    }

    updateNode(editingNodeId, { points: newPoints });
  };

  const handleHandleDragMove = (index: number, type: 'in' | 'out', e: Konva.KonvaEventObject<DragEvent>) => {
    const newPoints = [...node.points!];
    const pt = { ...newPoints[index] };
    
    if (type === 'in') {
      pt.handleIn = { x: e.target.x(), y: e.target.y() };
      if (pt.type === 'smooth' || pt.type === 'asymmetric') {
        // Mirror the out handle
        if (pt.handleOut) {
           const dx = pt.x - pt.handleIn.x;
           const dy = pt.y - pt.handleIn.y;
           
           if (pt.type === 'smooth') {
             // Keep length same
             pt.handleOut = { x: pt.x + dx, y: pt.y + dy };
           } else {
             // Asymmetric: preserve angle but keep length
             const distIn = Math.hypot(dx, dy);
             const distOut = Math.hypot(pt.handleOut.x - pt.x, pt.handleOut.y - pt.y);
             if (distIn > 0) {
               pt.handleOut = {
                 x: pt.x + (dx / distIn) * distOut,
                 y: pt.y + (dy / distIn) * distOut
               };
             }
           }
        }
      }
    } else {
      pt.handleOut = { x: e.target.x(), y: e.target.y() };
      if (pt.type === 'smooth' || pt.type === 'asymmetric') {
        if (pt.handleIn) {
           const dx = pt.x - pt.handleOut.x;
           const dy = pt.y - pt.handleOut.y;
           
           if (pt.type === 'smooth') {
             pt.handleIn = { x: pt.x + dx, y: pt.y + dy };
           } else {
             const distOut = Math.hypot(dx, dy);
             const distIn = Math.hypot(pt.handleIn.x - pt.x, pt.handleIn.y - pt.y);
             if (distOut > 0) {
               pt.handleIn = {
                 x: pt.x + (dx / distOut) * distIn,
                 y: pt.y + (dy / distOut) * distIn
               };
             }
           }
        }
      }
    }

    newPoints[index] = pt;
    updateNode(editingNodeId, { points: newPoints });
  };

  const handleClickPoint = (index: number, e: Konva.KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true;
    if (e.evt.shiftKey) {
      if (selectedPointIndices.includes(index)) {
        setSelectedPoints(selectedPointIndices.filter(i => i !== index));
      } else {
        setSelectedPoints([...selectedPointIndices, index]);
      }
    } else {
      setSelectedPoints([index]);
    }
  };

  const handleAltClickPoint = (index: number, e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.evt.altKey) {
      e.cancelBubble = true;
      const newPoints = [...node.points!];
      const pt = { ...newPoints[index] };
      
      // Cycle through point types
      const types: Array<'corner' | 'smooth' | 'asymmetric' | 'disconnected'> = ['corner', 'smooth', 'asymmetric', 'disconnected'];
      const nextType = types[(types.indexOf(pt.type) + 1) % types.length];
      
      pt.type = nextType;
      
      if (nextType === 'corner') {
        pt.handleIn = undefined;
        pt.handleOut = undefined;
      } else if (!pt.handleIn || !pt.handleOut) {
        // Initialize handles if they don't exist
        pt.handleIn = { x: pt.x - 20, y: pt.y - 20 };
        pt.handleOut = { x: pt.x + 20, y: pt.y + 20 };
      }

      newPoints[index] = pt;
      updateNode(editingNodeId, { points: newPoints });
    }
  };

  return (
    <Group x={node.x} y={node.y} rotation={node.rotation}>
      {node.points.map((pt, i) => {
        const isSelected = selectedPointIndices.includes(i);
        
        return (
          <React.Fragment key={`pt-${i}`}>
            {/* Draw handles if selected */}
            {isSelected && pt.handleIn && (
              <>
                <Line points={[pt.x, pt.y, pt.handleIn.x, pt.handleIn.y]} stroke="#3b82f6" strokeWidth={1} />
                <Circle
                  x={pt.handleIn.x}
                  y={pt.handleIn.y}
                  radius={4}
                  fill="#ffffff"
                  stroke="#3b82f6"
                  strokeWidth={1}
                  draggable
                  onDragMove={(e) => handleHandleDragMove(i, 'in', e)}
                />
              </>
            )}
            {isSelected && pt.handleOut && (
              <>
                <Line points={[pt.x, pt.y, pt.handleOut.x, pt.handleOut.y]} stroke="#3b82f6" strokeWidth={1} />
                <Circle
                  x={pt.handleOut.x}
                  y={pt.handleOut.y}
                  radius={4}
                  fill="#ffffff"
                  stroke="#3b82f6"
                  strokeWidth={1}
                  draggable
                  onDragMove={(e) => handleHandleDragMove(i, 'out', e)}
                />
              </>
            )}

            {/* Anchor point */}
            <Circle
              x={pt.x}
              y={pt.y}
              radius={isSelected ? 4 : 3}
              fill={isSelected ? '#3b82f6' : '#ffffff'}
              stroke="#3b82f6"
              strokeWidth={1.5}
              draggable
              onDragMove={(e) => handlePointDragMove(i, e)}
              onClick={(e) => {
                handleAltClickPoint(i, e);
                handleClickPoint(i, e);
              }}
            />
          </React.Fragment>
        );
      })}
    </Group>
  );
};

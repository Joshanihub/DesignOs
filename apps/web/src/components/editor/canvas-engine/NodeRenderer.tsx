import { Group, Rect, Ellipse, Text, Path, Image as KonvaImage } from 'react-konva';
import Konva from 'konva';
import { useCanvasStore, CanvasNode, FrameNode, VectorNode, TextNode, GroupNode, SectionNode, ImageNode, SliceNode } from '@/store/canvas-store';
import useImage from 'use-image';

interface NodeRendererProps {
  id: string;
}

export const NodeRenderer: React.FC<NodeRendererProps> = ({ id }) => {
  const currentPageId = useCanvasStore(state => state.currentPageId);
  const node = useCanvasStore(state => state.pages[currentPageId]?.nodes[id]);
  const isSelected = useCanvasStore(state => state.selection.selectedIds.includes(id));
  const updateNode = useCanvasStore(state => state.updateNode);

  // Return null if node doesn't exist
  if (!node) {
    return null;
  }

  const getCommonProps = (baseProps: any = {}) => ({
    id: node.id,
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
    rotation: node.rotation,
    opacity: node.opacity,
    draggable: isSelected && !useCanvasStore.getState().nodeEditMode,
    name: node.id,
    onDragStart: (e: Konva.KonvaEventObject<DragEvent>) => {
      e.cancelBubble = true;
      (e.target as any)._startPos = { x: e.target.x(), y: e.target.y() };
    },
    onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => {
      e.cancelBubble = true;
      const target = e.target;
      const startPos = (target as any)._startPos;
      if (!startPos) return;

      const dx = target.x() - startPos.x;
      const dy = target.y() - startPos.y;

      const { selection, pages, currentPageId } = useCanvasStore.getState();
      const pageNodes = pages[currentPageId].nodes;
      
      if (selection.selectedIds.length > 1 && selection.selectedIds.includes(id)) {
        selection.selectedIds.forEach(selectedId => {
          if (selectedId !== id) {
             const konvaNode = target.getStage()?.findOne('.' + selectedId);
             if (konvaNode) {
               const n = pageNodes[selectedId];
               konvaNode.x(n.x + dx);
               konvaNode.y(n.y + dy);
             }
          }
        });
      }
    },
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => {
      e.cancelBubble = true;
      const target = e.target;
      const startPos = (target as any)._startPos;
      if (!startPos) return;

      const dx = target.x() - startPos.x;
      const dy = target.y() - startPos.y;

      const { selection, pages, currentPageId, updateNode } = useCanvasStore.getState();
      const pageNodes = pages[currentPageId].nodes;

      if (selection.selectedIds.length > 1 && selection.selectedIds.includes(id)) {
        selection.selectedIds.forEach(sid => {
          const n = pageNodes[sid];
          if (n) {
            updateNode(sid, { x: n.x + dx, y: n.y + dy });
          }
        });
      } else {
        updateNode(id, { x: target.x(), y: target.y() });
      }
      
      delete (target as any)._startPos;
    },
    ...baseProps
  });

  const renderShapeLayers = (ShapeComponent: any, extraProps: any = {}) => {
    return (
      <Group {...getCommonProps()}>
        {/* Fills */}
        {node.fills.filter(f => f.visible).map((fill, i) => {
          let fillProps: any = { fill: fill.color || 'transparent', opacity: fill.opacity };
          if (fill.type === 'linear' && fill.gradientStops) {
            fillProps = {
              fillLinearGradientStartPoint: { x: 0, y: 0 },
              fillLinearGradientEndPoint: { x: node.width, y: node.height },
              fillLinearGradientColorStops: fill.gradientStops.flatMap(s => [s.position, s.color]),
              opacity: fill.opacity
            };
          } else if (fill.type === 'radial' && fill.gradientStops) {
             fillProps = {
              fillRadialGradientStartPoint: { x: node.width/2, y: node.height/2 },
              fillRadialGradientStartRadius: 0,
              fillRadialGradientEndPoint: { x: node.width/2, y: node.height/2 },
              fillRadialGradientEndRadius: Math.max(node.width, node.height) / 2,
              fillRadialGradientColorStops: fill.gradientStops.flatMap(s => [s.position, s.color]),
              opacity: fill.opacity
            };
          }
          return <ShapeComponent key={`fill-${fill.id}`} x={0} y={0} {...extraProps} {...fillProps} />;
        })}

        {/* Strokes */}
        {node.strokes.filter(s => s.visible).map((stroke, i) => (
          <ShapeComponent 
            key={`stroke-${stroke.id}`} 
            x={0} y={0}
            {...extraProps}
            fillEnabled={false}
            stroke={stroke.color}
            strokeWidth={stroke.width}
            opacity={stroke.opacity}
            lineCap={stroke.cap}
            lineJoin={stroke.join}
            dash={stroke.dashPattern}
          />
        ))}

        {/* Effects (Drop shadows) */}
        {node.effects.filter(e => e.visible && e.type === 'dropShadow').map((effect, i) => (
           <ShapeComponent 
           key={`effect-${effect.id}`} 
           x={0} y={0}
           {...extraProps}
           fillEnabled={true}
           fill="#000000"
           shadowColor={effect.color}
           shadowBlur={effect.radius}
           shadowOffset={effect.offset || { x: 0, y: 4 }}
           globalCompositeOperation="destination-over"
         />
        ))}
      </Group>
    );
  };

  const commonProps = {
    id: node.id,
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
    rotation: node.rotation,
    opacity: node.opacity,
    draggable: false, // Dragging handled by custom selection manager
    name: node.type,
  };

  switch (node.type) {
    case 'frame':
    case 'component':
    case 'instance': {
      const frameNode = node as FrameNode;
      const cornerRadius = typeof frameNode.cornerRadius === 'number' 
        ? frameNode.cornerRadius 
        : [frameNode.cornerRadius?.tl || 0, frameNode.cornerRadius?.tr || 0, frameNode.cornerRadius?.br || 0, frameNode.cornerRadius?.bl || 0];
        
      return (
        <Group {...getCommonProps()} clipX={frameNode.clipsContent ? 0 : undefined} clipY={frameNode.clipsContent ? 0 : undefined} clipWidth={frameNode.clipsContent ? frameNode.width : undefined} clipHeight={frameNode.clipsContent ? frameNode.height : undefined}>
          {renderShapeLayers(Rect, { width: frameNode.width, height: frameNode.height, cornerRadius })}
          
          {/* Layout Grids */}
          {frameNode.layoutGrids?.filter(g => g.visible).map(grid => (
            <Group key={grid.id} x={0} y={0} opacity={1}>
              {grid.pattern === 'columns' && Array.from({ length: grid.count || 5 }).map((_, i) => {
                const colWidth = grid.alignment === 'stretch' 
                  ? (frameNode.width - (grid.offset * 2) - (grid.gutterSize * ((grid.count || 5) - 1))) / (grid.count || 5)
                  : 50; // default col width for non-stretch
                const startX = grid.offset + (i * (colWidth + grid.gutterSize));
                return (
                  <Rect key={i} x={startX} y={0} width={colWidth} height={frameNode.height} fill={grid.color} />
                );
              })}
              {grid.pattern === 'rows' && Array.from({ length: grid.count || 5 }).map((_, i) => {
                const rowHeight = grid.alignment === 'stretch' 
                  ? (frameNode.height - (grid.offset * 2) - (grid.gutterSize * ((grid.count || 5) - 1))) / (grid.count || 5)
                  : 50;
                const startY = grid.offset + (i * (rowHeight + grid.gutterSize));
                return (
                  <Rect key={i} x={0} y={startY} width={frameNode.width} height={rowHeight} fill={grid.color} />
                );
              })}
              {grid.pattern === 'grid' && (
                <Rect 
                  x={0} y={0} width={frameNode.width} height={frameNode.height} 
                  fillPatternImage={(() => {
                     // Note: We'd normally use a real image for grid pattern in konva. 
                     // For performance, we can skip or use standard shapes
                     return undefined;
                  })()} 
                />
              )}
            </Group>
          ))}

          {frameNode.children && frameNode.children.map(childId => (
            <NodeRenderer key={childId} id={childId} />
          ))}
        </Group>
      );
    }
    
    case 'group': {
      const groupNode = node as GroupNode;
      return (
        <Group {...getCommonProps()}>
          {groupNode.children.map(childId => (
            <NodeRenderer key={childId} id={childId} />
          ))}
        </Group>
      );
    }

    case 'section': {
      const sectionNode = node as SectionNode;
      return (
        <Group {...getCommonProps()}>
          <Rect
            x={0}
            y={0}
            width={sectionNode.width}
            height={sectionNode.height}
            fill={sectionNode.color}
            cornerRadius={16}
          />
          {sectionNode.children.map(childId => (
            <NodeRenderer key={childId} id={childId} />
          ))}
        </Group>
      );
    }

    case 'rectangle': {
      const rectNode = node as VectorNode;
      const cornerRadius = typeof rectNode.cornerRadius === 'number' 
        ? rectNode.cornerRadius 
        : [rectNode.cornerRadius?.tl || 0, rectNode.cornerRadius?.tr || 0, rectNode.cornerRadius?.br || 0, rectNode.cornerRadius?.bl || 0];

      return renderShapeLayers(Rect, { width: rectNode.width, height: rectNode.height, cornerRadius });
    }

    case 'ellipse': {
      const ellipseNode = node as VectorNode;
      return renderShapeLayers(Ellipse, {
        radiusX: Math.abs(ellipseNode.width) / 2,
        radiusY: Math.abs(ellipseNode.height) / 2,
        offsetX: -Math.abs(ellipseNode.width) / 2,
        offsetY: -Math.abs(ellipseNode.height) / 2,
      });
    }

    case 'text': {
      const textNode = node as TextNode;
      // Texts can also have multiple fills, but we simplify to the first visible fill for texts for now,
      // as Konva Text does not support complex fill layering out of the box like shapes.
      const visibleFill = textNode.fills.find(f => f.visible && f.type === 'solid');
      const fillProp = visibleFill ? visibleFill.color : 'transparent';
      
      return (
        <Text
          {...getCommonProps()}
          text={textNode.characters}
          fontFamily={textNode.fontFamily}
          fontSize={textNode.fontSize}
          lineHeight={typeof textNode.lineHeight === 'number' ? textNode.lineHeight / textNode.fontSize : 1.2}
          align={textNode.textAlignHorizontal === 'justified' ? 'left' : textNode.textAlignHorizontal}
          verticalAlign={textNode.textAlignVertical === 'center' ? 'middle' : textNode.textAlignVertical}
          fill={fillProp}
          textDecoration={textNode.textDecoration === 'none' ? undefined : textNode.textDecoration}
        />
      );
    }

    case 'path': {
      const pathNode = node as VectorNode;
      let pathData = pathNode.data || '';
      
      if (pathNode.points && pathNode.points.length > 0) {
        const pts = pathNode.points;
        pathData = `M ${pts[0].x} ${pts[0].y}`;
        
        for (let i = 1; i < pts.length; i++) {
          const prev = pts[i-1];
          const curr = pts[i];
          
          if (prev.handleOut && curr.handleIn) {
            pathData += ` C ${prev.handleOut.x} ${prev.handleOut.y}, ${curr.handleIn.x} ${curr.handleIn.y}, ${curr.x} ${curr.y}`;
          } else if (prev.handleOut) {
            pathData += ` Q ${prev.handleOut.x} ${prev.handleOut.y}, ${curr.x} ${curr.y}`;
          } else if (curr.handleIn) {
            pathData += ` Q ${curr.handleIn.x} ${curr.handleIn.y}, ${curr.x} ${curr.y}`;
          } else {
            pathData += ` L ${curr.x} ${curr.y}`;
          }
        }
        
        if (pathNode.closed) {
          const prev = pts[pts.length - 1];
          const curr = pts[0];
          if (prev.handleOut && curr.handleIn) {
            pathData += ` C ${prev.handleOut.x} ${prev.handleOut.y}, ${curr.handleIn.x} ${curr.handleIn.y}, ${curr.x} ${curr.y} Z`;
          } else {
            pathData += ` Z`;
          }
        }
      }

      return renderShapeLayers(Path, { data: pathData });
    }
    
    case 'image': {
      const imageNode = node as ImageNode;
      const [img] = useImage(imageNode.src);
      
      return (
        <Group {...getCommonProps()}>
          {img && (
            <Group 
              clipX={imageNode.crop?.x} 
              clipY={imageNode.crop?.y} 
              clipWidth={imageNode.crop?.width || imageNode.width} 
              clipHeight={imageNode.crop?.height || imageNode.height}
            >
              <Group
                id={imageNode.id}
                x={imageNode.x}
                y={imageNode.y}
                width={imageNode.width}
                height={imageNode.height}
              >
                {/* @ts-ignore */}
                <KonvaImage 
                  image={img} 
                  width={imageNode.width} 
                  height={imageNode.height} 
                />
              </Group>
            </Group>
          )}
          {!img && <Rect width={imageNode.width} height={imageNode.height} fill="#333" />}
        </Group>
      );
    }

    case 'slice': {
      const sliceNode = node as SliceNode;
      return (
        <Rect
          {...getCommonProps()}
          fill="transparent"
          stroke="#00C2FF"
          strokeWidth={1}
          dash={[4, 2]}
          listening={false}
        />
      );
    }

    default:
      return null;
  }
};

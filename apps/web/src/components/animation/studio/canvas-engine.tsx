'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Rect, Line, Circle, Text, Group } from 'react-konva';
import { useStudioStore, Stroke, Shape } from './store';
import { produce } from 'immer';


export default function CanvasEngine() {
  const {
    project,
    currentFrame,
    viewport,
    setViewport,
    activeTool,
    selectedLayerId,
    color,
    brushSettings,
    addStrokeToCurrentFrame,
    addShapeToCurrentFrame,
    onionSkin,
    overlays,
    setOverlays,
    setStageRef
  } = useStudioStore();


  const stageRef = useRef<any>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);
  const [currentShape, setCurrentShape] = useState<Shape | null>(null);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(true);
        if (e.target === document.body) e.preventDefault();
      }
      if (e.shiftKey && e.key === '1') {
        const stage = stageRef.current;
        if (stage) {
          const containerWidth = stage.width();
          const containerHeight = stage.height();
          const scaleX = containerWidth / project.width;
          const scaleY = containerHeight / project.height;
          const newScale = Math.min(scaleX, scaleY) * 0.8;
          const x = (containerWidth - project.width * newScale) / 2;
          const y = (containerHeight - project.height * newScale) / 2;
          setViewport({ x, y, zoom: newScale });
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [project.width, project.height, setViewport]);

  useEffect(() => {
    if (stageRef.current) {
      setStageRef(stageRef.current);
    }
  }, [stageRef, setStageRef]);


  const selectedLayer = project.layers.find(l => l.id === selectedLayerId);

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = stageRef.current;
    const oldScale = viewport.zoom;
    const mousePointTo = {
      x: stage.getPointerPosition().x / oldScale - stage.x() / oldScale,
      y: stage.getPointerPosition().y / oldScale - stage.y() / oldScale,
    };

    const newScale = e.evt.ctrlKey
      ? (e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy)
      : oldScale;

    const clampedScale = Math.max(0.1, Math.min(8, newScale));

    const newPos = e.evt.ctrlKey
      ? {
        x: -(mousePointTo.x - stage.getPointerPosition().x / clampedScale) * clampedScale,
        y: -(mousePointTo.y - stage.getPointerPosition().y / clampedScale) * clampedScale,
      }
      : {
        x: stage.x() - e.evt.deltaX,
        y: stage.y() - e.evt.deltaY,
      };

    setViewport({ x: newPos.x, y: newPos.y, zoom: clampedScale });
  };

  const handlePointerDown = (e: any) => {
    if (isSpacePressed) return;
    if (!selectedLayer || selectedLayer.type !== 'drawing') return;

    const pos = stageRef.current.getPointerPosition();
    const adjustedPos = {
      x: (pos.x - viewport.x) / viewport.zoom,
      y: (pos.y - viewport.y) / viewport.zoom,
    };

    if (activeTool === 'Brush') {
      setIsDrawing(true);
      const pressure = e.evt.pressure || 0.5;
      setCurrentStroke({
        id: `stroke-${Date.now()}`,
        points: [{ x: adjustedPos.x, y: adjustedPos.y, pressure }],
        color: color.foreground,
        size: brushSettings.size,
        opacity: brushSettings.opacity,
        hardness: brushSettings.hardness,
        blendMode: 'normal',
      });
    } else if (activeTool === 'Rectangle' || activeTool === 'Ellipse') {
      setIsDrawing(true);
      setStartPos(adjustedPos);
      setCurrentShape({
        id: `shape-${Date.now()}`,
        type: activeTool === 'Rectangle' ? 'rectangle' : 'ellipse',
        x: adjustedPos.x,
        y: adjustedPos.y,
        width: 0,
        height: 0,
        fill: color.foreground,
        stroke: color.foreground,
        strokeWidth: 2,
      });
    } else if (activeTool === 'Eraser') {
      // Erase logic: remove strokes that intersect with eraser
      if (selectedLayer.drawings) {
        const drawing = selectedLayer.drawings.find(d => d.frameNumber === currentFrame);
        if (drawing) {
          const eraserSize = brushSettings.size;
          const updatedStrokes = drawing.strokes.filter(stroke => {
            // Check if any point is within eraser radius
            const intersects = stroke.points.some(p => {
              const dist = Math.hypot(p.x - adjustedPos.x, p.y - adjustedPos.y);
              return dist < eraserSize;
            });
            return !intersects;
          });

          useStudioStore.setState(produce((state: any) => {
            const l = state.project.layers.find((layer: any) => layer.id === selectedLayerId);
            const d = l.drawings.find((draw: any) => draw.frameNumber === currentFrame);
            if (d) d.strokes = updatedStrokes;
          }));
        }
      }
    }
  };

  const handlePointerMove = (e: any) => {
    if (!isDrawing) return;

    const pos = stageRef.current.getPointerPosition();
    const adjustedPos = {
      x: (pos.x - viewport.x) / viewport.zoom,
      y: (pos.y - viewport.y) / viewport.zoom,
    };

    if (activeTool === 'Brush' && currentStroke) {
      const pressure = e.evt.pressure || 0.5;
      setCurrentStroke({
        ...currentStroke,
        points: [...currentStroke.points, { x: adjustedPos.x, y: adjustedPos.y, pressure }],
      });
    } else if ((activeTool === 'Rectangle' || activeTool === 'Ellipse') && currentShape) {
      setCurrentShape({
        ...currentShape,
        width: adjustedPos.x - startPos.x,
        height: adjustedPos.y - startPos.y,
      });
    }
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (activeTool === 'Brush' && currentStroke) {
      if (selectedLayerId) addStrokeToCurrentFrame(selectedLayerId, currentStroke);
      setCurrentStroke(null);
    } else if ((activeTool === 'Rectangle' || activeTool === 'Ellipse') && currentShape) {
      if (selectedLayerId) addShapeToCurrentFrame(selectedLayerId, currentShape);
      setCurrentShape(null);
    }
  };

  const renderOnionSkin = () => {
    if (!onionSkin.enabled || !selectedLayer || selectedLayer.type !== 'drawing' || !selectedLayer.drawings) return null;

    const ghosts: any[] = [];
    const drawings = selectedLayer.drawings;

    for (let i = 1; i <= onionSkin.before; i++) {
      const frameNum = currentFrame - i;
      if (frameNum >= 0) {
        const drawing = drawings.find(d => d.frameNumber === frameNum);
        if (drawing) {
          drawing.strokes.forEach(stroke => {
            ghosts.push(
              <Line
                key={`onion-before-${frameNum}-${stroke.id}`}
                points={stroke.points.flatMap(p => [p.x, p.y])}
                stroke="rgba(255, 0, 0, 0.2)"
                strokeWidth={stroke.size}
                tension={0.5}
                lineCap="round"
                lineJoin="round"
              />
            );
          });
        }
      }
    }

    for (let i = 1; i <= onionSkin.after; i++) {
      const frameNum = currentFrame + i;
      const drawing = drawings.find(d => d.frameNumber === frameNum);
      if (drawing) {
        drawing.strokes.forEach(stroke => {
          ghosts.push(
            <Line
              key={`onion-after-${frameNum}-${stroke.id}`}
              points={stroke.points.flatMap(p => [p.x, p.y])}
              stroke="rgba(0, 255, 0, 0.2)"
              strokeWidth={stroke.size}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
            />
          );
        });
      }
    }

    return ghosts;
  };

  const renderCheckerboard = () => {
    const size = 20;
    const cols = Math.ceil(project.width / size);
    const rows = Math.ceil(project.height / size);
    const rects = [];

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if ((i + j) % 2 === 0) {
          rects.push(
            <Rect
              key={`check-${i}-${j}`}
              x={i * size}
              y={j * size}
              width={size}
              height={size}
              fill="#222"
            />
          );
        }
      }
    }
    return rects;
  };

  const renderGrid = () => {
    if (!overlays.grid) return null;
    const size = 50;
    const lines = [];
    const cols = Math.ceil(project.width / size);
    const rows = Math.ceil(project.height / size);

    for (let i = 1; i < cols; i++) {
      lines.push(
        <Line
          key={`grid-v-${i}`}
          points={[i * size, 0, i * size, project.height]}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={1}
        />
      );
    }
    for (let j = 1; j < rows; j++) {
      lines.push(
        <Line
          key={`grid-h-${j}`}
          points={[0, j * size, project.width, j * size]}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={1}
        />
      );
    }
    return lines;
  };

  const renderRulers = () => {
    if (!overlays.rulers) return null;
    return (
      <Group>
        <Rect x={0} y={-20} width={project.width} height={20} fill="#222" opacity={0.8} />
        <Rect x={-20} y={0} width={20} height={project.height} fill="#222" opacity={0.8} />
      </Group>
    );
  };

  const renderSafeArea = () => {
    if (!overlays.safeArea) return null;
    const ax = project.width * 0.05;
    const ay = project.height * 0.05;
    const tx = project.width * 0.1;
    const ty = project.height * 0.1;

    return (
      <Group>
        <Rect x={ax} y={ay} width={project.width - ax * 2} height={project.height - ay * 2} stroke="rgba(0, 255, 255, 0.5)" strokeWidth={1} dash={[5, 5]} />
        <Rect x={tx} y={ty} width={project.width - tx * 2} height={project.height - ty * 2} stroke="rgba(255, 0, 0, 0.5)" strokeWidth={1} dash={[5, 5]} />
      </Group>
    );
  };

  return (
    <div className="w-full h-full relative">
      <div className="absolute top-2 left-1/2 transform -translate-x-1/2 flex gap-2 z-30">
        <button
          onClick={() => setOverlays({ grid: !overlays.grid })}
          className={`text-xs px-2 py-1 rounded transition-colors ${overlays.grid ? 'bg-[var(--gold)] text-black' : 'bg-[#222] hover:bg-[#333]'}`}
        >
          Grid
        </button>
        <button
          onClick={() => setOverlays({ rulers: !overlays.rulers })}
          className={`text-xs px-2 py-1 rounded transition-colors ${overlays.rulers ? 'bg-[var(--gold)] text-black' : 'bg-[#222] hover:bg-[#333]'}`}
        >
          Rulers
        </button>
        <button
          onClick={() => setOverlays({ safeArea: !overlays.safeArea })}
          className={`text-xs px-2 py-1 rounded transition-colors ${overlays.safeArea ? 'bg-[var(--gold)] text-black' : 'bg-[#222] hover:bg-[#333]'}`}
        >
          Safe Area
        </button>
      </div>

      <Stage
        ref={stageRef}
        width={window.innerWidth - 540}
        height={window.innerHeight - 340}
        x={viewport.x}
        y={viewport.y}
        scaleX={viewport.zoom}
        scaleY={viewport.zoom}
        draggable={isSpacePressed}
        onDragEnd={(e) => {
          setViewport({ x: e.target.x(), y: e.target.y() });
        }}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <Layer>
          <Rect x={0} y={0} width={project.width} height={project.height} fill="#151515" />
          {renderCheckerboard()}
        </Layer>

        <Layer>
          <Rect
            x={0}
            y={0}
            width={project.width}
            height={project.height}
            stroke="rgba(212,175,55,0.3)"
            strokeWidth={2}
          />
        </Layer>

        <Layer>{renderOnionSkin()}</Layer>

        <Layer>
          {project.layers.map(layer => {
            if (!layer.visible) return null;
            if (layer.type === 'drawing' && layer.drawings) {
              const drawing = layer.drawings.find(d => d.frameNumber === currentFrame);
              return (
                <Group
                  key={layer.id}
                  opacity={layer.opacity}
                  globalCompositeOperation={(layer.blendMode === 'normal' ? 'source-over' : layer.blendMode) as any}
                >
                  {/* Render Strokes */}
                  {drawing?.strokes.map(stroke => (
                    <Line
                      key={stroke.id}
                      points={stroke.points.flatMap(p => [p.x, p.y])}
                      stroke={stroke.color}
                      strokeWidth={stroke.size}
                      tension={0.5}
                      lineCap="round"
                      lineJoin="round"
                    />
                  ))}
                  {/* Render Shapes */}
                  {drawing?.shapes?.map(shape => {
                    if (shape.type === 'rectangle') {
                      return (
                        <Rect
                          key={shape.id}
                          x={shape.x}
                          y={shape.y}
                          width={shape.width}
                          height={shape.height}
                          fill={shape.fill}
                          stroke={shape.stroke}
                          strokeWidth={shape.strokeWidth}
                        />
                      );
                    } else if (shape.type === 'ellipse') {
                      return (
                        <Circle
                          key={shape.id}
                          x={shape.x + shape.width / 2}
                          y={shape.y + shape.height / 2}
                          radius={Math.max(Math.abs(shape.width), Math.abs(shape.height)) / 2}
                          fill={shape.fill}
                          stroke={shape.stroke}
                          strokeWidth={shape.strokeWidth}
                        />
                      );
                    }
                    return null;
                  })}
                </Group>
              );
            }
            return null;
          })}

          {/* Current drawing stroke */}
          {currentStroke && (
            <Line
              points={currentStroke.points.flatMap(p => [p.x, p.y])}
              stroke={currentStroke.color}
              strokeWidth={currentStroke.size}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
            />
          )}

          {/* Current Shape */}
          {currentShape && (
            currentShape.type === 'rectangle' ? (
              <Rect
                x={currentShape.x}
                y={currentShape.y}
                width={currentShape.width}
                height={currentShape.height}
                fill={currentShape.fill}
                stroke={currentShape.stroke}
                strokeWidth={currentShape.strokeWidth}
              />
            ) : (
              <Circle
                x={currentShape.x + currentShape.width / 2}
                y={currentShape.y + currentShape.height / 2}
                radius={Math.max(Math.abs(currentShape.width), Math.abs(currentShape.height)) / 2}
                fill={currentShape.fill}
                stroke={currentShape.stroke}
                strokeWidth={currentShape.strokeWidth}
              />
            )
          )}
        </Layer>

        <Layer>
          {renderGrid()}
          {renderRulers()}
          {renderSafeArea()}
        </Layer>
      </Stage>
    </div>
  );
}

'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Rect, Line, Circle, Group, Text } from 'react-konva';
import { useStudioStore, Stroke, Shape, selectActiveScene, selectSceneLayers } from './store';
import { produce } from 'immer';
import { interpolateKeyframes } from './interpolate';

const PRESETS = {
  Web: ['1920x1080', '1280x720', '1024x768'],
  Social: ['1080x1080', '1080x1920', '1200x675'],
  Mobile: ['375x812', '390x844', '360x800'],
  Film: ['1920x1080', '2560x1440', '3840x2160', '4096x2304'],
};

export default function CanvasEngine() {
  const scene = useStudioStore(selectActiveScene);
  const layers = useStudioStore(selectSceneLayers);
  const currentFrame = useStudioStore((s) => s.currentFrame);
  const viewport = useStudioStore((s) => s.viewport);
  const setViewport = useStudioStore((s) => s.setViewport);
  const activeTool = useStudioStore((s) => s.activeTool);
  const selectedLayerId = useStudioStore((s) => s.selectedLayerId);
  const color = useStudioStore((s) => s.color);
  const setColor = useStudioStore((s) => s.setColor);
  const brushSettings = useStudioStore((s) => s.brushSettings);
  const shapeSettings = useStudioStore((s) => s.shapeSettings);
  const opacity = useStudioStore((s) => s.opacity);
  const addStrokeToCurrentFrame = useStudioStore((s) => s.addStrokeToCurrentFrame);
  const addShapeToCurrentFrame = useStudioStore((s) => s.addShapeToCurrentFrame);
  const onionSkin = useStudioStore((s) => s.onionSkin);
  const overlays = useStudioStore((s) => s.overlays);
  const setOverlays = useStudioStore((s) => s.setOverlays);
  const setStageRef = useStudioStore((s) => s.setStageRef);
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const setProjectSize = useStudioStore((s) => s.setProjectSize);
  const canvasBackgroundMode = useStudioStore((s) => s.canvasBackgroundMode);
  const canvasBackgroundColor = useStudioStore((s) => s.canvasBackgroundColor);
  const setCanvasBackground = useStudioStore((s) => s.setCanvasBackground);

  const stageRef = useRef<any>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);
  const [currentShape, setCurrentShape] = useState<Shape | null>(null);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 1280, height: 720 });
  const [presetGroup, setPresetGroup] = useState<keyof typeof PRESETS>('Web');
  const [customW, setCustomW] = useState(String(scene.width));
  const [customH, setCustomH] = useState(String(scene.height));

  const fitToScreen = () => {
    const scaleX = stageSize.width / scene.width;
    const scaleY = stageSize.height / scene.height;
    const newScale = Math.min(scaleX, scaleY) * 0.92;
    const x = (stageSize.width - scene.width * newScale) / 2;
    const y = (stageSize.height - scene.height * newScale) / 2;
    setViewport({ x, y, zoom: Math.max(0.1, Math.min(8, newScale)) });
  };

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setStageSize({ width: Math.max(100, Math.floor(r.width)), height: Math.max(100, Math.floor(r.height - 42)) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    fitToScreen();
  }, [scene.width, scene.height]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(true);
        if (e.target === document.body) e.preventDefault();
      }
      if (e.shiftKey && e.key === '1') fitToScreen();
      if (e.ctrlKey && e.key === "'") setOverlays({ grid: !overlays.grid });
      if (e.ctrlKey && e.key.toLowerCase() === 'r') setOverlays({ rulers: !overlays.rulers });
      if (e.ctrlKey && e.key === ';') setOverlays({ guides: !overlays.guides });
      if (e.ctrlKey && e.key === '0') setViewport({ zoom: 1 });
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsSpacePressed(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [overlays.grid, overlays.rulers, overlays.guides]);

  useEffect(() => {
    if (stageRef.current) setStageRef(stageRef.current);
  }, [setStageRef]);

  const selectedLayer = layers.find((l) => l.id === selectedLayerId);

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    const oldScale = viewport.zoom;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    if (e.evt.ctrlKey) {
      const scaleBy = 1.1;
      const mousePointTo = { x: (pointer.x - viewport.x) / oldScale, y: (pointer.y - viewport.y) / oldScale };
      const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
      const clampedScale = Math.max(0.1, Math.min(8, newScale));
      const newPos = { x: pointer.x - mousePointTo.x * clampedScale, y: pointer.y - mousePointTo.y * clampedScale };
      setViewport({ x: newPos.x, y: newPos.y, zoom: clampedScale });
      return;
    }

    setViewport({ x: viewport.x - e.evt.deltaX, y: viewport.y - e.evt.deltaY });
  };

  const getAdjustedPos = (pos: { x: number; y: number }) => ({ x: (pos.x - viewport.x) / viewport.zoom, y: (pos.y - viewport.y) / viewport.zoom });

  const handlePointerDown = (e: any) => {
    if (isSpacePressed || !selectedLayer || selectedLayer.locked || selectedLayer.type !== 'drawing') return;
    const pos = stageRef.current?.getPointerPosition();
    if (!pos) return;
    const adjustedPos = getAdjustedPos(pos);

    if (activeTool === 'Eyedropper') {
      setColor({ foreground: color.background });
      return;
    }

    if (activeTool === 'Brush' || activeTool === 'Ink' || activeTool === 'Pencil') {
      setIsDrawing(true);
      const pressure = e.evt.pressure || 0.5;
      setCurrentStroke({
        id: `stroke-${Date.now()}`,
        points: [{ x: adjustedPos.x, y: adjustedPos.y, pressure }],
        color: color.foreground,
        size: brushSettings.size,
        opacity: brushSettings.opacity * opacity,
        hardness: brushSettings.hardness,
        blendMode: brushSettings.blendMode,
      });
      return;
    }

    if (activeTool === 'Rectangle' || activeTool === 'Ellipse' || activeTool === 'Line' || activeTool === 'Polygon' || activeTool === 'Star') {
      setIsDrawing(true);
      setStartPos(adjustedPos);
      setCurrentShape({
        id: `shape-${Date.now()}`,
        type:
          activeTool === 'Rectangle'
            ? 'rectangle'
            : activeTool === 'Ellipse'
            ? 'ellipse'
            : activeTool === 'Line'
            ? 'line'
            : activeTool === 'Polygon'
            ? 'polygon'
            : 'star',
        x: adjustedPos.x,
        y: adjustedPos.y,
        width: 0,
        height: 0,
        fill: activeTool === 'Line' || shapeSettings.strokeOnly ? 'transparent' : color.foreground,
        stroke: color.foreground,
        strokeWidth: 2,
      });
      return;
    }

    if (activeTool === 'Eraser') {
      const eraserSize = brushSettings.size;
      useStudioStore.setState(produce((state: any) => {
        const sceneState = state.project.scenes.find((s: any) => s.id === state.project.activeSceneId);
        const layer = sceneState.layers.find((l: any) => l.id === state.selectedLayerId);
        const drawing = layer?.drawings?.find((d: any) => d.frameNumber === state.currentFrame);
        if (!drawing) return;
        drawing.strokes = drawing.strokes.filter((stroke: any) => !stroke.points.some((p: any) => Math.hypot(p.x - adjustedPos.x, p.y - adjustedPos.y) < eraserSize));
      }));
    }
  };

  const handlePointerMove = (e: any) => {
    if (!isDrawing) return;
    const pos = stageRef.current?.getPointerPosition();
    if (!pos) return;
    const adjustedPos = getAdjustedPos(pos);

    if (activeTool === 'Brush' && currentStroke) {
      const pressure = e.evt.pressure || 0.5;
      const stabilized = brushSettings.stabilizer / 100;
      const prev = currentStroke.points[currentStroke.points.length - 1];
      const x = prev ? prev.x + (adjustedPos.x - prev.x) * (1 - stabilized * 0.6) : adjustedPos.x;
      const y = prev ? prev.y + (adjustedPos.y - prev.y) * (1 - stabilized * 0.6) : adjustedPos.y;
      setCurrentStroke({ ...currentStroke, points: [...currentStroke.points, { x, y, pressure }] });
      return;
    }

    if (currentShape) setCurrentShape({ ...currentShape, width: adjustedPos.x - startPos.x, height: adjustedPos.y - startPos.y });
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (activeTool === 'Brush' && currentStroke && selectedLayerId) {
      addStrokeToCurrentFrame(selectedLayerId, currentStroke);
      setCurrentStroke(null);
      return;
    }
    if (currentShape && selectedLayerId) {
      addShapeToCurrentFrame(selectedLayerId, currentShape);
      setCurrentShape(null);
    }
  };

  const renderCheckerboard = () => {
    const size = 24;
    const cols = Math.ceil(scene.width / size);
    const rows = Math.ceil(scene.height / size);
    const rects = [];
    for (let i = 0; i < cols; i += 1) {
      for (let j = 0; j < rows; j += 1) if ((i + j) % 2 === 0) rects.push(<Rect key={`check-${i}-${j}`} x={i * size} y={j * size} width={size} height={size} fill="#222" />);
    }
    return rects;
  };

  const renderOnionSkin = () => {
    if (!overlays.onionSkin || !onionSkin.enabled || !selectedLayer || selectedLayer.type !== 'drawing' || !selectedLayer.drawings) return null;
    const ghosts: any[] = [];
    for (let i = 1; i <= onionSkin.before; i += 1) {
      const d = selectedLayer.drawings.find((f) => f.frameNumber === currentFrame - i);
      d?.strokes.forEach((s) => ghosts.push(<Line key={`onion-before-${d.frameNumber}-${s.id}`} points={s.points.flatMap((p) => [p.x, p.y])} stroke={`rgba(255,0,0,${onionSkin.maxOpacity ? 0.6 : onionSkin.opacity})`} strokeWidth={s.size} lineCap="round" lineJoin="round" tension={0.45} />));
    }
    for (let i = 1; i <= onionSkin.after; i += 1) {
      const d = selectedLayer.drawings.find((f) => f.frameNumber === currentFrame + i);
      d?.strokes.forEach((s) => ghosts.push(<Line key={`onion-after-${d.frameNumber}-${s.id}`} points={s.points.flatMap((p) => [p.x, p.y])} stroke={`rgba(0,255,0,${onionSkin.maxOpacity ? 0.6 : onionSkin.opacity})`} strokeWidth={s.size} lineCap="round" lineJoin="round" tension={0.45} />));
    }
    return ghosts;
  };

  const artboardFill = canvasBackgroundMode === 'transparent' ? 'rgba(255,255,255,0.95)' : canvasBackgroundMode === 'white' ? '#ffffff' : canvasBackgroundColor;
  const renderParticles = () => {
    const nodes: React.ReactNode[] = [];
    scene.layers.forEach((layer) => {
      if (!layer.visible || layer.type !== 'particle' || !layer.particleConfig) return;
      const cfg: any = layer.particleConfig;
      const count = Math.min(cfg.maxParticles ?? 400, Math.max(0, Math.floor((cfg.rate ?? 100) / 4)));
      for (let i = 0; i < count; i += 1) {
        const seed = i * 92821.13 + currentFrame * 0.57;
        const life = ((currentFrame + i * 7) % Math.max(1, Math.floor((cfg.lifetimeMax ?? 2) * scene.fps))) / Math.max(1, Math.floor((cfg.lifetimeMax ?? 2) * scene.fps));
        const baseX = ((Math.sin(seed) * 0.5 + 0.5) * scene.width);
        const baseY = ((Math.cos(seed * 1.3) * 0.5 + 0.5) * scene.height);
        const driftX = (cfg.startSpeed ?? 120) * 0.02 * life * Math.cos(seed * 0.2);
        const driftY = (cfg.gravityY ?? 40) * 0.02 * life + (cfg.startSpeed ?? 120) * 0.02 * life * Math.sin(seed * 0.2);
        const size = Math.max(1, (cfg.startSize ?? 6) * (1 - life * 0.7));
        nodes.push(<Circle key={`particle-${layer.id}-${i}`} x={baseX + driftX} y={baseY + driftY} radius={size} fill={layer.color} opacity={0.55} />);
      }
    });
    return nodes;
  };
  const renderMotionPaths = () => {
    if (!overlays.motionPaths) return null;
    const paths: React.ReactNode[] = [];
    const maxFrame = Math.max(1, scene.duration * scene.fps);
    scene.layers.forEach((layer) => {
      const xKf = layer.keyframes.x;
      const yKf = layer.keyframes.y;
      if (!xKf?.length || !yKf?.length) return;
      const points: number[] = [];
      for (let f = 0; f <= maxFrame; f += Math.max(1, Math.floor(scene.fps / 6))) {
        const x = interpolateKeyframes(xKf, f, 0);
        const y = interpolateKeyframes(yKf, f, 0);
        points.push(x, y);
      }
      paths.push(<Line key={`path-${layer.id}`} points={points} stroke={layer.color} strokeWidth={1.5} dash={[6, 4]} opacity={0.8} />);
      points.forEach((_, i) => {
        if (i % 2 === 0) {
          const px = points[i];
          const py = points[i + 1];
          paths.push(<Circle key={`path-dot-${layer.id}-${i}`} x={px} y={py} radius={2} fill={layer.color} />);
        }
      });
    });
    return paths;
  };

  return (
    <div ref={wrapperRef} className="w-full h-full relative bg-[#181818]">
      <div className="h-[42px] border-b border-[#2a2a2a] px-2 flex items-center gap-2 bg-[#121212]">
        <select value={presetGroup} onChange={(e) => setPresetGroup(e.target.value as keyof typeof PRESETS)} className="h-7 text-[11px] bg-[#0b0b0b] border border-[#2d2d2d] rounded px-2 text-[#ddd]">
          {Object.keys(PRESETS).map((k) => <option key={k}>{k}</option>)}
        </select>
        <select onChange={(e) => {
          const [w,h] = e.target.value.split('x').map(Number);
          if (w && h) {
            setProjectSize(w,h);
            setCustomW(String(w));
            setCustomH(String(h));
          }
        }} className="h-7 text-[11px] bg-[#0b0b0b] border border-[#2d2d2d] rounded px-2 text-[#ddd]">
          <option>Artboard Presets</option>
          {PRESETS[presetGroup].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>

        <input value={customW} onChange={(e)=>setCustomW(e.target.value)} className="w-16 h-7 text-[11px] bg-[#0b0b0b] border border-[#2d2d2d] rounded px-2 text-[#ddd]" />
        <span className="text-[#666] text-xs">x</span>
        <input value={customH} onChange={(e)=>setCustomH(e.target.value)} className="w-16 h-7 text-[11px] bg-[#0b0b0b] border border-[#2d2d2d] rounded px-2 text-[#ddd]" />
        <button onClick={() => { const w = parseInt(customW,10); const h = parseInt(customH,10); if (w>0 && h>0) setProjectSize(w,h); }} className="h-7 px-2 text-[11px] rounded bg-[#222] text-[#ddd] border border-[#333]">Apply</button>

        <button onClick={fitToScreen} className="h-7 px-2 text-[11px] rounded bg-[#222] text-[#ddd] border border-[#333]">Fit (Shift+1)</button>
        <button onClick={() => setViewport({ zoom: 1 })} className="h-7 px-2 text-[11px] rounded bg-[#222] text-[#ddd] border border-[#333]">100%</button>

        <div className="ml-auto flex items-center gap-1">
          {['grid','rulers','guides','safeArea','onionSkin','motionPaths','layerOutlines','fpsCounter'].map((key) => (
            <button key={key} onClick={() => setOverlays({ [key]: !(overlays as any)[key] } as any)} className={`h-7 px-2 text-[10px] rounded border ${(overlays as any)[key] ? 'bg-[var(--gold)] text-black border-[var(--gold)]' : 'bg-[#1b1b1b] text-[#bbb] border-[#333]'}`}>
              {key}
            </button>
          ))}
          <select value={canvasBackgroundMode} onChange={(e)=>setCanvasBackground(e.target.value as any)} className="h-7 text-[10px] bg-[#0b0b0b] border border-[#2d2d2d] rounded px-2 text-[#ddd]">
            <option value="transparent">Transparent</option>
            <option value="white">White</option>
            <option value="custom">Custom</option>
          </select>
          {canvasBackgroundMode === 'custom' && <input type="color" value={canvasBackgroundColor} onChange={(e)=>setCanvasBackground('custom', e.target.value)} className="h-7 w-8 p-0 border border-[#333] bg-transparent" />}
        </div>
      </div>

      <Stage ref={stageRef} width={stageSize.width} height={stageSize.height} onWheel={handleWheel} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} draggable={isSpacePressed} onDragEnd={(e) => setViewport({ x: e.target.x(), y: e.target.y() })}>
        <Layer><Rect x={0} y={0} width={stageSize.width} height={stageSize.height} fill="#141414" /></Layer>

        <Layer x={viewport.x} y={viewport.y} scaleX={viewport.zoom} scaleY={viewport.zoom}>
          <Group>
            <Rect x={0} y={0} width={scene.width} height={scene.height} fill="#151515" />
            {canvasBackgroundMode === 'transparent' && renderCheckerboard()}
            <Rect x={0} y={0} width={scene.width} height={scene.height} fill={artboardFill} shadowColor="#000" shadowBlur={40} shadowOpacity={0.25} />
          </Group>
        </Layer>

        <Layer x={viewport.x} y={viewport.y} scaleX={viewport.zoom} scaleY={viewport.zoom}>
          {renderOnionSkin()}

          {layers.map((layer) => {
            if (!layer.visible || layer.type !== 'drawing' || !layer.drawings) return null;
            const drawing = layer.drawings.find((d) => d.frameNumber === currentFrame);
            return (
              <Group key={layer.id} opacity={layer.opacity}>
                {drawing?.strokes.map((stroke) => <Line key={stroke.id} points={stroke.points.flatMap((p) => [p.x, p.y])} stroke={stroke.color} opacity={stroke.opacity} strokeWidth={stroke.size} tension={0.5} lineCap="round" lineJoin="round" globalCompositeOperation={(stroke.blendMode === 'normal' ? 'source-over' : stroke.blendMode) as any} />)}
                {drawing?.shapes?.map((shape) => {
                  if (shape.type === 'rectangle') return <Rect key={shape.id} x={shape.x} y={shape.y} width={shape.width} height={shape.height} fill={shape.fill} stroke={shape.stroke} strokeWidth={shape.strokeWidth} />;
                  if (shape.type === 'line') return <Line key={shape.id} points={[shape.x, shape.y, shape.x + shape.width, shape.y + shape.height]} stroke={shape.stroke} strokeWidth={shape.strokeWidth} />;
                  if (shape.type === 'polygon') {
                    const cx = shape.x + shape.width / 2;
                    const cy = shape.y + shape.height / 2;
                    const r = Math.max(Math.abs(shape.width), Math.abs(shape.height)) / 2;
                    const points = Array.from({ length: shapeSettings.polygonSides }).flatMap((_, i) => {
                      const a = (i / shapeSettings.polygonSides) * Math.PI * 2 - Math.PI / 2;
                      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
                    });
                    return <Line key={shape.id} points={points} closed fill={shape.fill} stroke={shape.stroke} strokeWidth={shape.strokeWidth} />;
                  }
                  if (shape.type === 'star') {
                    const cx = shape.x + shape.width / 2;
                    const cy = shape.y + shape.height / 2;
                    const outer = Math.max(Math.abs(shape.width), Math.abs(shape.height)) / 2;
                    const inner = outer * shapeSettings.starInnerRatio;
                    const points = Array.from({ length: shapeSettings.starPoints * 2 }).flatMap((_, i) => {
                      const isOuter = i % 2 === 0;
                      const a = (i / (shapeSettings.starPoints * 2)) * Math.PI * 2 - Math.PI / 2;
                      const r = isOuter ? outer : inner;
                      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
                    });
                    return <Line key={shape.id} points={points} closed fill={shape.fill} stroke={shape.stroke} strokeWidth={shape.strokeWidth} />;
                  }
                  return <Circle key={shape.id} x={shape.x + shape.width / 2} y={shape.y + shape.height / 2} radius={Math.max(Math.abs(shape.width), Math.abs(shape.height)) / 2} fill={shape.fill} stroke={shape.stroke} strokeWidth={shape.strokeWidth} />;
                })}
              </Group>
            );
          })}

          {currentStroke && <Line points={currentStroke.points.flatMap((p) => [p.x, p.y])} stroke={currentStroke.color} strokeWidth={currentStroke.size} tension={0.5} lineCap="round" lineJoin="round" />}
          {currentShape &&
            (currentShape.type === 'rectangle' ? (
              <Rect x={currentShape.x} y={currentShape.y} width={currentShape.width} height={currentShape.height} fill={currentShape.fill} stroke={currentShape.stroke} strokeWidth={currentShape.strokeWidth} />
            ) : currentShape.type === 'line' ? (
              <Line points={[currentShape.x, currentShape.y, currentShape.x + currentShape.width, currentShape.y + currentShape.height]} stroke={currentShape.stroke} strokeWidth={currentShape.strokeWidth} />
            ) : currentShape.type === 'polygon' ? (
              <Line
                points={Array.from({ length: shapeSettings.polygonSides }).flatMap((_, i) => {
                  const cx = currentShape.x + currentShape.width / 2;
                  const cy = currentShape.y + currentShape.height / 2;
                  const r = Math.max(Math.abs(currentShape.width), Math.abs(currentShape.height)) / 2;
                  const a = (i / shapeSettings.polygonSides) * Math.PI * 2 - Math.PI / 2;
                  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
                })}
                closed
                fill={currentShape.fill}
                stroke={currentShape.stroke}
                strokeWidth={currentShape.strokeWidth}
              />
            ) : currentShape.type === 'star' ? (
              <Line
                points={Array.from({ length: shapeSettings.starPoints * 2 }).flatMap((_, i) => {
                  const cx = currentShape.x + currentShape.width / 2;
                  const cy = currentShape.y + currentShape.height / 2;
                  const outer = Math.max(Math.abs(currentShape.width), Math.abs(currentShape.height)) / 2;
                  const inner = outer * shapeSettings.starInnerRatio;
                  const a = (i / (shapeSettings.starPoints * 2)) * Math.PI * 2 - Math.PI / 2;
                  const r = i % 2 === 0 ? outer : inner;
                  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
                })}
                closed
                fill={currentShape.fill}
                stroke={currentShape.stroke}
                strokeWidth={currentShape.strokeWidth}
              />
            ) : (
              <Circle x={currentShape.x + currentShape.width / 2} y={currentShape.y + currentShape.height / 2} radius={Math.max(Math.abs(currentShape.width), Math.abs(currentShape.height)) / 2} fill={currentShape.fill} stroke={currentShape.stroke} strokeWidth={currentShape.strokeWidth} />
            ))}

          {overlays.grid && Array.from({ length: Math.ceil(scene.width / 50) }).map((_, i) => <Line key={`grid-v-${i}`} points={[i * 50, 0, i * 50, scene.height]} stroke="rgba(0,0,0,0.08)" strokeWidth={1} />)}
          {overlays.grid && Array.from({ length: Math.ceil(scene.height / 50) }).map((_, i) => <Line key={`grid-h-${i}`} points={[0, i * 50, scene.width, i * 50]} stroke="rgba(0,0,0,0.08)" strokeWidth={1} />)}
          {overlays.safeArea && <Group><Rect x={scene.width * 0.05} y={scene.height * 0.05} width={scene.width * 0.9} height={scene.height * 0.9} stroke="rgba(255,0,0,0.5)" dash={[6, 4]} /><Rect x={scene.width * 0.1} y={scene.height * 0.1} width={scene.width * 0.8} height={scene.height * 0.8} stroke="rgba(0,255,255,0.5)" dash={[6, 4]} /></Group>}
          {renderMotionPaths()}
          {renderParticles()}
        </Layer>

        <Layer>{overlays.fpsCounter && <Text x={12} y={12} text={`${scene.fps}fps ${isPlaying ? 'PLAY' : 'PAUSE'} | ${Math.round(viewport.zoom * 100)}%`} fill="#ffd700" fontSize={12} />}</Layer>
      </Stage>
      {layers
        .filter((l) => l.type === 'lottie' && l.visible && l.lottieUrl)
        .map((layer, index) => (
          <div
            key={`lottie-overlay-${layer.id}`}
            className="pointer-events-none absolute"
            style={{ left: 24 + index * 210, top: 70, width: 200, height: 200, opacity: layer.opacity }}
          >
            <div className="w-full h-full border border-[#444] bg-[#121212] rounded text-[10px] text-[#bbb] flex items-center justify-center text-center p-2">
              Lottie Layer Preview
            </div>
          </div>
        ))}
    </div>
  );
}

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from 'react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface InfiniteCanvasProps {
  children: React.ReactNode;
  initialScale?: number;
  deviceWidth?: number;
  deviceHeight?: number;
  onScaleChange?: (scale: number) => void;
}

export interface InfiniteCanvasHandle {
  resetView: () => void;
  fitToScreen: () => void;
  setScale: (scale: number) => void;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MIN_SCALE = 0.05;
const MAX_SCALE = 5;
const DEFAULT_SCALE = 0.8;
const ZOOM_SENSITIVITY = 0.003;
const GRID_SPACING = 20;
const ZOOM_INDICATOR_TIMEOUT_MS = 1200;

/** Clamp a number between min and max. */
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const InfiniteCanvas = forwardRef<InfiniteCanvasHandle, InfiniteCanvasProps>(
  function InfiniteCanvas(
    {
      children,
      initialScale = DEFAULT_SCALE,
      deviceWidth,
      deviceHeight,
      onScaleChange,
    },
    ref,
  ) {
    const containerRef = useRef<HTMLDivElement>(null);

    // ---- Core transform state ----
    const [scale, setScaleRaw] = useState(initialScale);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);

    // Spacebar-drag panning
    const [isSpacePressed, setIsSpacePressed] = useState(false);

    // Zoom indicator
    const [showZoomIndicator, setShowZoomIndicator] = useState(false);
    const zoomTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Track last mouse position for pan start
    const lastMouseRef = useRef({ x: 0, y: 0 });

    // ------------------------------------------------------------------
    // Scale setter that also notifies the parent
    // ------------------------------------------------------------------
    const setScale = useCallback(
      (next: number | ((prev: number) => number)) => {
        setScaleRaw((prev) => {
          const resolved = typeof next === 'function' ? next(prev) : next;
          const clamped = clamp(resolved, MIN_SCALE, MAX_SCALE);
          return clamped;
        });
      },
      [],
    );

    // Notify parent whenever scale changes
    useEffect(() => {
      onScaleChange?.(scale);
    }, [scale, onScaleChange]);

    // ------------------------------------------------------------------
    // Flash the zoom indicator
    // ------------------------------------------------------------------
    const flashZoomIndicator = useCallback(() => {
      setShowZoomIndicator(true);
      if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);
      zoomTimerRef.current = setTimeout(() => {
        setShowZoomIndicator(false);
      }, ZOOM_INDICATOR_TIMEOUT_MS);
    }, []);

    // Cleanup timer on unmount
    useEffect(() => {
      return () => {
        if (zoomTimerRef.current) clearTimeout(zoomTimerRef.current);
      };
    }, []);

    // ------------------------------------------------------------------
    // Imperative handle
    // ------------------------------------------------------------------
    const resetView = useCallback(() => {
      setPosition({ x: 0, y: 0 });
      setScale(initialScale);
      flashZoomIndicator();
    }, [initialScale, setScale, flashZoomIndicator]);

    const fitToScreen = useCallback(() => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const contentW = deviceWidth || 1440;
      const contentH = deviceHeight || 900;

      const padding = 64; // px breathing room
      const scaleX = (rect.width - padding * 2) / contentW;
      const scaleY = (rect.height - padding * 2) / contentH;
      const fitScale = clamp(Math.min(scaleX, scaleY), MIN_SCALE, MAX_SCALE);

      setPosition({ x: 0, y: 0 });
      setScale(fitScale);
      flashZoomIndicator();
    }, [deviceWidth, deviceHeight, setScale, flashZoomIndicator]);

    useImperativeHandle(
      ref,
      () => ({
        resetView,
        fitToScreen,
        setScale: (s: number) => {
          setScale(clamp(s, MIN_SCALE, MAX_SCALE));
          flashZoomIndicator();
        },
      }),
      [resetView, fitToScreen, setScale, flashZoomIndicator],
    );

    // ------------------------------------------------------------------
    // Keyboard: Space to pan
    // ------------------------------------------------------------------
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          (e.target instanceof HTMLElement && e.target.isContentEditable)
        ) {
          return;
        }
        if (e.code === 'Space' && !e.repeat) {
          e.preventDefault();
          setIsSpacePressed(true);
        }
      };

      const handleKeyUp = (e: KeyboardEvent) => {
        if (e.code === 'Space') {
          setIsSpacePressed(false);
          setIsPanning(false);
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
      };
    }, []);

    // ------------------------------------------------------------------
    // Mouse: pan via Space+drag or middle-click drag
    // ------------------------------------------------------------------
    const handleMouseDown = useCallback(
      (e: React.MouseEvent) => {
        // Middle click (button 1) or Space + Left click
        if (e.button === 1 || (e.button === 0 && isSpacePressed)) {
          e.preventDefault();
          setIsPanning(true);
          lastMouseRef.current = { x: e.clientX, y: e.clientY };
          document.body.style.cursor = 'grabbing';
        }
      },
      [isSpacePressed],
    );

    useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
        if (!isPanning) return;
        const dx = e.clientX - lastMouseRef.current.x;
        const dy = e.clientY - lastMouseRef.current.y;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
        setPosition((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
      };

      const handleMouseUp = () => {
        if (isPanning) {
          setIsPanning(false);
          document.body.style.cursor = '';
        }
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
      };
    }, [isPanning]);

    // ------------------------------------------------------------------
    // Double-click to reset view
    // ------------------------------------------------------------------
    const handleDoubleClick = useCallback(
      (e: React.MouseEvent) => {
        // Only on background, not on children
        if (e.target === containerRef.current || e.target === e.currentTarget) {
          resetView();
        }
      },
      [resetView],
    );

    // ------------------------------------------------------------------
    // Wheel: zoom toward cursor (Ctrl/Cmd) or pan
    // ------------------------------------------------------------------
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();

        if (e.ctrlKey || e.metaKey) {
          // --- Zoom toward cursor ---
          const rect = container.getBoundingClientRect();

          // Cursor position relative to the container center
          const cursorX = e.clientX - rect.left - rect.width / 2;
          const cursorY = e.clientY - rect.top - rect.height / 2;

          const delta = -e.deltaY * ZOOM_SENSITIVITY;

          setScaleRaw((prevScale) => {
            const newScale = clamp(prevScale * (1 + delta / prevScale * prevScale), MIN_SCALE, MAX_SCALE);
            const factor = newScale / prevScale;

            // Adjust position so the point under the cursor stays fixed
            setPosition((prev) => ({
              x: cursorX - factor * (cursorX - prev.x),
              y: cursorY - factor * (cursorY - prev.y),
            }));

            return newScale;
          });

          flashZoomIndicator();
        } else {
          // Pan
          setPosition((prev) => ({
            x: prev.x - e.deltaX,
            y: prev.y - e.deltaY,
          }));
        }
      };

      container.addEventListener('wheel', handleWheel, { passive: false });
      return () => {
        container.removeEventListener('wheel', handleWheel);
      };
    }, [flashZoomIndicator, onScaleChange]);

    // ------------------------------------------------------------------
    // Derived values
    // ------------------------------------------------------------------
    const zoomPercent = Math.round(scale * 100);
    const gridSize = GRID_SPACING * scale;

    // Mini-map geometry
    const miniMapSize = { w: 120, h: 80 };
    const worldExtent = 4000; // how many px of world the minimap represents
    const vpW = containerRef.current
      ? (containerRef.current.clientWidth / scale / worldExtent) * miniMapSize.w
      : 30;
    const vpH = containerRef.current
      ? (containerRef.current.clientHeight / scale / worldExtent) * miniMapSize.h
      : 20;
    const vpX = miniMapSize.w / 2 - vpW / 2 - (position.x / scale / worldExtent) * miniMapSize.w;
    const vpY = miniMapSize.h / 2 - vpH / 2 - (position.y / scale / worldExtent) * miniMapSize.h;

    // ------------------------------------------------------------------
    // Render
    // ------------------------------------------------------------------
    return (
      <div
        ref={containerRef}
        className="relative w-full h-full overflow-hidden bg-[var(--dark,#0a0a0a)] select-none"
        style={{
          cursor: isSpacePressed
            ? isPanning
              ? 'grabbing'
              : 'grab'
            : 'default',
        }}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
      >
        {/* ---- Grid dot background ---- */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: 0.12,
            backgroundImage:
              'radial-gradient(circle, rgba(255,255,255,0.45) 0.8px, transparent 0.8px)',
            backgroundSize: `${gridSize}px ${gridSize}px`,
            backgroundPosition: `${position.x % gridSize}px ${position.y % gridSize}px`,
          }}
        />

        {/* ---- Transform layer ---- */}
        <div
          className="absolute top-1/2 left-1/2 origin-center"
          style={{
            transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px)) scale(${scale})`,
            willChange: 'transform',
          }}
        >
          {/* Optional artboard outline */}
          {deviceWidth && deviceHeight && (
            <div
              className="absolute pointer-events-none rounded-sm"
              style={{
                width: deviceWidth,
                height: deviceHeight,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                boxShadow:
                  '0 0 0 1px rgba(255,255,255,0.06), 0 0 60px 0 rgba(0,0,0,0.5)',
              }}
            />
          )}

          <div className="flex items-center justify-center">
            {children}
          </div>
        </div>

        {/* ---- Zoom percentage indicator ---- */}
        <div
          className="absolute left-1/2 top-6 -translate-x-1/2 pointer-events-none transition-all duration-300"
          style={{
            opacity: showZoomIndicator ? 1 : 0,
            transform: `translateX(-50%) translateY(${showZoomIndicator ? 0 : -8}px)`,
          }}
        >
          <div className="px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-white/80 text-xs font-medium tabular-nums shadow-lg">
            {zoomPercent}%
          </div>
        </div>

        {/* ---- Mini-map ---- */}
        <div
          className="absolute bottom-4 right-4 rounded-md overflow-hidden border border-white/10 bg-black/50 backdrop-blur-sm pointer-events-none shadow-xl"
          style={{ width: miniMapSize.w, height: miniMapSize.h }}
        >
          {/* Viewport rectangle */}
          <div
            className="absolute border border-blue-400/60 bg-blue-400/10 rounded-[1px]"
            style={{
              width: Math.max(4, Math.min(vpW, miniMapSize.w)),
              height: Math.max(3, Math.min(vpH, miniMapSize.h)),
              left: clamp(vpX, 0, miniMapSize.w - 4),
              top: clamp(vpY, 0, miniMapSize.h - 3),
              transition: 'all 120ms ease-out',
            }}
          />
          {/* Center crosshair */}
          <div className="absolute top-1/2 left-1/2 w-1 h-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20" />
        </div>
      </div>
    );
  },
);

InfiniteCanvas.displayName = 'InfiniteCanvas';

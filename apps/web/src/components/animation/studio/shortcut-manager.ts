import { useEffect, useRef } from 'react';
import { create } from 'zustand';
import { useStudioStore } from './store';

export interface ShortcutDefinition {
  id: string;
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  description: string;
  context: 'global' | 'Draw' | 'Animate' | 'Rig' | 'Effects' | 'Motion' | 'Render' | 'Sound' | 'Graph';
}

interface ShortcutStore {
  registry: Record<string, ShortcutDefinition>;
  register: (shortcut: ShortcutDefinition) => void;
  unregister: (id: string) => void;
}

export const useShortcutStore = create<ShortcutStore>((set) => ({
  registry: {},
  register: (shortcut) => set((state) => ({ registry: { ...state.registry, [shortcut.id]: shortcut } })),
  unregister: (id) => set((state) => {
    const next = { ...state.registry };
    delete next[id];
    return { registry: next };
  }),
}));

interface UseShortcutProps extends Omit<ShortcutDefinition, 'id'> {
  id: string;
  action: (e: KeyboardEvent) => void;
}

export function useShortcut({ id, key, ctrlKey, shiftKey, altKey, metaKey, description, context = 'global', action }: UseShortcutProps) {
  const register = useShortcutStore((state) => state.register);
  const unregister = useShortcutStore((state) => state.unregister);
  const actionRef = useRef(action);

  useEffect(() => {
    actionRef.current = action;
  }, [action]);

  useEffect(() => {
    register({ id, key, ctrlKey, shiftKey, altKey, metaKey, description, context });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;

      const state = useStudioStore.getState();
      if (context !== 'global' && state.activeTab !== context) return;

      if (
        e.key.toLowerCase() === key.toLowerCase() &&
        !!e.ctrlKey === !!ctrlKey &&
        !!e.shiftKey === !!shiftKey &&
        !!e.altKey === !!altKey &&
        !!e.metaKey === !!metaKey
      ) {
        e.preventDefault();
        actionRef.current(e);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      unregister(id);
    };
  }, [id, key, ctrlKey, shiftKey, altKey, metaKey, description, context, register, unregister]);
}

export function useGlobalShortcuts() {
  useShortcut({
    id: 'playback-play-pause',
    key: ' ',
    description: 'Play/Pause Animation',
    context: 'global',
    action: () => {
      const state = useStudioStore.getState();
      useStudioStore.setState({ isPlaying: !state.isPlaying });
    },
  });

  useShortcut({
    id: 'playback-prev-frame',
    key: 'ArrowLeft',
    description: 'Previous Frame',
    context: 'global',
    action: () => {
      const state = useStudioStore.getState();
      useStudioStore.setState({ currentFrame: Math.max(0, state.currentFrame - 1) });
    },
  });

  useShortcut({
    id: 'playback-next-frame',
    key: 'ArrowRight',
    description: 'Next Frame',
    context: 'global',
    action: () => {
      const state = useStudioStore.getState();
      const activeScene = state.project.scenes.find((s) => s.id === state.project.activeSceneId) ?? state.project.scenes[0];
      const totalFrames = activeScene.duration * activeScene.fps;
      useStudioStore.setState({ currentFrame: Math.min(totalFrames, state.currentFrame + 1) });
    },
  });

  useShortcut({ id: 'tool-transform', key: 'v', description: 'Transform Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Transform' }) });
  useShortcut({ id: 'tool-brush', key: 'b', description: 'Brush Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Brush' }) });
  useShortcut({ id: 'tool-pen', key: 'p', description: 'Pen Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Pen' }) });
  useShortcut({ id: 'tool-ink', key: 'i', description: 'Ink Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Ink' }) });
  useShortcut({ id: 'tool-eraser', key: 'e', description: 'Eraser Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Eraser' }) });
  useShortcut({ id: 'tool-line', key: 'l', description: 'Line Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Line' }) });
  useShortcut({ id: 'tool-rectangle', key: 'r', description: 'Rectangle Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Rectangle' }) });
  useShortcut({ id: 'tool-ellipse', key: 'o', description: 'Ellipse Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Ellipse' }) });
  useShortcut({ id: 'tool-polygon', key: 'g', description: 'Polygon Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Polygon' }) });
  useShortcut({ id: 'tool-bucket', key: 'k', description: 'Paint Bucket Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'PaintBucket' }) });
  useShortcut({ id: 'tool-clone', key: 's', description: 'Rubber Stamp Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'RubberStamp' }) });
  useShortcut({ id: 'tool-text', key: 't', description: 'Text Tool', context: 'global', action: () => useStudioStore.setState({ activeTool: 'Text' }) });

  useShortcut({ id: 'color-reset', key: 'd', description: 'Reset colors', context: 'global', action: () => useStudioStore.getState().resetColors() });
  useShortcut({ id: 'color-swap', key: 'x', description: 'Swap colors', context: 'global', action: () => useStudioStore.getState().swapColors() });

  useShortcut({ id: 'overlay-grid', key: "'", ctrlKey: true, description: 'Toggle grid', context: 'global', action: () => {
    const state = useStudioStore.getState();
    state.setOverlays({ grid: !state.overlays.grid });
  } });

  useShortcut({ id: 'overlay-rulers', key: 'r', ctrlKey: true, description: 'Toggle rulers', context: 'global', action: () => {
    const state = useStudioStore.getState();
    state.setOverlays({ rulers: !state.overlays.rulers });
  } });

  useShortcut({ id: 'timeline-in-point', key: 'i', description: 'Set in point', context: 'global', action: () => {
    const state = useStudioStore.getState();
    state.setInPoint(state.currentFrame);
  } });

  useShortcut({ id: 'timeline-out-point', key: 'o', description: 'Set out point', context: 'global', action: () => {
    const state = useStudioStore.getState();
    state.setOutPoint(state.currentFrame);
  } });

  useShortcut({ id: 'timeline-marker', key: 'k', description: 'Add marker', context: 'global', action: () => {
    const state = useStudioStore.getState();
    state.addMarker(state.currentFrame);
  } });

  useShortcut({ id: 'ai-prompt-open', key: 'k', ctrlKey: true, description: 'Open AI prompt', context: 'global', action: () => {
    useStudioStore.getState().toggleAiPrompt(true);
  } });

  useShortcut({ id: 'frame-comment', key: 'c', description: 'Add frame comment', context: 'global', action: () => {
    const state = useStudioStore.getState();
    const message = window.prompt(`Comment for frame ${state.currentFrame}`);
    if (!message || !message.trim()) return;
    state.addFrameCommentLocal({ frame: state.currentFrame, message: message.trim() });
  } });

  useShortcut({ id: 'timeline-delete-keyframes', key: 'Delete', description: 'Delete selected keyframes', context: 'global', action: () => {
    useStudioStore.getState().deleteSelectedKeyframes();
  } });

  useShortcut({ id: 'timeline-copy-keyframes', key: 'c', ctrlKey: true, description: 'Copy keyframes', context: 'global', action: () => {
    useStudioStore.getState().copySelectedKeyframes();
  } });

  useShortcut({ id: 'timeline-paste-keyframes', key: 'v', ctrlKey: true, description: 'Paste keyframes', context: 'global', action: () => {
    const state = useStudioStore.getState();
    state.pasteKeyframesAt(state.currentFrame);
  } });

  useShortcut({ id: 'timeline-move-keyframes-left', key: 'g', altKey: true, description: 'Move keyframes left', context: 'global', action: () => {
    useStudioStore.getState().moveSelectedKeyframes(-1);
  } });

  useShortcut({ id: 'timeline-move-keyframes-right', key: 's', altKey: true, description: 'Move keyframes right', context: 'global', action: () => {
    useStudioStore.getState().moveSelectedKeyframes(1);
  } });
}

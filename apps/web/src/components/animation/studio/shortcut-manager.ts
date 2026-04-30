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
  register: (shortcut) => set((state) => {
    const conflict = Object.values(state.registry).find(s => 
      s.id !== shortcut.id && 
      s.key.toLowerCase() === shortcut.key.toLowerCase() && 
      !!s.ctrlKey === !!shortcut.ctrlKey && 
      !!s.shiftKey === !!shortcut.shiftKey && 
      !!s.altKey === !!shortcut.altKey && 
      (s.context === shortcut.context || s.context === 'global' || shortcut.context === 'global')
    );
    if (conflict) {
      console.warn(`[Shortcut Manager] Conflict detected: '${shortcut.id}' conflicts with '${conflict.id}' (${shortcut.key})`);
    }
    return { registry: { ...state.registry, [shortcut.id]: shortcut } };
  }),
  unregister: (id) => set((state) => {
    const newRegistry = { ...state.registry };
    delete newRegistry[id];
    return { registry: newRegistry };
  })
}));

interface UseShortcutProps extends Omit<ShortcutDefinition, 'id'> {
  id: string;
  action: (e: KeyboardEvent) => void;
}

export function useShortcut({ id, key, ctrlKey, shiftKey, altKey, metaKey, description, context = 'global', action }: UseShortcutProps) {
  const register = useShortcutStore(state => state.register);
  const unregister = useShortcutStore(state => state.unregister);
  const actionRef = useRef(action);

  useEffect(() => {
    actionRef.current = action;
  }, [action]);

  useEffect(() => {
    register({ id, key, ctrlKey, shiftKey, altKey, metaKey, description, context });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }

      const state = useStudioStore.getState();
      
      if (context !== 'global' && state.activeTab !== context) {
        return;
      }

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
    }
  });

  useShortcut({
    id: 'playback-prev-frame',
    key: 'ArrowLeft',
    description: 'Previous Frame',
    context: 'global',
    action: () => {
      const state = useStudioStore.getState();
      useStudioStore.setState({ currentFrame: Math.max(0, state.currentFrame - 1) });
    }
  });

  useShortcut({
    id: 'playback-next-frame',
    key: 'ArrowRight',
    description: 'Next Frame',
    context: 'global',
    action: () => {
      const state = useStudioStore.getState();
      const totalFrames = state.project.duration * state.project.fps;
      useStudioStore.setState({ currentFrame: Math.min(totalFrames, state.currentFrame + 1) });
    }
  });

  useShortcut({
    id: 'tool-transform',
    key: 'v',
    description: 'Transform Tool',
    context: 'global',
    action: () => useStudioStore.setState({ activeTool: 'Transform' })
  });

  useShortcut({
    id: 'tool-brush',
    key: 'b',
    description: 'Brush Tool',
    context: 'global',
    action: () => useStudioStore.setState({ activeTool: 'Brush' })
  });

  useShortcut({
    id: 'tool-eraser',
    key: 'e',
    description: 'Eraser Tool',
    context: 'global',
    action: () => useStudioStore.setState({ activeTool: 'Eraser' })
  });

  useShortcut({
    id: 'tool-rectangle',
    key: 'r',
    description: 'Rectangle Tool',
    context: 'global',
    action: () => useStudioStore.setState({ activeTool: 'Rectangle' })
  });

  useShortcut({
    id: 'tool-ellipse',
    key: 'o',
    description: 'Ellipse Tool',
    context: 'global',
    action: () => useStudioStore.setState({ activeTool: 'Ellipse' })
  });

  useShortcut({
    id: 'tool-text',
    key: 't',
    description: 'Text Tool',
    context: 'global',
    action: () => useStudioStore.setState({ activeTool: 'Text' })
  });
}

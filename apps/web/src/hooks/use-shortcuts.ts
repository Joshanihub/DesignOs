'use client';

import { useEffect, useCallback } from 'react';

type ShortcutHandler = (e: KeyboardEvent) => void;

interface ShortcutMap {
  [key: string]: ShortcutHandler;
}

export function useShortcuts(shortcuts: ShortcutMap) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdKey = isMac ? event.metaKey : event.ctrlKey;
      
      // Determine key combination string
      let keyCombo = '';
      if (cmdKey) keyCombo += 'mod+';
      if (event.shiftKey) keyCombo += 'shift+';
      if (event.altKey) keyCombo += 'alt+';
      keyCombo += event.key.toLowerCase();

      if (shortcuts[keyCombo]) {
        event.preventDefault();
        shortcuts[keyCombo](event);
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

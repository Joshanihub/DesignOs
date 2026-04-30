'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useUnifiedAuth } from '@/hooks/use-unified-auth';

export type ShortcutCommand = 
  | 'open_search'
  | 'go_dashboard'
  | 'go_studio'
  | 'go_gallery'
  | 'go_settings'
  | 'new_project'
  | 'toggle_layers'
  | 'save_project'
  | 'open_help';

interface ShortcutMapping {
  keyCombo: string;
  command: ShortcutCommand;
  label: string;
  category: string;
}

interface ShortcutContextType {
  shortcuts: ShortcutMapping[];
  isLoading: boolean;
  registerShortcut: (mapping: ShortcutMapping) => void;
  getShortcutForKey: (keyCombo: string) => ShortcutMapping | undefined;
}

const defaultShortcuts: ShortcutMapping[] = [
  { keyCombo: 'mod+k', command: 'open_search', label: 'Open Search', category: 'General' },
  { keyCombo: 'g d', command: 'go_dashboard', label: 'Go to Dashboard', category: 'Navigation' },
  { keyCombo: 'g s', command: 'go_studio', label: 'Go to AI Studio', category: 'Navigation' },
  { keyCombo: 'g g', command: 'go_gallery', label: 'Go to Gallery', category: 'Navigation' },
  { keyCombo: 'g p', command: 'go_settings', label: 'Go to Profile', category: 'Navigation' },
  { keyCombo: 'n', command: 'new_project', label: 'New Project', category: 'Actions' },
  { keyCombo: 'l', command: 'toggle_layers', label: 'Toggle Layers', category: 'Editor' },
  { keyCombo: 'mod+s', command: 'save_project', label: 'Save Project', category: 'Editor' },
  { keyCombo: '?', command: 'open_help', label: 'Open Help', category: 'General' },
];

const ShortcutContext = createContext<ShortcutContextType | undefined>(undefined);

export function ShortcutProvider({ children }: { children: React.ReactNode }) {
  const [shortcuts, setShortcuts] = useState<ShortcutMapping[]>(defaultShortcuts);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useUnifiedAuth();

  // Load custom shortcuts if user is logged in
  useEffect(() => {
    async function loadShortcuts() {
      if (!user) return;
      setIsLoading(true);
      try {
        const response = await fetch('/api/shortcuts');
        if (response.ok) {
          const data = await response.json();
          if (data.shortcuts && data.shortcuts.length > 0) {
            // Merge custom shortcuts with defaults (custom overrides)
            const customMappings = data.shortcuts.map((s: any) => ({
              keyCombo: s.keyCombo,
              command: s.command as ShortcutCommand,
              label: s.label || '',
              category: s.category || 'Custom'
            }));
            
            setShortcuts(prev => {
              const merged = [...prev];
              customMappings.forEach((cm: ShortcutMapping) => {
                const idx = merged.findIndex(m => m.command === cm.command);
                if (idx > -1) merged[idx] = cm;
                else merged.push(cm);
              });
              return merged;
            });
          }
        }
      } catch (error) {
        console.error('Failed to load shortcuts:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadShortcuts();
  }, [user]);

  const registerShortcut = useCallback((mapping: ShortcutMapping) => {
    setShortcuts(prev => {
      const exists = prev.find(m => m.keyCombo === mapping.keyCombo);
      if (exists) return prev;
      return [...prev, mapping];
    });
  }, []);

  const getShortcutForKey = useCallback((keyCombo: string) => {
    return shortcuts.find(s => s.keyCombo === keyCombo);
  }, [shortcuts]);

  const value = useMemo(() => ({
    shortcuts,
    isLoading,
    registerShortcut,
    getShortcutForKey
  }), [shortcuts, isLoading, registerShortcut, getShortcutForKey]);

  return (
    <ShortcutContext.Provider value={value}>
      <ShortcutHandler />
      {children}
    </ShortcutContext.Provider>
  );
}

// Internal component to handle global keydown events
function ShortcutHandler() {
  const { getShortcutForKey } = useShortcutContext();
  const [keyBuffer, setKeyBuffer] = useState<string[]>([]);
  const bufferTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if in input, textarea, etc.
      if (
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        (document.activeElement instanceof HTMLElement && document.activeElement.isContentEditable)
      ) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const mod = isMac ? e.metaKey : e.ctrlKey;
      
      if (!e.key) return;
      let currentKey = e.key.toLowerCase();
      if (mod) currentKey = `mod+${currentKey}`;
      if (e.shiftKey && !currentKey.includes('mod+')) currentKey = `shift+${currentKey}`;
      if (e.altKey) currentKey = `alt+${currentKey}`;

      // Handle sequences (e.g. "g d")
      const newBuffer = [...keyBuffer, currentKey];
      const sequence = newBuffer.join(' ');
      
      const shortcut = getShortcutForKey(sequence) || getShortcutForKey(currentKey);

      if (shortcut) {
        e.preventDefault();
        setKeyBuffer([]);
        if (bufferTimeoutRef.current) clearTimeout(bufferTimeoutRef.current);
        
        // Dispatch custom event for the command
        window.dispatchEvent(new CustomEvent(`designos-command:${shortcut.command}`, { 
          detail: { originalEvent: e } 
        }));
      } else {
        // If it's a prefix of a possible longer sequence, buffer it
        setKeyBuffer(newBuffer);
        
        if (bufferTimeoutRef.current) clearTimeout(bufferTimeoutRef.current);
        bufferTimeoutRef.current = setTimeout(() => {
          setKeyBuffer([]);
        }, 1000); // 1s buffer timeout
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [getShortcutForKey, keyBuffer]);

  return null;
}

import { useRef } from 'react';

export function useShortcutContext() {
  const context = useContext(ShortcutContext);
  if (!context) {
    throw new Error('useShortcutContext must be used within a ShortcutProvider');
  }
  return context;
}

/**
 * Hook to subscribe to a shortcut command
 */
export function useShortcut(command: ShortcutCommand, callback: (e: CustomEvent) => void) {
  useEffect(() => {
    const handler = (e: Event) => callback(e as CustomEvent);
    window.addEventListener(`designos-command:${command}`, handler);
    return () => window.removeEventListener(`designos-command:${command}`, handler);
  }, [command, callback]);
}

'use client';

import React, { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { 
  Search, 
  Layout, 
  Settings, 
  User, 
  Plus, 
  HelpCircle, 
  Zap, 
  Shield, 
  LogOut,
  Folder,
  Layers,
  Palette,
  Video,
  Camera
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useShortcut } from '@/components/providers/shortcut-provider';
import { cn } from '@/lib/utils';
import { useDebounce } from '@/hooks/use-debounce';
import { useFocusManagement } from '@/hooks/use-accessibility';
import { getProjectEditorPath } from '@/lib/project-routing';

export function GlobalCommandPalette() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<{
    projects: any[];
    designs: any[];
    components: any[];
  }>({ projects: [], designs: [], components: [] });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const debouncedSearch = useDebounce(search, 300);
  const { containerRef } = useFocusManagement(open);

  // Handle command palette toggle via shortcut system
  useShortcut('open_search', () => setOpen((prev) => !prev));

  // Search effect
  useEffect(() => {
    if (!debouncedSearch) {
      setResults({ projects: [], designs: [], components: [] });
      return;
    }

    async function performSearch() {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(debouncedSearch)}`);
        if (response.ok) {
          const data = await response.json();
          setResults(data.results);
        }
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setLoading(false);
      }
    }

    performSearch();
  }, [debouncedSearch]);

  // Log usage on open
  useEffect(() => {
    if (open) {
      fetch('/api/activity', {
        method: 'POST',
        body: JSON.stringify({ action: 'OPEN_COMMAND_PALETTE', details: {} }),
      }).catch(() => {}); // Fire and forget
    }
  }, [open]);

  // Close on navigation
  const navigate = (path: string, itemType?: string, itemId?: string) => {
    setOpen(false);
    
    // Log selection
    if (itemType && itemId) {
      fetch('/api/activity', {
        method: 'POST',
        body: JSON.stringify({ action: 'SELECT_SEARCH_RESULT', details: { itemType, itemId } }),
      }).catch(() => {});
    }

    router.push(path);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[20vh] bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-[640px] px-4" ref={containerRef as any}>
        <Command
          className="relative overflow-hidden rounded-xl border border-gray-800 bg-[#0A0A0A] shadow-2xl shadow-gold/10"
          onKeyDown={(e: any) => {
            if (e.key === 'Escape') setOpen(false);
          }}
        >
          <div className="flex items-center border-b border-gray-800 px-4 py-4">
            <Search className="mr-3 h-5 w-5 text-gray-500" />
            <Command.Input
              autoFocus
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent text-lg text-white outline-none placeholder:text-gray-600"
              value={search}
              onValueChange={setSearch}
            />
            <div className="flex items-center gap-1 rounded border border-gray-800 bg-gray-900/50 px-1.5 py-0.5 text-[10px] font-medium text-gray-500">
              <span className="text-xs">ESC</span>
            </div>
          </div>

          <Command.List className="max-h-[400px] overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-gray-800">
            <Command.Empty className="flex h-20 items-center justify-center text-sm text-gray-500">
              {loading ? (
                <div className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-gold border-t-transparent" />
                  Searching DesignOS engine...
                </div>
              ) : (
                `No results found for "${search}"`
              )}
            </Command.Empty>

            {/* Dynamic Results */}
            {results.projects.length > 0 && (
              <Command.Group heading={<span className="px-2 text-xs font-semibold uppercase tracking-wider text-gold/60">My Projects</span>}>
                {results.projects.map((project) => (
                  <CommandItem 
                    key={project.id} 
                    onSelect={() => navigate(getProjectEditorPath(project), 'project', project.id)} 
                    icon={<Folder />}
                  >
                    <div className="flex flex-col">
                      <span>{project.name}</span>
                      <span className="text-[10px] text-gray-500">Last updated {new Date(project.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </CommandItem>
                ))}
              </Command.Group>
            )}

            {results.designs.length > 0 && (
              <Command.Group heading={<span className="mt-4 px-2 text-xs font-semibold uppercase tracking-wider text-gold/60">Gallery Inspiration</span>}>
                {results.designs.map((design) => (
                  <CommandItem 
                    key={design.id} 
                    onSelect={() => navigate(`/gallery/${design.id}`, 'design', design.id)} 
                    icon={<Palette />}
                  >
                    <span>{design.title}</span>
                  </CommandItem>
                ))}
              </Command.Group>
            )}

            {results.components.length > 0 && (
              <Command.Group heading={<span className="mt-4 px-2 text-xs font-semibold uppercase tracking-wider text-gold/60">Studio Templates</span>}>
                {results.components.map((component) => (
                  <CommandItem 
                    key={component.id} 
                    onSelect={() => navigate(`/ai-generator?template=${component.id}`, 'template', component.id)} 
                    icon={<Plus />}
                  >
                    <span>{component.name}</span>
                  </CommandItem>
                ))}
              </Command.Group>
            )}

            {/* Static Navigation (always available if search is empty) */}
            {!search && (
              <>
                <Command.Group heading={<span className="px-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Navigation</span>}>
                  <CommandItem onSelect={() => navigate('/dashboard')} icon={<Layout />}>
                    Dashboard
                  </CommandItem>
                  <CommandItem onSelect={() => navigate('/video-editor')} icon={<Video className="text-purple-400" />}>
                    Video Studio
                  </CommandItem>
                  <CommandItem onSelect={() => navigate('/photo-studio')} icon={<Camera className="text-blue-400" />}>
                    Photo Studio
                  </CommandItem>
                  <CommandItem onSelect={() => navigate('/infinite-canvas')} icon={<Zap className="text-gold" />}>
                    Launch Infinite Canvas
                  </CommandItem>
                  <CommandItem onSelect={() => navigate('/ai-generator')} icon={<Palette />}>
                    AI Studio
                  </CommandItem>
                  <CommandItem onSelect={() => navigate('/gallery')} icon={<Folder />}>
                    Design Gallery
                  </CommandItem>
                </Command.Group>

                <Command.Group heading={<span className="mt-4 px-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Account & Security</span>}>
                  <CommandItem onSelect={() => navigate('/settings/security')} icon={<Shield />}>
                    Security Settings
                  </CommandItem>
                  <CommandItem onSelect={() => navigate('/settings/profile')} icon={<User />}>
                    Profile Settings
                  </CommandItem>
                  <CommandItem onSelect={() => navigate('/settings/api-keys')} icon={<Zap />}>
                    API Key Manager
                  </CommandItem>
                </Command.Group>
              </>
            )}
          </Command.List>

          <div className="flex items-center justify-between border-t border-gray-800 bg-gray-900/20 px-4 py-3 text-xs text-gray-500">
            <div className="flex gap-4">
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-gray-700 bg-gray-800 px-1 font-sans text-[10px]">↑↓</kbd>
                to navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-gray-700 bg-gray-800 px-1 font-sans text-[10px]">enter</kbd>
                to select
              </span>
            </div>
            <span className="text-gold/50 font-medium tracking-tight">DesignOS Command Palette</span>
          </div>
        </Command>
      </div>
    </div>
  );
}

function CommandItem({ children, onSelect, icon }: { children: any; onSelect: () => void; icon: any }) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-300 transition-colors aria-selected:bg-gray-800/50 aria-selected:text-gold"
    >
      {React.isValidElement(icon) && React.cloneElement(icon as any, { 
        className: cn('h-4 w-4', (icon.props as any)?.className) 
      })}
      {children}
    </Command.Item>
  );
}

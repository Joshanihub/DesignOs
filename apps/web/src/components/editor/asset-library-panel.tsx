'use client';

import React, { useState } from 'react';
import { 
  Box, 
  Type, 
  Image as ImageIcon, 
  Layout,
  Search,
  Component,
  Smile
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

// Pre-defined SVG icons for the library
const ICONS = [
  { name: 'Star', type: 'svg', content: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
  { name: 'Heart', type: 'svg', content: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>' },
  { name: 'Triangle', type: 'svg', content: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/></svg>' },
  { name: 'Arrow Right', type: 'svg', content: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>' },
  { name: 'Check', type: 'svg', content: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>' },
  { name: 'Cross', type: 'svg', content: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' },
];

const COMPONENTS = [
  { name: 'Primary Button', type: 'component', subtype: 'button', color: '#c9a96e' },
  { name: 'Secondary Button', type: 'component', subtype: 'button', color: '#333333' },
  { name: 'Text Input', type: 'component', subtype: 'input' },
  { name: 'Card Base', type: 'component', subtype: 'card' },
  { name: 'Navbar Placeholder', type: 'component', subtype: 'navbar' },
];

interface AssetLibraryPanelProps {
  onAddAsset?: (asset: any) => void;
}

export function AssetLibraryPanel({ onAddAsset }: AssetLibraryPanelProps) {
  const [search, setSearch] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const url = event.target?.result as string;
      onAddAsset?.({ type: 'image', url, name: file.name });
    };
    reader.readAsDataURL(file);
  };

  const handleDragStart = (e: React.DragEvent, item: any) => {
    e.dataTransfer.setData('application/json', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const filteredIcons = ICONS.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));
  const filteredComponents = COMPONENTS.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full bg-[#0A0A0A] text-white">
      <div className="p-4 border-b border-white/5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search assets..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-black border border-white/10 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-[var(--gold)] text-white"
          />
        </div>
      </div>

      <Tabs defaultValue="components" className="flex-1 flex flex-col min-h-0">
        <TabsList className="w-full bg-transparent border-b border-white/5 rounded-none h-10 px-0">
          <TabsTrigger value="components" className="flex-1 text-[10px] uppercase tracking-wider font-bold data-[state=active]:text-[var(--gold)] data-[state=active]:border-b-2 data-[state=active]:border-[var(--gold)] rounded-none">Components</TabsTrigger>
          <TabsTrigger value="icons" className="flex-1 text-[10px] uppercase tracking-wider font-bold data-[state=active]:text-[var(--gold)] data-[state=active]:border-b-2 data-[state=active]:border-[var(--gold)] rounded-none">Icons</TabsTrigger>
          <TabsTrigger value="images" className="flex-1 text-[10px] uppercase tracking-wider font-bold data-[state=active]:text-[var(--gold)] data-[state=active]:border-b-2 data-[state=active]:border-[var(--gold)] rounded-none">Images</TabsTrigger>
        </TabsList>

        <TabsContent value="components" className="flex-1 overflow-y-auto p-4 m-0 space-y-4 scrollbar-thin">
          <div className="grid grid-cols-2 gap-3">
            {filteredComponents.map((comp, idx) => (
              <div 
                key={idx}
                draggable
                onDragStart={(e) => handleDragStart(e, comp)}
                onClick={() => onAddAsset?.(comp)}
                className="bg-black border border-white/10 hover:border-[var(--gold)] rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer active:scale-95 gap-3 transition-all group aspect-square shadow-lg hover:shadow-gold/5"
              >
                <Component className="w-8 h-8 text-gray-600 group-hover:text-[var(--gold)] transition-colors" />
                <span className="text-[10px] text-gray-400 font-medium text-center">{comp.name}</span>
              </div>
            ))}
            {filteredComponents.length === 0 && (
              <div className="col-span-2 text-center text-xs text-gray-600 py-8">No components found</div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="icons" className="flex-1 overflow-y-auto p-4 m-0 scrollbar-thin">
           <div className="grid grid-cols-3 gap-3">
            {filteredIcons.map((icon, idx) => (
              <div 
                key={idx}
                draggable
                onDragStart={(e) => handleDragStart(e, icon)}
                onClick={() => onAddAsset?.(icon)}
                className="bg-black border border-white/10 hover:border-[var(--gold)] rounded-lg p-3 flex flex-col items-center justify-center cursor-pointer active:scale-95 gap-2 transition-all group aspect-square shadow-lg hover:shadow-gold/5"
                title={icon.name}
              >
                <div 
                  className="w-6 h-6 text-gray-400 group-hover:text-[var(--gold)]"
                  dangerouslySetInnerHTML={{ __html: icon.content }}
                />
                <span className="text-[8px] text-gray-500 truncate w-full text-center">{icon.name}</span>
              </div>
            ))}
            {filteredIcons.length === 0 && (
              <div className="col-span-3 text-center text-xs text-gray-600 py-8">No icons found</div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="images" className="flex-1 overflow-y-auto p-4 m-0 space-y-4 scrollbar-thin">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-[var(--gold)] hover:bg-[var(--gold)]/5 transition-all cursor-pointer group"
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
            <ImageIcon className="w-8 h-8 text-gray-500 mb-3 group-hover:text-gold transition-colors" />
            <p className="text-xs text-gray-400 mb-1 group-hover:text-white transition-colors">Click to upload image</p>
            <p className="text-[10px] text-gray-600">Supports JPG, PNG, SVG</p>
          </div>
          
          <div className="pt-4 border-t border-white/5">
            <h4 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-3">Placeholders</h4>
            <div className="grid grid-cols-2 gap-3">
               {[1, 2, 3, 4].map(i => (
                 <div 
                   key={i}
                   draggable
                   onDragStart={(e) => handleDragStart(e, { type: 'image', url: `https://images.unsplash.com/photo-${1500000000000 + i}?auto=format&fit=crop&w=400&q=80` })}
                   onClick={() => onAddAsset?.({ type: 'image', url: `https://images.unsplash.com/photo-${1500000000000 + i}?auto=format&fit=crop&w=400&q=80` })}
                   className="relative aspect-video rounded-lg overflow-hidden border border-white/10 cursor-pointer hover:border-[var(--gold)] group active:scale-95 transition-all"
                 >
                   <img src={`https://images.unsplash.com/photo-${1500000000000 + i}?auto=format&fit=crop&w=400&q=80`} alt="Placeholder" className="w-full h-full object-cover" />
                   <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <span className="text-[10px] font-bold text-white uppercase tracking-wider">Add</span>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

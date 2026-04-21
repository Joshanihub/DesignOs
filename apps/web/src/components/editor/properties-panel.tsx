'use client';

import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Type, 
  Palette, 
  Move, 
  Maximize, 
  Layers as LayersIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  ChevronDown
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import * as fabric from 'fabric';

type FabricObject = fabric.Object & { id?: string; name?: string };

interface PropertiesPanelProps {
  selectedObject: FabricObject | null;
  onUpdate: (props: any) => void;
}

export function PropertiesPanel({ selectedObject, onUpdate }: PropertiesPanelProps) {
  const [props, setProps] = useState<any>({});

  useEffect(() => {
    if (selectedObject) {
      setProps({
        left: Math.round(selectedObject.left || 0),
        top: Math.round(selectedObject.top || 0),
        width: Math.round(selectedObject.width! * (selectedObject.scaleX || 1)),
        height: Math.round(selectedObject.height! * (selectedObject.scaleY || 1)),
        fill: typeof selectedObject.fill === 'string' ? selectedObject.fill : '#000000',
        stroke: selectedObject.stroke || '#000000',
        strokeWidth: selectedObject.strokeWidth || 0,
        opacity: selectedObject.opacity || 1,
        fontSize: (selectedObject as any).fontSize || 16,
        fontFamily: (selectedObject as any).fontFamily || 'Inter',
        textAlign: (selectedObject as any).textAlign || 'left',
        fontWeight: (selectedObject as any).fontWeight || 'normal',
      });
    } else {
      setProps({});
    }
  }, [selectedObject]);

  const handleChange = (key: string, value: any) => {
    const newProps = { ...props, [key]: value };
    setProps(newProps);
    onUpdate({ [key]: value });
  };

  if (!selectedObject) {
    return (
      <div className="flex flex-col h-full bg-[#0A0A0A] border-l border-gray-800 w-72 text-center p-12 space-y-6">
        <div className="mx-auto w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center border border-gray-800">
          <Settings className="w-8 h-8 text-gray-700 animate-spin-slow" />
        </div>
        <div className="space-y-2">
          <h3 className="text-white font-bold">Properties</h3>
          <p className="text-gray-500 text-sm">Select an object on the canvas to edit its properties.</p>
        </div>
        <div className="pt-8 grid grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-2 bg-gray-900 rounded-full animate-pulse" />)}
        </div>
      </div>
    );
  }

  const isText = selectedObject.type?.includes('text');

  return (
    <div className="flex flex-col h-full bg-[#0A0A0A] border-l border-gray-800 w-72 select-none overflow-y-auto scrollbar-thin">
      <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/20">
        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
          <Settings className="w-4 h-4 text-gold" />
          Properties
        </h3>
        <span className="text-[10px] text-gold font-mono uppercase">
          {selectedObject.type}
        </span>
      </div>

      <Tabs defaultValue="design" className="w-full">
        <TabsList className="w-full bg-transparent border-b border-gray-800 rounded-none h-10">
          <TabsTrigger value="design" className="flex-1 text-[10px] uppercase tracking-wider font-bold data-[state=active]:text-gold data-[state=active]:bg-gold/5">Design</TabsTrigger>
          <TabsTrigger value="prototype" className="flex-1 text-[10px] uppercase tracking-wider font-bold data-[state=active]:text-gold data-[state=active]:bg-gold/5">Prototype</TabsTrigger>
          <TabsTrigger value="inspect" className="flex-1 text-[10px] uppercase tracking-wider font-bold data-[state=active]:text-gold data-[state=active]:bg-gold/5">Inspect</TabsTrigger>
        </TabsList>

        <TabsContent value="design" className="p-4 space-y-8 animate-in fade-in duration-300">
          {/* Layout Section */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Move className="w-3 h-3" />
              Layout
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <PropertyInput label="X" value={props.left} onChange={(v) => handleChange('left', Number(v))} />
              <PropertyInput label="Y" value={props.top} onChange={(v) => handleChange('top', Number(v))} />
              <PropertyInput label="W" value={props.width} onChange={(v) => handleChange('width', Number(v))} />
              <PropertyInput label="H" value={props.height} onChange={(v) => handleChange('height', Number(v))} />
            </div>
          </div>

          {/* Typography Section */}
          {isText && (
            <div className="space-y-4 pt-4 border-t border-gray-800">
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                <Type className="w-3 h-3" />
                Typography
              </h4>
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-2">
                   <select 
                    value={props.fontFamily}
                    onChange={(e) => handleChange('fontFamily', e.target.value)}
                    className="w-full bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-xs text-white outline-none focus:border-gold"
                   >
                     <option>Inter</option>
                     <option>Montserrat</option>
                     <option>Playfair Display</option>
                     <option>JetBrains Mono</option>
                   </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <PropertyInput label="Size" value={props.fontSize} onChange={(v) => handleChange('fontSize', Number(v))} />
                  <div className="flex gap-1 bg-gray-900 p-1 rounded border border-gray-800">
                    <button onClick={() => handleChange('textAlign', 'left')} className={`flex-1 p-1 rounded transition-colors ${props.textAlign === 'left' ? 'bg-gold text-black' : 'text-gray-500 hover:text-white'}`}><AlignLeft className="w-3 h-3 mx-auto"/></button>
                    <button onClick={() => handleChange('textAlign', 'center')} className={`flex-1 p-1 rounded transition-colors ${props.textAlign === 'center' ? 'bg-gold text-black' : 'text-gray-500 hover:text-white'}`}><AlignCenter className="w-3 h-3 mx-auto"/></button>
                    <button onClick={() => handleChange('textAlign', 'right')} className={`flex-1 p-1 rounded transition-colors ${props.textAlign === 'right' ? 'bg-gold text-black' : 'text-gray-500 hover:text-white'}`}><AlignRight className="w-3 h-3 mx-auto"/></button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Styles Section */}
          <div className="space-y-4 pt-4 border-t border-gray-800">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <Palette className="w-3 h-3" />
              Fill & Border
            </h4>
            <div className="space-y-3">
               <div className="flex items-center gap-3">
                 <div 
                   className="w-8 h-8 rounded border border-gray-700 cursor-pointer" 
                   style={{ backgroundColor: props.fill }}
                 />
                 <input 
                  type="text"
                  value={props.fill}
                  onChange={(e) => handleChange('fill', e.target.value)}
                  className="flex-1 bg-gray-900 border border-gray-800 rounded px-2 py-1.5 text-[10px] font-mono text-white outline-none focus:border-gold uppercase"
                 />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <PropertyInput label="Stroke" value={props.strokeWidth} onChange={(v) => handleChange('strokeWidth', Number(v))} />
                  <PropertyInput label="Opacity" value={Math.round(props.opacity * 100)} onChange={(v) => handleChange('opacity', Number(v)/100)} unit="%" />
               </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Footer / Meta */}
      <div className="mt-auto p-4 border-t border-gray-800 bg-gray-900/10">
        <div className="flex items-center justify-between text-[9px] text-gray-600 font-mono uppercase tracking-tighter">
          <span>Created: {new Date().toLocaleDateString()}</span>
          <span>ID: {selectedObject.name?.substring(0, 8) || 'OBJ-REF'}</span>
        </div>
      </div>
    </div>
  );
}

function PropertyInput({ label, value, onChange, unit = '' }: { label: string; value: any; onChange: (v: string) => void; unit?: string }) {
  return (
    <div className="flex items-center bg-gray-900 border border-gray-800 rounded p-1 group focus-within:border-gold transition-colors">
      <span className="text-[10px] font-bold text-gray-600 w-4 text-center group-focus-within:text-gold">{label}</span>
      <input 
        type="text" 
        value={value ?? ''} 
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 bg-transparent text-[10px] text-white outline-none font-mono text-right pr-1"
      />
      {unit && <span className="text-[8px] text-gray-600 pr-1">{unit}</span>}
    </div>
  );
}

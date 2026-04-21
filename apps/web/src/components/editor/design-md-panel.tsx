'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wand2, Upload, FileDown, CheckCircle2, RefreshCw } from 'lucide-react';
import { useSafeFetch } from '@/hooks/use-safe-fetch';

interface DesignMdPanelProps {
  projectId: string;
  currentHtml: string;
  initialDesignMd?: string | null;
  onDesignMdChange: (markdown: string) => void;
  onApplyDesign: (newHtml: string) => void;
}

export const DesignMdPanel: React.FC<DesignMdPanelProps> = ({
  projectId,
  currentHtml,
  initialDesignMd,
  onDesignMdChange,
  onApplyDesign,
}) => {
  const [markdown, setMarkdown] = useState(initialDesignMd || '');
  const [isExtracting, setIsExtracting] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const { toast } = useToast();
  const { safeFetch } = useSafeFetch('DesignMdPanel');

  // Watch for external changes
  useEffect(() => {
    if (initialDesignMd !== undefined && initialDesignMd !== markdown) {
      setMarkdown(initialDesignMd || '');
    }
  }, [initialDesignMd]);

  const handleExtract = async () => {
    if (!currentHtml) {
      toast({
        title: 'Error',
        description: 'No HTML available to extract design from.',
        variant: 'destructive',
      });
      return;
    }

    setIsExtracting(true);
    try {
      const result = await safeFetch('/api/ai/design-md', {
        method: 'POST',
        body: JSON.stringify({ html: currentHtml }),
      });

      if (result?.markdown) {
        setMarkdown(result.markdown);
        onDesignMdChange(result.markdown);
        toast({
          title: 'Extraction Complete',
          description: 'Design system extracted successfully.',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Extraction Failed',
        description: error.message || 'Unknown error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleApply = async () => {
    if (!markdown || !currentHtml) {
      toast({
        title: 'Error',
        description: 'Need both DESIGN.md and current HTML to apply.',
        variant: 'destructive',
      });
      return;
    }

    setIsApplying(true);
    try {
      const result = await safeFetch('/api/ai/apply-design-md', {
        method: 'POST',
        body: JSON.stringify({ html: currentHtml, designMd: markdown }),
      });

      if (result?.html) {
        onApplyDesign(result.html);
        toast({
          title: 'Design Applied',
          description: 'The design system has been successfully applied to your HTML.',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Application Failed',
        description: error.message || 'Unknown error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0806] border-l border-[#2a1f15] text-[#f5f5f5]">
      <div className="px-4 py-3 border-b border-[#2a1f15] flex justify-between items-center bg-[#040302]">
        <h3 className="text-sm font-medium uppercase tracking-widest text-[#c9a96e]">DESIGN.md</h3>
        <div className="flex gap-2">
          <button
            onClick={handleExtract}
            disabled={isExtracting || isApplying}
            className="p-1.5 hover:bg-[#1a120a] rounded text-[#c9a96e] disabled:opacity-50 transition-colors"
            title="Auto-extract from canvas"
          >
            {isExtracting ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
          </button>
          <button
            onClick={handleApply}
            disabled={isExtracting || isApplying || !markdown}
            className="p-1.5 hover:bg-[#1a120a] rounded text-[#c9a96e] disabled:opacity-50 transition-colors"
            title="Apply to canvas"
          >
            {isApplying ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          </button>
        </div>
      </div>
      
      <div className="flex-1 p-0 overflow-hidden flex flex-col">
        {!markdown && !isExtracting ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-[#999999]">
            <FileDown size={32} className="mb-4 opacity-20" />
            <p className="text-sm mb-4">No design system extracted yet.</p>
            <button
              onClick={handleExtract}
              className="bg-[#c9a96e] text-[#040302] px-4 py-2 text-xs uppercase tracking-widest font-medium rounded hover:bg-[#d4b57f] transition-all"
            >
              Extract from Design
            </button>
          </div>
        ) : (
          <textarea
            value={markdown}
            onChange={(e) => {
              setMarkdown(e.target.value);
              onDesignMdChange(e.target.value);
            }}
            placeholder="# Design System\\n\\n## Colors\\n- primary: #c9a96e\\n..."
            className="w-full h-full p-4 bg-transparent border-none text-sm font-mono text-[#f5f5f5] resize-none focus:outline-none focus:ring-0 placeholder:text-[#2a1f15]"
            spellCheck={false}
          />
        )}
      </div>
      
      {markdown && (
        <div className="p-3 bg-[#1a120a] border-t border-[#2a1f15] flex justify-between items-center text-xs text-[#999999]">
          <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-[#10B981]" /> Synced</span>
          <span>{markdown.split('\\n').length} lines</span>
        </div>
      )}
    </div>
  );
};


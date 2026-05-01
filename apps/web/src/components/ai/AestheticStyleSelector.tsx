/**
 * DesignOS AI Engine - Aesthetic Style Selector Component
 * Comprehensive aesthetic style selection with visual previews and recommendations
 */

'use client';

import React, { useState, useMemo } from 'react';
import { Search, Filter, Star, Zap, Palette, Eye, Layers, Sparkles, ChevronDown, Info, Check } from 'lucide-react';
import { AestheticStyle, StyleDefinition, AESTHETIC_STYLES, getStylesByDifficulty, getCompatibleStyles } from '@/lib/ai-engine';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface AestheticStyleSelectorProps {
  selectedStyle?: AestheticStyle;
  onStyleSelect: (style: AestheticStyle) => void;
  primaryDesignType?: string;
  showCompatibility?: boolean;
  showDifficulty?: boolean;
  showPreviews?: boolean;
  maxItems?: number;
  className?: string;
}

export function AestheticStyleSelector({
  selectedStyle,
  onStyleSelect,
  primaryDesignType,
  showCompatibility = true,
  showDifficulty = true,
  showPreviews = true,
  maxItems,
  className
}: AestheticStyleSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedStyle, setExpandedStyle] = useState<AestheticStyle | null>(null);

  // Filter styles based on search and difficulty
  const filteredStyles = useMemo(() => {
    let styles = Object.entries(AESTHETIC_STYLES);

    // Filter by difficulty
    if (selectedDifficulty !== 'all') {
      styles = styles.filter(([_, style]) => style.difficulty === selectedDifficulty);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      styles = styles.filter(([_, style]) =>
        style.name.toLowerCase().includes(query) ||
        style.keyCharacteristics.some(char => char.toLowerCase().includes(query)) ||
        style.bestFor.some(use => use.toLowerCase().includes(query))
      );
    }

    // Apply max items limit
    if (maxItems) {
      styles = styles.slice(0, maxItems);
    }

    return styles.map(([id, style]) => ({ ...style, id: id as AestheticStyle }));
  }, [searchQuery, selectedDifficulty, maxItems]);

  // Get difficulty color
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
       case 'beginner': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
       case 'intermediate': return 'bg-[var(--gold)]/10 text-[var(--gold)] border-[var(--gold)]/20';
       case 'advanced': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
       default: return 'bg-[var(--dark)]/50 text-[var(--text-muted)] border-[var(--border)]';
    }
  };

  // Get animation icon
  const getAnimationIcon = (animation: string) => {
    switch (animation) {
      case 'minimal': return <Eye className="w-4 h-4" />;
      case 'smooth': return <Sparkles className="w-4 h-4" />;
      case 'bold': return <Zap className="w-4 h-4" />;
      case 'glitch': return <Layers className="w-4 h-4" />;
      case 'organic': return <Palette className="w-4 h-4" />;
      default: return <Star className="w-4 h-4" />;
    }
  };

  // Render style card
  const renderStyleCard = (style: StyleDefinition & { id: AestheticStyle }) => (
    <div
      key={style.id}
      onClick={() => onStyleSelect(style.id)}
      className={cn(
        'p-4 border rounded-lg cursor-pointer transition-all duration-200',
        'hover:border-[var(--gold)] hover:shadow-lg hover:shadow-[var(--gold)]/20',
        selectedStyle === style.id && 'border-[var(--gold)] bg-[var(--gold)]/5',
        'border-[var(--border)] bg-[var(--dark2)]'
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-[var(--text)]">{style.name}</h3>
          {showDifficulty && (
            <span className={cn(
              'px-2 py-1 text-xs rounded-full border',
              getDifficultyColor(style.difficulty)
            )}>
              {style.difficulty}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          <div className={cn(
            'p-1 rounded',
            'bg-[var(--dark)] text-[var(--text-muted)]'
          )}>
            {getAnimationIcon(style.animations)}
          </div>
        </div>
      </div>

      <p className="text-sm text-[var(--text-muted)] mb-3 line-clamp-2">
        {style.keyCharacteristics.slice(0, 2).join(', ')}
      </p>

      {/* Color palette preview */}
      {showPreviews && (
        <div className="flex gap-1 mb-3">
          {style.colorPalette.slice(0, 5).map((color, index) => (
            <div
              key={index}
              className="w-6 h-6 rounded border border-[var(--border)]"
              style={{ backgroundColor: color.includes('gradient') ? 'var(--gold)' : color }}
              title={color}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>{style.bestFor.length} use cases</span>
        <span>{style.typography.length} fonts</span>
      </div>

      {/* Compatibility indicator */}
      {showCompatibility && selectedStyle && selectedStyle !== style.id && (
        <div className="mt-2">
          {getCompatibleStyles(selectedStyle).some(compatibleStyle => compatibleStyle.id === style.id) ? (
            <span className="text-xs text-green-400 flex items-center gap-1">
              <Check className="w-3 h-3" />
              Compatible
            </span>
          ) : (
            <span className="text-xs text-[var(--text-muted)]">
              May clash
            </span>
          )}
        </div>
      )}
    </div>
  );

  // Render expanded style details
  const renderStyleDetails = (style: StyleDefinition & { id: AestheticStyle }) => (
    <div className="mt-4 p-4 bg-[var(--dark)] border border-[var(--border)] rounded-lg">
      <h4 className="font-semibold text-[var(--text)] mb-3">{style.name} Details</h4>
      
      <div className="space-y-4">
        <div>
          <h5 className="text-sm font-medium text-[var(--text)] mb-2">Key Characteristics</h5>
          <ul className="text-sm text-[var(--text-muted)] space-y-1">
            {style.keyCharacteristics.map((char, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="w-1 h-1 bg-[var(--gold)] rounded-full mt-2 flex-shrink-0"></span>
                {char}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h5 className="text-sm font-medium text-[var(--text)] mb-2">Best For</h5>
          <div className="flex flex-wrap gap-2">
            {style.bestFor.map((use, index) => (
              <span key={index} className="px-2 py-1 bg-[var(--dark2)] text-[var(--text-muted)] rounded text-xs">
                {use}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h5 className="text-sm font-medium text-[var(--text)] mb-2">Color Palette</h5>
          <div className="flex gap-2">
            {style.colorPalette.map((color, index) => (
              <div key={index} className="text-center">
                <div
                  className="w-8 h-8 rounded border border-[var(--border)] mb-1"
                  style={{ backgroundColor: color.includes('gradient') ? 'var(--gold)' : color }}
                />
                <span className="text-xs text-[var(--text-muted)] truncate max-w-[60px] block">
                  {color.includes('gradient') ? 'gradient' : color}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h5 className="text-sm font-medium text-[var(--text)] mb-2">Typography</h5>
          <div className="flex flex-wrap gap-2">
            {style.typography.map((font, index) => (
              <span key={index} className="px-2 py-1 bg-[var(--dark2)] text-[var(--text-muted)] rounded text-xs">
                {font}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-[var(--text-muted)]">Spacing:</span>
            <span className="ml-2 text-[var(--text)] capitalize">{style.spacing}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)]">Animation:</span>
            <span className="ml-2 text-[var(--text)] capitalize">{style.animations}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)]">Difficulty:</span>
            <span className="ml-2 text-[var(--text)] capitalize">{style.difficulty}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search and Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search aesthetic styles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg focus:outline-none focus:border-[var(--gold)] text-[var(--text)] placeholder-[var(--text-muted)]"
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-3 py-1 bg-[var(--dark2)] border border-[var(--border)] rounded-lg hover:border-[var(--gold)] transition-colors"
            >
              <Filter className="w-4 h-4 text-[var(--text-muted)]" />
              <span className="text-sm text-[var(--text)]">Filters</span>
            </button>
            
            {showDifficulty && (
              <Select
                value={selectedDifficulty}
                onValueChange={(value) => setSelectedDifficulty(value as any)}
              >
                <SelectTrigger className="w-[140px] bg-[var(--dark2)] border-[var(--border)] h-9 text-xs focus:ring-[var(--gold)]/30">
                  <SelectValue placeholder="All Levels" />
                </SelectTrigger>
                <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                  <SelectItem value="all" className="text-xs">All Levels</SelectItem>
                  <SelectItem value="beginner" className="text-xs">Beginner</SelectItem>
                  <SelectItem value="intermediate" className="text-xs">Intermediate</SelectItem>
                  <SelectItem value="advanced" className="text-xs">Advanced</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
          
          <span className="text-sm text-[var(--text-muted)]">
            {filteredStyles.length} styles
          </span>
        </div>
      </div>

      {/* Style Grid */}
      <div className="grid gap-3">
        {filteredStyles.map(renderStyleCard)}
      </div>
      
      {filteredStyles.length === 0 && (
        <div className="text-center py-8">
          <p className="text-[var(--text-muted)]">No aesthetic styles found matching your criteria.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedDifficulty('all');
            }}
            className="mt-2 text-[var(--gold)] hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Selected Style Details */}
      {selectedStyle && (
        <div className="mt-6">
          <button
            onClick={() => setExpandedStyle(expandedStyle === selectedStyle ? null : selectedStyle)}
            className="flex items-center gap-2 w-full text-left"
          >
            {expandedStyle === selectedStyle ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <Info className="w-4 h-4" />
            )}
            <span className="font-semibold text-[var(--text)]">
              {AESTHETIC_STYLES[selectedStyle]?.name} Details
            </span>
          </button>
          
          {expandedStyle === selectedStyle && (
            renderStyleDetails(AESTHETIC_STYLES[selectedStyle])
          )}
        </div>
      )}

      {/* Style Recommendations */}
      {primaryDesignType && (
        <div className="mt-6 p-4 bg-[var(--dark2)] border border-[var(--border)] rounded-lg">
          <h3 className="font-semibold text-[var(--text)] mb-2">Recommended for {primaryDesignType}</h3>
          <div className="text-sm text-[var(--text-muted)]">
            Based on your design type selection, these styles are recommended for optimal results.
          </div>
        </div>
      )}
    </div>
  );
}


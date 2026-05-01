/**
 * DesignOS AI Engine - Design Type Selector Component
 * Comprehensive design type selection with filtering and search
 */

'use client';

import React, { useState, useMemo } from 'react';
import { Search, Filter, ChevronDown, ChevronRight, Star, Zap, Globe, Smartphone, ShoppingCart, Briefcase, Palette, Mail, Presentation, Utensils, Heart, GraduationCap, Users } from 'lucide-react';
import { DesignType, DesignCategory, ALL_DESIGN_TYPES, DESIGN_CATEGORIES } from '@/lib/ai-engine';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Category icons
const CATEGORY_ICONS: Record<DesignCategory, React.ReactNode> = {
  'landing-pages': <Globe className="w-4 h-4" />,
  'dashboards': <Zap className="w-4 h-4" />,
  'ecommerce': <ShoppingCart className="w-4 h-4" />,
  'mobile-app-ui': <Smartphone className="w-4 h-4" />,
  'corporate-sites': <Briefcase className="w-4 h-4" />,
  'creative-portfolios': <Palette className="w-4 h-4" />,
  'email-templates': <Mail className="w-4 h-4" />,
  'presentations': <Presentation className="w-4 h-4" />,
  'restaurant-food': <Utensils className="w-4 h-4" />,
  'healthcare': <Heart className="w-4 h-4" />,
  'education': <GraduationCap className="w-4 h-4" />,
  'social-community': <Users className="w-4 h-4" />
};

// Category colors
const CATEGORY_COLORS: Record<DesignCategory, string> = {
  'landing-pages': 'text-blue-400',
  'dashboards': 'text-green-400',
  'ecommerce': 'text-purple-400',
  'mobile-app-ui': 'text-orange-400',
  'corporate-sites': 'text-slate-400',
  'creative-portfolios': 'text-pink-400',
  'email-templates': 'text-indigo-400',
  'presentations': 'text-yellow-400',
  'restaurant-food': 'text-red-400',
  'healthcare': 'text-emerald-400',
  'education': 'text-cyan-400',
  'social-community': 'text-violet-400'
};

interface DesignTypeSelectorProps {
  selectedType?: DesignType;
  onTypeSelect: (type: DesignType) => void;
  className?: string;
  showCategories?: boolean;
  showComplexity?: boolean;
  maxItems?: number;
}

export function DesignTypeSelector({
  selectedType,
  onTypeSelect,
  className,
  showCategories = true,
  showComplexity = true,
  maxItems
}: DesignTypeSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DesignCategory | 'all'>('all');
  const [expandedCategories, setExpandedCategories] = useState<Set<DesignCategory>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  // Filter design types based on search and category
  const filteredTypes = useMemo(() => {
    let types = ALL_DESIGN_TYPES;

    // Filter by category
    if (selectedCategory !== 'all') {
      types = types.filter(type => type.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      types = types.filter(type =>
        type.name.toLowerCase().includes(query) ||
        type.description.toLowerCase().includes(query) ||
        type.keyFeatures.some(feature => feature.toLowerCase().includes(query)) ||
        type.industryFocus.some(industry => industry.toLowerCase().includes(query))
      );
    }

    // Apply max items limit
    if (maxItems) {
      types = types.slice(0, maxItems);
    }

    return types;
  }, [searchQuery, selectedCategory, maxItems]);

  // Group types by category
  const groupedTypes = useMemo(() => {
    const groups: Record<DesignCategory, DesignType[]> = {} as Record<DesignCategory, DesignType[]>;
    
    Object.keys(DESIGN_CATEGORIES).forEach(category => {
      groups[category as DesignCategory] = [];
    });

    filteredTypes.forEach(type => {
      groups[type.category].push(type);
    });

    return groups;
  }, [filteredTypes]);

  // Toggle category expansion
  const toggleCategory = (category: DesignCategory) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  // Get complexity badge color
  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'simple': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'moderate': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'complex': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-[var(--text-muted)] border-gray-500/30';
    }
  };

  // Render design type card
  const renderDesignTypeCard = (type: DesignType) => (
    <div
      key={type.id}
      onClick={() => onTypeSelect(type)}
      className={cn(
        'p-4 border rounded-lg cursor-pointer transition-all duration-200',
        'hover:border-[var(--gold)] hover:shadow-lg hover:shadow-[var(--gold)]/20',
        selectedType?.id === type.id && 'border-[var(--gold)] bg-[var(--gold)]/5',
        'border-[var(--border)] bg-[var(--dark2)]'
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-[var(--text)]">{type.name}</h3>
        {showComplexity && (
          <span className={cn(
            'px-2 py-1 text-xs rounded-full border',
            getComplexityColor(type.complexity)
          )}>
            {type.complexity}
          </span>
        )}
      </div>
      
      <p className="text-sm text-[var(--text-muted)] mb-3 line-clamp-2">
        {type.description}
      </p>
      
      <div className="flex flex-wrap gap-1 mb-2">
        {type.keyFeatures.slice(0, 3).map((feature, index) => (
          <span
            key={index}
            className="px-2 py-1 text-xs bg-[var(--dark)] text-[var(--text-muted)] rounded"
          >
            {feature}
          </span>
        ))}
        {type.keyFeatures.length > 3 && (
          <span className="px-2 py-1 text-xs bg-[var(--dark)] text-[var(--text-muted)] rounded">
            +{type.keyFeatures.length - 3} more
          </span>
        )}
      </div>
      
      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
        <span>{type.industryFocus.length} industries</span>
        <span>{type.recommendedStyles.length} styles</span>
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
            placeholder="Search design types..."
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
            
            {showCategories && (
              <Select
                value={selectedCategory}
                onValueChange={(value) => setSelectedCategory(value as DesignCategory | 'all')}
              >
                <SelectTrigger className="w-[160px] bg-[var(--dark2)] border-[var(--border)] h-9 text-xs focus:ring-[var(--gold)]/30">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-[var(--dark2)] border-[var(--border)]">
                  <SelectItem value="all" className="text-xs">All Categories</SelectItem>
                  {Object.keys(DESIGN_CATEGORIES).map(category => (
                    <SelectItem key={category} value={category} className="text-xs">
                      {category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          
          <span className="text-sm text-[var(--text-muted)]">
            {filteredTypes.length} results
          </span>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {showCategories && selectedCategory === 'all' ? (
          // Grouped by category
          Object.entries(groupedTypes).map(([category, types]) => (
            types.length > 0 && (
              <div key={category} className="space-y-3">
                <button
                  onClick={() => toggleCategory(category as DesignCategory)}
                  className="flex items-center gap-2 w-full text-left"
                >
                  {expandedCategories.has(category as DesignCategory) ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                  <div className={cn('flex items-center gap-2', CATEGORY_COLORS[category as DesignCategory])}>
                    {CATEGORY_ICONS[category as DesignCategory]}
                    <span className="font-semibold capitalize">
                      {category.replace('-', ' ')}
                    </span>
                    <span className="text-sm text-[var(--text-muted)]">
                      ({types.length})
                    </span>
                  </div>
                </button>
                
                {expandedCategories.has(category as DesignCategory) && (
                  <div className="grid gap-3 pl-6">
                    {types.map(renderDesignTypeCard)}
                  </div>
                )}
              </div>
            )
          ))
        ) : (
          // Flat list
          <div className="grid gap-3">
            {filteredTypes.map(renderDesignTypeCard)}
          </div>
        )}
        
        {filteredTypes.length === 0 && (
          <div className="text-center py-8">
            <p className="text-[var(--text-muted)]">No design types found matching your criteria.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="mt-2 text-[var(--gold)] hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
      
      {/* Selected Type Summary */}
      {selectedType && (
        <div className="mt-6 p-4 bg-[var(--dark2)] border border-[var(--gold)]/30 rounded-lg">
          <h3 className="font-semibold text-[var(--text)] mb-2">Selected: {selectedType.name}</h3>
          <p className="text-sm text-[var(--text-muted)] mb-3">{selectedType.description}</p>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-[var(--text-muted)]">Target Audience:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedType.targetAudience.slice(0, 3).map((audience, index) => (
                  <span key={index} className="px-2 py-1 bg-[var(--dark)] text-[var(--text)] rounded text-xs">
                    {audience}
                  </span>
                ))}
              </div>
            </div>
            
            <div>
              <span className="text-[var(--text-muted)]">Recommended Styles:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedType.recommendedStyles.slice(0, 3).map((style, index) => (
                  <span key={index} className="px-2 py-1 bg-[var(--dark)] text-[var(--text)] rounded text-xs capitalize">
                    {style.replace('-', ' ')}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


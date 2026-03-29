/**
 * DesignOS AI Engine - Main Export
 * Comprehensive AI-powered design generation system
 */

// Core types and interfaces
export type {
  DesignType,
  DesignCategory,
  AestheticStyle,
  StyleDefinition
} from './design-types';

// All design type collections
export {
  LANDING_PAGE_TYPES,
  DASHBOARD_TYPES,
  ECOMMERCE_TYPES,
  MOBILE_APP_TYPES,
  CORPORATE_TYPES,
  PORTFOLIO_TYPES,
  EMAIL_TYPES,
  PRESENTATION_TYPES,
  RESTAURANT_TYPES,
  HEALTHCARE_TYPES,
  EDUCATION_TYPES,
  SOCIAL_TYPES,
  ALL_DESIGN_TYPES,
  DESIGN_CATEGORIES
} from './design-types';

// Aesthetic styles system
export {
  AESTHETIC_STYLES,
  STYLE_COMPATIBILITY,
  STYLE_COMPLEXITY,
  INDUSTRY_STYLE_RECOMMENDATIONS,
  getStylesByDifficulty,
  getStylesByIndustry,
  getCompatibleStyles,
  getStyleComplexityScore,
  getBestStylesForComplexity,
  STYLE_PRESETS
} from './aesthetic-styles';

// Generation prompts and templates
export type {
  GenerationPrompt,
  PromptTemplate
} from './generation-prompts';

export {
  generatePrompt,
  getStyleEnhancements,
  getIndustryModifications,
  createCompletePrompt
} from './generation-prompts';

// Style matching algorithm
export type {
  StyleMatch,
  StyleRecommendation,
  MatchingCriteria
} from './style-matching';

export {
  matchStyles,
  getQuickRecommendation,
  checkStyleCompatibility,
  getStyleAlternatives,
  StyleMatching
} from './style-matching';

// Import types for internal use
import type { DesignType, DesignCategory, AestheticStyle, StyleDefinition } from './design-types';
import { ALL_DESIGN_TYPES, DESIGN_CATEGORIES } from './design-types';
import { AESTHETIC_STYLES, INDUSTRY_STYLE_RECOMMENDATIONS, STYLE_COMPLEXITY } from './aesthetic-styles';
import type { MatchingCriteria, StyleRecommendation } from './style-matching';
import { matchStyles } from './style-matching';
import { createCompletePrompt } from './generation-prompts';

// AI Engine configuration
export const AI_ENGINE_CONFIG = {
  version: '1.0.0',
  supportedFormats: ['html', 'react', 'vue', 'css', 'tailwind'] as string[],
  maxPromptLength: 10000,
  defaultComplexity: 5,
  qualityThreshold: 80,
  retryAttempts: 3,
  cacheTimeout: 3600000, // 1 hour
  maxDesignsPerSession: 50
} as const;

// Utility functions
export const getDesignTypeById = (id: string): DesignType | undefined => {
  return ALL_DESIGN_TYPES.find(type => type.id === id);
};

export const getDesignTypesByCategory = (category: DesignCategory): DesignType[] => {
  return ALL_DESIGN_TYPES.filter(type => type.category === category);
};

export const getStyleById = (id: AestheticStyle): StyleDefinition | undefined => {
  return AESTHETIC_STYLES[id];
};

export const getAllIndustries = (): string[] => {
  return Object.keys(INDUSTRY_STYLE_RECOMMENDATIONS);
};

export const getAllTargetAudiences = (): string[] => {
  const audiences = new Set<string>();
  ALL_DESIGN_TYPES.forEach(type => {
    type.targetAudience.forEach(audience => audiences.add(audience));
  });
  return Array.from(audiences).sort();
};

export const getAllComplexities = (): Array<'simple' | 'moderate' | 'complex'> => {
  return ['simple', 'moderate', 'complex'];
};

export const validateDesignRequest = (
  designTypeId: string,
  aestheticStyle: AestheticStyle,
  criteria: MatchingCriteria
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Validate design type
  const designType = getDesignTypeById(designTypeId);
  if (!designType) {
    errors.push(`Invalid design type: ${designTypeId}`);
  }
  
  // Validate aesthetic style
  const style = getStyleById(aestheticStyle);
  if (!style) {
    errors.push(`Invalid aesthetic style: ${aestheticStyle}`);
  }
  
  // Validate technical constraints
  if (criteria.technicalConstraints.maxComplexity && 
      (criteria.technicalConstraints.maxComplexity < 1 || criteria.technicalConstraints.maxComplexity > 10)) {
    errors.push('Max complexity must be between 1 and 10');
  }
  
  // Validate industry
  if (criteria.industry && !getAllIndustries().includes(criteria.industry)) {
    errors.push(`Unknown industry: ${criteria.industry}`);
  }
  
  // Validate target audience
  const allAudiences = getAllTargetAudiences();
  criteria.targetAudience.forEach(audience => {
    if (!allAudiences.includes(audience)) {
      errors.push(`Unknown target audience: ${audience}`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
};

export const getDesignRecommendations = (criteria: MatchingCriteria): {
  designTypes: DesignType[];
  styles: AestheticStyle[];
  recommendations: string[];
} => {
  // Get recommended design types based on industry and audience
  let designTypes = ALL_DESIGN_TYPES;
  
  if (criteria.industry) {
    designTypes = designTypes.filter(type => 
      type.industryFocus.includes(criteria.industry!)
    );
  }
  
  if (criteria.targetAudience.length > 0) {
    designTypes = designTypes.filter(type =>
      criteria.targetAudience.some(audience => 
        type.targetAudience.includes(audience)
      )
    );
  }
  
  // Get recommended styles
  let styles = Object.keys(AESTHETIC_STYLES) as AestheticStyle[];
  
  if (criteria.industry) {
    const industryStyles = INDUSTRY_STYLE_RECOMMENDATIONS[criteria.industry] || [];
    styles = styles.filter(style => industryStyles.includes(style));
  }
  
  // Filter by technical constraints
  if (criteria.technicalConstraints.maxComplexity) {
    styles = styles.filter(style => {
      const complexity = STYLE_COMPLEXITY[style];
      if (!complexity) return false;
      
      const avgComplexity = (complexity.cssComplexity + complexity.animationComplexity + complexity.performanceImpact) / 3;
      return avgComplexity <= criteria.technicalConstraints.maxComplexity!;
    });
  }
  
  // Generate recommendations
  const recommendations: string[] = [];
  
  if (criteria.industry) {
    recommendations.push(`Focus on ${criteria.industry}-specific design patterns`);
  }
  
  if (criteria.targetAudience.includes('tech-savvy')) {
    recommendations.push('Consider modern, cutting-edge design approaches');
  }
  
  if (criteria.brandPersonality.includes('luxurious')) {
    recommendations.push('Emphasize premium materials and sophisticated typography');
  }
  
  if (criteria.technicalConstraints.performancePriority) {
    recommendations.push('Optimize for performance with minimal animations');
  }
  
  return {
    designTypes: designTypes.slice(0, 10),
    styles: styles.slice(0, 8),
    recommendations
  };
};

// Main AI Engine class
export class DesignOSEngine {
  private config = AI_ENGINE_CONFIG;
  
  constructor(config?: Partial<typeof AI_ENGINE_CONFIG>) {
    if (config) {
      this.config = { ...this.config, ...config };
    }
  }
  
  // Generate design recommendations
  generateRecommendations(criteria: MatchingCriteria): StyleRecommendation {
    // Get a representative design type for matching
    const designTypes = getDesignRecommendations(criteria).designTypes;
    const designType = designTypes[0] || ALL_DESIGN_TYPES[0];
    
    return matchStyles(designType, criteria);
  }
  
  // Validate and prepare generation request
  prepareGeneration(
    designTypeId: string,
    aestheticStyle: AestheticStyle,
    criteria: MatchingCriteria,
    variables: Record<string, string> = {}
  ): {
    valid: boolean;
    errors: string[];
    prompt?: string;
    designType?: DesignType;
    styleDef?: StyleDefinition;
  } {
    const validation = validateDesignRequest(designTypeId, aestheticStyle, criteria);
    
    if (!validation.valid) {
      return {
        valid: false,
        errors: validation.errors
      };
    }
    
    const designType = getDesignTypeById(designTypeId)!;
    const styleDef = getStyleById(aestheticStyle)!;
    
    const prompt = createCompletePrompt(
      designType,
      aestheticStyle,
      variables,
      criteria.industry
    );
    
    return {
      valid: true,
      errors: [],
      prompt,
      designType,
      styleDef
    };
  }
  
  // Get engine status and capabilities
  getStatus(): {
    version: string;
    supportedFormats: string[];
    totalDesignTypes: number;
    totalStyles: number;
    industries: string[];
    capabilities: string[];
  } {
    return {
      version: this.config.version,
      supportedFormats: this.config.supportedFormats,
      totalDesignTypes: ALL_DESIGN_TYPES.length,
      totalStyles: Object.keys(AESTHETIC_STYLES).length,
      industries: getAllIndustries(),
      capabilities: [
        'Intelligent style matching',
        'Industry-specific recommendations',
        'Technical constraint optimization',
        'User preference integration',
        'Multi-format output generation',
        'Quality scoring and validation',
        'Real-time style compatibility checking'
      ]
    };
  }
}

// Default engine instance
export const defaultEngine = new DesignOSEngine();

// Convenience exports
export const {
  generateRecommendations: recommendStyles,
  prepareGeneration: prepareDesign,
  getStatus: getEngineStatus
} = defaultEngine;

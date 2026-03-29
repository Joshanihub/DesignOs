/**
 * DesignOS AI Engine - Style Matching Algorithm
 * Intelligent style recommendation system for optimal aesthetic choices
 */

import { DesignType, AestheticStyle } from './design-types';
import { AESTHETIC_STYLES, STYLE_COMPATIBILITY, STYLE_COMPLEXITY, INDUSTRY_STYLE_RECOMMENDATIONS } from './aesthetic-styles';
import { ALL_DESIGN_TYPES } from './design-types';

export interface StyleMatch {
  style: AestheticStyle;
  score: number; // 0-100
  reasons: string[];
  compatibility: AestheticStyle[];
  complexity: number;
  confidence: 'low' | 'medium' | 'high';
}

export interface StyleRecommendation {
  primary: StyleMatch;
  alternatives: StyleMatch[];
  industryContext: string[];
  userPreferences: string[];
  technicalConstraints: string[];
}

export interface MatchingCriteria {
  industry?: string;
  targetAudience: string[];
  brandPersonality: string[];
  technicalConstraints: {
    maxComplexity?: number; // 1-10
    performancePriority?: boolean;
    browserSupport?: 'modern' | 'legacy' | 'all';
    animationPreference?: 'minimal' | 'moderate' | 'extensive';
  };
  userPreferences: {
    colorPreference?: 'light' | 'dark' | 'colorful' | 'monochrome';
    animationTolerance?: 'low' | 'medium' | 'high';
    complexityPreference?: 'simple' | 'moderate' | 'complex';
    modernVsClassic?: 'modern' | 'classic' | 'balanced';
  };
  projectRequirements: {
    timeline?: 'tight' | 'normal' | 'generous';
    budget?: 'limited' | 'moderate' | 'generous';
    teamSize?: number;
    maintenanceLevel?: 'low' | 'medium' | 'high';
  };
}

// Industry weightings for style matching
const INDUSTRY_WEIGHTINGS: Record<string, Record<AestheticStyle, number>> = {
  'Technology': {
    'glassmorphism': 9,
    'neon-brutalist': 8,
    'cyberpunk': 7,
    '3d-depth': 8,
    'bento-grid': 7,
    'aurora-dreamscape': 6,
    'swiss-international': 6,
    'soft-organic': 4,
    'dark-luxury': 5,
    'editorial-magazine': 3,
    'retro-terminal': 5,
    'neumorphism': 4,    'material-design': 5
  },
  'Finance': {
    'dark-luxury': 9,
    'swiss-international': 9,
    'glassmorphism': 7,
    'editorial-magazine': 6,
    'bento-grid': 6,
    'soft-organic': 4,
    'neon-brutalist': 2,
    'cyberpunk': 2,
    'retro-terminal': 2,
    'aurora-dreamscape': 3,
    '3d-depth': 4,
    'neumorphism': 5,
    'material-design': 6
  },
  'Healthcare': {
    'soft-organic': 9,
    'glassmorphism': 7,
    'swiss-international': 8,
    'aurora-dreamscape': 6,
    'bento-grid': 6,
    'editorial-magazine': 5,
    'dark-luxury': 4,
    'neumorphism': 6,
    'material-design': 7,
    'neon-brutalist': 2,
    'cyberpunk': 2,
    'retro-terminal': 2,
    '3d-depth': 4
  },
  'Fashion': {
    'dark-luxury': 10,
    'editorial-magazine': 9,
    'neon-brutalist': 7,
    'aurora-dreamscape': 6,
    'glassmorphism': 6,
    'soft-organic': 5,
    'bento-grid': 5,
    'swiss-international': 4,
    'cyberpunk': 4,
    '3d-depth': 5,
    'retro-terminal': 2,
    'neumorphism': 3,
    'material-design': 7
  },
  'Education': {
    'soft-organic': 8,
    'swiss-international': 8,
    'bento-grid': 7,
    'glassmorphism': 6,
    'aurora-dreamscape': 6,
    'editorial-magazine': 5,
    'neumorphism': 6,
    'dark-luxury': 4,
    '3d-depth': 4,
    'neon-brutalist': 3,
    'cyberpunk': 3,
    'retro-terminal': 3,
    'material-design': 8
  },
  'E-commerce': {
    'bento-grid': 9,
    'glassmorphism': 7,
    'swiss-international': 8,
    'dark-luxury': 6,
    'editorial-magazine': 6,
    'soft-organic': 6,
    'aurora-dreamscape': 5,
    'neumorphism': 5,
    'material-design': 6,
    'neon-brutalist': 4,
    '3d-depth': 5,
    'cyberpunk': 3,
    'retro-terminal': 2
  },
  'SaaS': {
    'glassmorphism': 9,
    'bento-grid': 8,
    'swiss-international': 7,
    'aurora-dreamscape': 6,
    'soft-organic': 6,
    'dark-luxury': 5,
    'neumorphism': 5,
    'material-design': 6,
    'editorial-magazine': 4,
    '3d-depth': 5,
    'neon-brutalist': 4,
    'cyberpunk': 3,
    'retro-terminal': 2
  },
  'Creative Agency': {
    'neon-brutalist': 9,
    'aurora-dreamscape': 8,
    'editorial-magazine': 7,
    'cyberpunk': 7,
    '3d-depth': 7,
    'glassmorphism': 6,
    'bento-grid': 6,
    'dark-luxury': 5,
    'soft-organic': 5,
    'swiss-international': 4,
    'retro-terminal': 4,
    'neumorphism': 4,    'material-design': 5
  },
  'Restaurant/Food': {
    'soft-organic': 9,
    'editorial-magazine': 8,
    'aurora-dreamscape': 7,
    'dark-luxury': 6,
    'glassmorphism': 6,
    'bento-grid': 5,
    'swiss-international': 5,
    'neumorphism': 4,    'material-design': 5,
    'neon-brutalist': 3,
    '3d-depth': 4,
    'cyberpunk': 2,
    'retro-terminal': 2
  },
  'Real Estate': {
    'dark-luxury': 9,
    'editorial-magazine': 8,
    'glassmorphism': 7,
    'swiss-international': 6,
    'bento-grid': 6,
    'aurora-dreamscape': 5,
    'soft-organic': 5,
    'neumorphism': 4,    'material-design': 5,
    '3d-depth': 5,
    'neon-brutalist': 3,
    'cyberpunk': 2,
    'retro-terminal': 2
  }
};

// Audience personality mappings
const AUDIENCE_MAPPINGS: Record<string, Partial<Record<AestheticStyle, number>>> = {
  'tech-savvy': {
    'glassmorphism': 8,
    'neon-brutalist': 7,
    'cyberpunk': 7,
    '3d-depth': 7,
    'retro-terminal': 6
  },
  'luxury-buyers': {
    'dark-luxury': 10,
    'editorial-magazine': 8,
    'glassmorphism': 6
  },
  'general-consumers': {
    'soft-organic': 7,
    'bento-grid': 7,
    'glassmorphism': 6,
    'swiss-international': 6
  },
  'creative-professionals': {
    'neon-brutalist': 8,
    'aurora-dreamscape': 7,
    'editorial-magazine': 7,
    'cyberpunk': 6
  },
  'business-professionals': {
    'swiss-international': 9,
    'glassmorphism': 7,
    'dark-luxury': 6,
    'bento-grid': 6
  },
  'young-adults': {
    'neon-brutalist': 8,
    'aurora-dreamscape': 7,
    'cyberpunk': 6,
    'glassmorphism': 6
  },
  'health-conscious': {
    'soft-organic': 9,
    'glassmorphism': 6,
    'aurora-dreamscape': 6
  }
};

// Brand personality mappings
const BRAND_PERSONALITY_MAPPINGS: Record<string, Partial<Record<AestheticStyle, number>>> = {
  'innovative': {
    'glassmorphism': 8,
    'neon-brutalist': 7,
    'aurora-dreamscape': 7,
    '3d-depth': 7,
    'cyberpunk': 6
  },
  'luxurious': {
    'dark-luxury': 10,
    'editorial-magazine': 8,
    'glassmorphism': 6
  },
  'trustworthy': {
    'swiss-international': 9,
    'glassmorphism': 6,
    'dark-luxury': 5
  },
  'playful': {
    'soft-organic': 7,
    'aurora-dreamscape': 7,
    'neon-brutalist': 6,
    'bento-grid': 6
  },
  'professional': {
    'swiss-international': 9,
    'glassmorphism': 7,
    'dark-luxury': 6,
    'bento-grid': 6
  },
  'edgy': {
    'neon-brutalist': 9,
    'cyberpunk': 8,
    'retro-terminal': 6,
    '3d-depth': 6
  },
  'minimalist': {
    'swiss-international': 8,
    'neumorphism': 7,
    'glassmorphism': 6
  },
  'bold': {
    'neon-brutalist': 9,
    'cyberpunk': 7,
    'dark-luxury': 6,
    '3d-depth': 6
  }
};

// Technical constraint scoring
const getTechnicalScore = (style: AestheticStyle, constraints: MatchingCriteria['technicalConstraints']): number => {
  const complexity = STYLE_COMPLEXITY[style];
  if (!complexity) return 5;
  
  let score = 5;
  
  // Complexity constraint
  if (constraints.maxComplexity) {
    const avgComplexity = (complexity.cssComplexity + complexity.animationComplexity + complexity.performanceImpact) / 3;
    if (avgComplexity <= constraints.maxComplexity) {
      score += 2;
    } else {
      score -= 3;
    }
  }
  
  // Performance priority
  if (constraints.performancePriority) {
    if (complexity.performanceImpact <= 4) {
      score += 2;
    } else {
      score -= 2;
    }
  }
  
  // Browser support
  if (constraints.browserSupport) {
    if (constraints.browserSupport === 'all' && complexity.browserSupport >= 8) {
      score += 1;
    } else if (constraints.browserSupport === 'legacy' && complexity.browserSupport >= 9) {
      score += 1;
    } else if (constraints.browserSupport === 'modern') {
      score += 1;
    }
  }
  
  // Animation preference
  if (constraints.animationPreference) {
    if (constraints.animationPreference === 'minimal' && complexity.animationComplexity <= 3) {
      score += 2;
    } else if (constraints.animationPreference === 'extensive' && complexity.animationComplexity >= 6) {
      score += 2;
    } else if (constraints.animationPreference === 'moderate' && complexity.animationComplexity >= 3 && complexity.animationComplexity <= 6) {
      score += 2;
    }
  }
  
  return Math.max(0, Math.min(10, score));
};

// User preference scoring
const getUserPreferenceScore = (style: AestheticStyle, preferences: MatchingCriteria['userPreferences']): number => {
  const styleDef = AESTHETIC_STYLES[style];
  if (!styleDef) return 5;
  
  let score = 5;
  
  // Color preference
  if (preferences.colorPreference) {
    if (preferences.colorPreference === 'dark' && style.includes('dark')) {
      score += 2;
    } else if (preferences.colorPreference === 'colorful' && 
               (style.includes('aurora') || style.includes('neon') || style.includes('cyberpunk'))) {
      score += 2;
    } else if (preferences.colorPreference === 'light' && 
               (style.includes('soft') || style.includes('swiss'))) {
      score += 2;
    }
  }
  
  // Animation tolerance
  if (preferences.animationTolerance) {
    if (preferences.animationTolerance === 'low' && styleDef.animations === 'minimal') {
      score += 2;
    } else if (preferences.animationTolerance === 'high' && 
               (styleDef.animations === 'bold' || styleDef.animations === 'glitch')) {
      score += 2;
    } else if (preferences.animationTolerance === 'medium' && 
               (styleDef.animations === 'smooth' || styleDef.animations === 'organic')) {
      score += 2;
    }
  }
  
  // Complexity preference
  if (preferences.complexityPreference) {
    if (preferences.complexityPreference === 'simple' && styleDef.difficulty === 'beginner') {
      score += 2;
    } else if (preferences.complexityPreference === 'complex' && styleDef.difficulty === 'advanced') {
      score += 2;
    } else if (preferences.complexityPreference === 'moderate' && styleDef.difficulty === 'intermediate') {
      score += 2;
    }
  }
  
  // Modern vs classic
  if (preferences.modernVsClassic) {
    const modernStyles = ['glassmorphism', 'neon-brutalist', 'aurora-dreamscape', 'cyberpunk', '3d-depth'];
    const classicStyles = ['editorial-magazine', 'swiss-international', 'dark-luxury'];
    
    if (preferences.modernVsClassic === 'modern' && modernStyles.includes(style)) {
      score += 2;
    } else if (preferences.modernVsClassic === 'classic' && classicStyles.includes(style)) {
      score += 2;
    } else if (preferences.modernVsClassic === 'balanced') {
      score += 1;
    }
  }
  
  return Math.max(0, Math.min(10, score));
};

// Main style matching algorithm
export const matchStyles = (designType: DesignType, criteria: MatchingCriteria): StyleRecommendation => {
  const allStyles: AestheticStyle[] = Object.keys(AESTHETIC_STYLES) as AestheticStyle[];
  const matches: StyleMatch[] = [];
  
  allStyles.forEach(style => {
    let score = 0;
    const reasons: string[] = [];
    
    // Industry scoring
    if (criteria.industry && INDUSTRY_WEIGHTINGS[criteria.industry]) {
      const industryScore = INDUSTRY_WEIGHTINGS[criteria.industry][style] || 5;
      score += industryScore * 0.3;
      if (industryScore >= 7) {
        reasons.push(`Strong match for ${criteria.industry} industry`);
      }
    }
    
    // Audience scoring
    criteria.targetAudience.forEach(audience => {
      const audienceMap = AUDIENCE_MAPPINGS[audience];
      if (audienceMap && audienceMap[style]) {
        score += (audienceMap[style] || 0) * 0.2;
        if ((audienceMap[style] || 0) >= 7) {
          reasons.push(`Appeals to ${audience} audience`);
        }
      }
    });
    
    // Brand personality scoring
    criteria.brandPersonality.forEach(personality => {
      const personalityMap = BRAND_PERSONALITY_MAPPINGS[personality];
      if (personalityMap && personalityMap[style]) {
        score += (personalityMap[style] || 0) * 0.2;
        if ((personalityMap[style] || 0) >= 7) {
          reasons.push(`Matches ${personality} brand personality`);
        }
      }
    });
    
    // Technical constraints
    const techScore = getTechnicalScore(style, criteria.technicalConstraints);
    score += techScore * 0.15;
    if (techScore >= 7) {
      reasons.push('Fits technical constraints');
    }
    
    // User preferences
    const userScore = getUserPreferenceScore(style, criteria.userPreferences);
    score += userScore * 0.15;
    if (userScore >= 7) {
      reasons.push('Aligns with user preferences');
    }
    
    // Design type compatibility
    if (designType.recommendedStyles.includes(style)) {
      score += 5;
      reasons.push('Recommended for this design type');
    }
    
    // Normalize score to 0-100
    const normalizedScore = Math.min(100, Math.max(0, score));
    
    // Determine confidence level
    let confidence: 'low' | 'medium' | 'high' = 'medium';
    if (normalizedScore >= 75) confidence = 'high';
    else if (normalizedScore < 50) confidence = 'low';
    
    matches.push({
      style,
      score: normalizedScore,
      reasons,
      compatibility: STYLE_COMPATIBILITY[style] || [],
      complexity: STYLE_COMPLEXITY[style]?.cssComplexity || 5,
      confidence
    });
  });
  
  // Sort by score
  matches.sort((a, b) => b.score - a.score);
  
  // Get top matches
  const primary = matches[0];
  const alternatives = matches.slice(1, 4);
  
  // Generate context information
  const industryContext = criteria.industry ? [criteria.industry] : [];
  const userPreferences = Object.entries(criteria.userPreferences)
    .filter(([_, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value}`);
  
  const technicalConstraints = Object.entries(criteria.technicalConstraints)
    .filter(([_, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value}`);
  
  return {
    primary,
    alternatives,
    industryContext,
    userPreferences,
    technicalConstraints
  };
};

// Quick style recommendation for simple use cases
export const getQuickRecommendation = (
  industry: string,
  audience: string[],
  personality: string[]
): AestheticStyle => {
  const criteria: MatchingCriteria = {
    industry,
    targetAudience: audience,
    brandPersonality: personality,
    technicalConstraints: {},
    userPreferences: {},
    projectRequirements: {}
  };
  
  const mockDesignType: DesignType = {
    id: 'quick-match',
    category: 'landing-pages',
    name: 'Quick Match',
    description: 'Quick style matching',
    keyFeatures: [],
    targetAudience: audience,
    complexity: 'moderate',
    recommendedStyles: [],
    commonComponents: [],
    industryFocus: [industry]
  };
  
  const recommendation = matchStyles(mockDesignType, criteria);
  return recommendation.primary.style;
};

// Style compatibility checker
export const checkStyleCompatibility = (primary: AestheticStyle, secondary: AestheticStyle): boolean => {
  return STYLE_COMPATIBILITY[primary]?.includes(secondary) || 
         STYLE_COMPATIBILITY[secondary]?.includes(primary);
};

// Get style alternatives based on constraints
export const getStyleAlternatives = (
  primaryStyle: AestheticStyle,
  constraints: MatchingCriteria['technicalConstraints']
): AestheticStyle[] => {
  const compatible = STYLE_COMPATIBILITY[primaryStyle] || [];
  const allStyles = Object.keys(AESTHETIC_STYLES) as AestheticStyle[];
  
  return allStyles
    .filter(style => {
      if (style === primaryStyle) return false;
      
      // Check technical constraints
      const techScore = getTechnicalScore(style, constraints);
      return techScore >= 6;
    })
    .sort((a, b) => {
      const scoreA = getTechnicalScore(a, constraints);
      const scoreB = getTechnicalScore(b, constraints);
      return scoreB - scoreA;
    })
    .slice(0, 3);
};

// Export all matching functions
export const StyleMatching = {
  matchStyles,
  getQuickRecommendation,
  checkStyleCompatibility,
  getStyleAlternatives,
  INDUSTRY_WEIGHTINGS,
  AUDIENCE_MAPPINGS,
  BRAND_PERSONALITY_MAPPINGS
};

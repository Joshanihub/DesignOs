/**
 * DesignOS Agent Self-Correction System
 * 
 * This file implements the quality scoring and self-correction system
 * that enables agents to evaluate their own output and automatically retry
 * with corrected parameters when quality thresholds aren't met.
 */

import { z } from 'zod';
import { AgentContext, AgentStep } from '../core/agent';

// Quality Metrics Types
export interface QualityMetrics {
  overall_score: number;
  code_quality: number;
  design_quality: number;
  accessibility: number;
  performance: number;
  user_experience: number;
  seo_score: number;
  mobile_responsive: number;
}

export interface QualityIssue {
  type: 'error' | 'warning' | 'suggestion';
  category: 'code' | 'design' | 'accessibility' | 'performance' | 'ux' | 'seo';
  severity: 'critical' | 'major' | 'minor';
  message: string;
  element?: string;
  line_number?: number;
  auto_fixable: boolean;
  suggested_fix?: string;
}

export interface QualityReport {
  score: number;
  passed: boolean;
  metrics: QualityMetrics;
  issues: QualityIssue[];
  suggestions: string[];
  auto_fixes_available: boolean;
  estimated_fix_time: number;
  retry_recommendations: RetryRecommendation[];
}

export interface RetryRecommendation {
  parameter: string;
  current_value: any;
  suggested_value: any;
  reason: string;
  confidence: number;
}

export interface QualityThreshold {
  overall: number;
  code_quality: number;
  design_quality: number;
  accessibility: number;
  performance: number;
  user_experience: number;
}

// Quality Scorer Class
export class QualityScorer {
  private thresholds: QualityThreshold;

  constructor(thresholds?: Partial<QualityThreshold>) {
    this.thresholds = {
      overall: 80,
      code_quality: 75,
      design_quality: 70,
      accessibility: 90,
      performance: 75,
      user_experience: 75,
      ...thresholds
    };
  }

  /**
   * Comprehensive quality assessment of generated content
   */
  async assessQuality(content: any, context: AgentContext, step?: AgentStep): Promise<QualityReport> {
    const startTime = Date.now();

    try {
      // Extract content for analysis
      const contentToAnalyze = this.extractContent(content);

      // Run all quality checks
      const [
        codeQualityScore,
        designQualityScore,
        accessibilityScore,
        performanceScore,
        userExperienceScore,
        seoScore,
        mobileResponsiveScore
      ] = await Promise.all([
        this.assessCodeQuality(contentToAnalyze),
        this.assessDesignQuality(contentToAnalyze),
        this.assessAccessibility(contentToAnalyze),
        this.assessPerformance(contentToAnalyze),
        this.assessUserExperience(contentToAnalyze),
        this.assessSEO(contentToAnalyze),
        this.assessMobileResponsive(contentToAnalyze)
      ]);

      const metrics: QualityMetrics = {
        overall_score: 0, // Will be calculated
        code_quality: codeQualityScore.score,
        design_quality: designQualityScore.score,
        accessibility: accessibilityScore.score,
        performance: performanceScore.score,
        user_experience: userExperienceScore.score,
        seo_score: seoScore.score,
        mobile_responsive: mobileResponsiveScore.score
      };

      // Calculate overall score (weighted average)
      metrics.overall_score = this.calculateOverallScore(metrics);

      // Collect all issues
      const allIssues = [
        ...codeQualityScore.issues,
        ...designQualityScore.issues,
        ...accessibilityScore.issues,
        ...performanceScore.issues,
        ...userExperienceScore.issues,
        ...seoScore.issues,
        ...mobileResponsiveScore.issues
      ];

      // Generate suggestions
      const suggestions = this.generateSuggestions(metrics, allIssues);

      // Check if auto-fixes are available
      const autoFixesAvailable = allIssues.some(issue => issue.auto_fixable);

      // Generate retry recommendations
      const retryRecommendations = this.generateRetryRecommendations(
        metrics,
        allIssues,
        step,
        context
      );

      const passed = this.meetsThresholds(metrics);

      const report: QualityReport = {
        score: metrics.overall_score,
        passed,
        metrics,
        issues: allIssues,
        suggestions,
        auto_fixes_available: autoFixesAvailable,
        estimated_fix_time: this.estimateFixTime(allIssues),
        retry_recommendations: retryRecommendations
      };

      // Log quality assessment
      this.logQualityAssessment(report, Date.now() - startTime);

      return report;

    } catch (error) {
      throw new Error(`Quality assessment failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Extract content for analysis from various formats
   */
  private extractContent(content: any): any {
    if (typeof content === 'string') {
      return { html: content, text: this.stripHtml(content) };
    }

    if (content.design) {
      return content.design;
    }

    if (content.html || content.css || content.js) {
      return content;
    }

    return { raw: content };
  }

  /**
   * Assess code quality
   */
  private async assessCodeQuality(content: any): Promise<{ score: number; issues: QualityIssue[] }> {
    const issues: QualityIssue[] = [];
    let score = 100;

    // Check HTML structure
    if (content.html) {
      const htmlIssues = this.analyzeHTML(content.html);
      issues.push(...htmlIssues);
    }

    // Check CSS quality
    if (content.css) {
      const cssIssues = this.analyzeCSS(content.css);
      issues.push(...cssIssues);
    }

    // Check JavaScript quality
    if (content.js) {
      const jsIssues = this.analyzeJavaScript(content.js);
      issues.push(...jsIssues);
    }

    // Calculate score based on issues
    score = Math.max(0, 100 - (issues.length * 5) - (issues.filter(i => i.severity === 'critical').length * 15));

    return { score, issues };
  }

  /**
   * Assess design quality
   */
  private async assessDesignQuality(content: any): Promise<{ score: number; issues: QualityIssue[] }> {
    const issues: QualityIssue[] = [];
    let score = 85; // Base score

    // Check visual hierarchy
    if (!this.hasVisualHierarchy(content)) {
      issues.push({
        type: 'warning',
        category: 'design',
        severity: 'major',
        message: 'Poor visual hierarchy - unclear content structure',
        auto_fixable: false,
        suggested_fix: 'Establish clear heading hierarchy and visual contrast'
      });
      score -= 10;
    }

    // Check color consistency
    if (!this.hasConsistentColors(content)) {
      issues.push({
        type: 'warning',
        category: 'design',
        severity: 'minor',
        message: 'Inconsistent color usage detected',
        auto_fixable: true,
        suggested_fix: 'Standardize color palette across the design'
      });
      score -= 5;
    }

    // Check spacing and layout
    if (!this.hasProperSpacing(content)) {
      issues.push({
        type: 'suggestion',
        category: 'design',
        severity: 'minor',
        message: 'Inconsistent spacing in layout',
        auto_fixable: true,
        suggested_fix: 'Use consistent spacing units and margins'
      });
      score -= 3;
    }

    return { score: Math.max(0, score), issues };
  }

  /**
   * Assess accessibility compliance
   */
  private async assessAccessibility(content: any): Promise<{ score: number; issues: QualityIssue[] }> {
    const issues: QualityIssue[] = [];
    let score = 100;

    if (!content.html) {
      return { score: 50, issues: [{
        type: 'error',
        category: 'accessibility',
        severity: 'critical',
        message: 'No HTML content to check for accessibility',
        auto_fixable: false
      }]};
    }

    // Check for alt text on images
    const imagesWithoutAlt = (content.html.match(/<img(?![^>]*alt=)[^>]*>/gi) || []).length;
    if (imagesWithoutAlt > 0) {
      issues.push({
        type: 'error',
        category: 'accessibility',
        severity: 'critical',
        message: `${imagesWithoutAlt} images missing alt text`,
        auto_fixable: true,
        suggested_fix: 'Add descriptive alt text to all images'
      });
      score -= imagesWithoutAlt * 10;
    }

    // Check for proper heading structure
    if (!this.hasProperHeadingStructure(content.html)) {
      issues.push({
        type: 'error',
        category: 'accessibility',
        severity: 'major',
        message: 'Improper heading structure - missing h1 or skipped levels',
        auto_fixable: true,
        suggested_fix: 'Ensure proper heading hierarchy starting with h1'
      });
      score -= 15;
    }

    // Check for form labels
    const inputsWithoutLabels = (content.html.match(/<input(?![^>]*id=)[^>]*>/gi) || []).length;
    if (inputsWithoutLabels > 0) {
      issues.push({
        type: 'error',
        category: 'accessibility',
        severity: 'major',
        message: `${inputsWithoutLabels} form inputs missing labels`,
        auto_fixable: true,
        suggested_fix: 'Add proper labels to all form inputs'
      });
      score -= inputsWithoutLabels * 8;
    }

    // Check color contrast
    if (!this.hasAdequateColorContrast(content)) {
      issues.push({
        type: 'warning',
        category: 'accessibility',
        severity: 'major',
        message: 'Insufficient color contrast detected',
        auto_fixable: false,
        suggested_fix: 'Increase contrast between text and background colors'
      });
      score -= 12;
    }

    return { score: Math.max(0, score), issues };
  }

  /**
   * Assess performance characteristics
   */
  private async assessPerformance(content: any): Promise<{ score: number; issues: QualityIssue[] }> {
    const issues: QualityIssue[] = [];
    let score = 90;

    // Check for large images
    if (content.html && this.hasLargeImages(content.html)) {
      issues.push({
        type: 'warning',
        category: 'performance',
        severity: 'minor',
        message: 'Large images detected - may impact load time',
        auto_fixable: true,
        suggested_fix: 'Compress images and implement lazy loading'
      });
      score -= 8;
    }

    // Check for unoptimized CSS/JS
    if (content.css && content.css.length > 10000) {
      issues.push({
        type: 'suggestion',
        category: 'performance',
        severity: 'minor',
        message: 'Large CSS file detected',
        auto_fixable: true,
        suggested_fix: 'Minify CSS and remove unused styles'
      });
      score -= 5;
    }

    // Check for render-blocking resources
    if (this.hasRenderBlockingResources(content)) {
      issues.push({
        type: 'warning',
        category: 'performance',
        severity: 'major',
        message: 'Render-blocking resources detected',
        auto_fixable: true,
        suggested_fix: 'Use async/defer attributes and optimize critical path'
      });
      score -= 10;
    }

    return { score: Math.max(0, score), issues };
  }

  /**
   * Assess user experience quality
   */
  private async assessUserExperience(content: any): Promise<{ score: number; issues: QualityIssue[] }> {
    const issues: QualityIssue[] = [];
    let score = 85;

    // Check for clear navigation
    if (!this.hasClearNavigation(content)) {
      issues.push({
        type: 'warning',
        category: 'ux',
        severity: 'major',
        message: 'Unclear navigation structure',
        auto_fixable: false,
        suggested_fix: 'Implement clear and consistent navigation'
      });
      score -= 12;
    }

    // Check for loading states
    if (!this.hasLoadingStates(content)) {
      issues.push({
        type: 'suggestion',
        category: 'ux',
        severity: 'minor',
        message: 'Missing loading states for async operations',
        auto_fixable: true,
        suggested_fix: 'Add loading indicators for better user feedback'
      });
      score -= 5;
    }

    // Check for error handling
    if (!this.hasErrorHandling(content)) {
      issues.push({
        type: 'warning',
        category: 'ux',
        severity: 'major',
        message: 'Poor error handling and user feedback',
        auto_fixable: true,
        suggested_fix: 'Implement proper error states and user feedback'
      });
      score -= 10;
    }

    return { score: Math.max(0, score), issues };
  }

  /**
   * Assess SEO quality
   */
  private async assessSEO(content: any): Promise<{ score: number; issues: QualityIssue[] }> {
    const issues: QualityIssue[] = [];
    let score = 80;

    if (!content.html) {
      return { score: 50, issues: [{
        type: 'warning',
        category: 'seo',
        severity: 'major',
        message: 'No HTML content to analyze for SEO',
        auto_fixable: false
      }]};
    }

    // Check for meta title
    if (!content.html.includes('<title>') || !content.html.match(/<title>[^<]+<\/title>/)) {
      issues.push({
        type: 'error',
        category: 'seo',
        severity: 'critical',
        message: 'Missing or empty page title',
        auto_fixable: true,
        suggested_fix: 'Add descriptive page title'
      });
      score -= 20;
    }

    // Check for meta description
    if (!content.html.includes('name="description"')) {
      issues.push({
        type: 'warning',
        category: 'seo',
        severity: 'major',
        message: 'Missing meta description',
        auto_fixable: true,
        suggested_fix: 'Add compelling meta description'
      });
      score -= 15;
    }

    // Check for heading structure (SEO benefit)
    if (!this.hasProperHeadingStructure(content.html)) {
      issues.push({
        type: 'warning',
        category: 'seo',
        severity: 'minor',
        message: 'Poor heading structure affects SEO',
        auto_fixable: true,
        suggested_fix: 'Use proper heading hierarchy for better SEO'
      });
      score -= 8;
    }

    return { score: Math.max(0, score), issues };
  }

  /**
   * Assess mobile responsiveness
   */
  private async assessMobileResponsive(content: any): Promise<{ score: number; issues: QualityIssue[] }> {
    const issues: QualityIssue[] = [];
    let score = 85;

    if (!content.css) {
      return { score: 60, issues: [{
        type: 'warning',
        category: 'design',
        severity: 'major',
        message: 'No CSS found - cannot assess responsiveness',
        auto_fixable: false
      }]};
    }

    // Check for viewport meta tag
    if (content.html && !content.html.includes('viewport')) {
      issues.push({
        type: 'error',
        category: 'design',
        severity: 'critical',
        message: 'Missing viewport meta tag',
        auto_fixable: true,
        suggested_fix: 'Add viewport meta tag for responsive design'
      });
      score -= 25;
    }

    // Check for media queries
    if (!content.css.includes('@media')) {
      issues.push({
        type: 'warning',
        category: 'design',
        severity: 'major',
        message: 'No media queries detected - not responsive',
        auto_fixable: false,
        suggested_fix: 'Implement responsive design with media queries'
      });
      score -= 20;
    }

    // Check for flexible units
    if (!this.usesFlexibleUnits(content.css)) {
      issues.push({
        type: 'suggestion',
        category: 'design',
        severity: 'minor',
        message: 'Consider using flexible units (rem, em, %, vw, vh)',
        auto_fixable: true,
        suggested_fix: 'Replace fixed pixel values with flexible units'
      });
      score -= 5;
    }

    return { score: Math.max(0, score), issues };
  }

  // Helper methods for analysis
  private analyzeHTML(html: string): QualityIssue[] {
    const issues: QualityIssue[] = [];
    
    // Check for unclosed tags
    const unclosedTags = html.match(/<(\w+)[^>]*>(?!.*<\/\1>)/g);
    if (unclosedTags) {
      issues.push({
        type: 'error',
        category: 'code',
        severity: 'major',
        message: `Unclosed HTML tags detected: ${unclosedTags.join(', ')}`,
        auto_fixable: true,
        suggested_fix: 'Close all HTML tags properly'
      });
    }

    // Check for deprecated attributes
    const deprecatedAttrs = html.match(/(align|bgcolor|border)\s*=/gi);
    if (deprecatedAttrs) {
      issues.push({
        type: 'warning',
        category: 'code',
        severity: 'minor',
        message: 'Deprecated HTML attributes found',
        auto_fixable: true,
        suggested_fix: 'Replace deprecated attributes with CSS'
      });
    }

    return issues;
  }

  private analyzeCSS(css: string): QualityIssue[] {
    const issues: QualityIssue[] = [];
    
    // Check for !important usage
    const importantCount = (css.match(/!important/g) || []).length;
    if (importantCount > 2) {
      issues.push({
        type: 'warning',
        category: 'code',
        severity: 'minor',
        message: `Excessive use of !important (${importantCount} times)`,
        auto_fixable: false,
        suggested_fix: 'Refactor CSS specificity instead of using !important'
      });
    }

    return issues;
  }

  private analyzeJavaScript(js: string): QualityIssue[] {
    const issues: QualityIssue[] = [];
    
    // Check for console.log statements
    const consoleLogs = (js.match(/console\.(log|warn|error)/g) || []).length;
    if (consoleLogs > 0) {
      issues.push({
        type: 'warning',
        category: 'code',
        severity: 'minor',
        message: `Console statements found (${consoleLogs})`,
        auto_fixable: true,
        suggested_fix: 'Remove console statements for production'
      });
    }

    return issues;
  }

  private hasVisualHierarchy(content: any): boolean {
    if (content.html) {
      const headings = content.html.match(/<h[1-6][^>]*>/g);
      return headings && headings.length > 0;
    }
    return false;
  }

  private hasConsistentColors(content: any): boolean {
    // Simplified check - in real implementation would analyze color usage
    return true;
  }

  private hasProperSpacing(content: any): boolean {
    // Simplified check - in real implementation would analyze spacing
    return true;
  }

  private hasProperHeadingStructure(html: string): boolean {
    const hasH1 = html.includes('<h1');
    const headings = html.match(/<h([1-6])[^>]*>/g);
    if (!headings || !hasH1) return false;
    
    // Check for skipped levels
    const levels = headings.map(h => parseInt(h.match(/<h([1-6])/)?.[1] || '0'));
    for (let i = 1; i < levels.length; i++) {
      if (levels[i] > levels[i-1] + 1) return false;
    }
    
    return true;
  }

  private hasAdequateColorContrast(content: any): boolean {
    // Simplified check - in real implementation would analyze color contrast
    return true;
  }

  private hasLargeImages(html: string): boolean {
    // Check for large image attributes
    return html.includes('width="') || html.includes('height=');
  }

  private hasRenderBlockingResources(content: any): boolean {
    // Simplified check - in real implementation would analyze resource loading
    return false;
  }

  private hasClearNavigation(content: any): boolean {
    if (content.html) {
      return content.html.includes('nav') || content.html.includes('<ul');
    }
    return false;
  }

  private hasLoadingStates(content: any): boolean {
    // Check for loading indicators or skeleton screens
    const js = content.js || '';
    return js.includes('loading') || js.includes('skeleton');
  }

  private hasErrorHandling(content: any): boolean {
    const js = content.js || '';
    return js.includes('try') || js.includes('catch') || js.includes('error');
  }

  private usesFlexibleUnits(css: string): boolean {
    return css.includes('rem') || css.includes('em') || css.includes('%') || css.includes('vw') || css.includes('vh');
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '');
  }

  private calculateOverallScore(metrics: QualityMetrics): number {
    const weights = {
      code_quality: 0.2,
      design_quality: 0.15,
      accessibility: 0.25,
      performance: 0.2,
      user_experience: 0.15,
      seo_score: 0.05
    };

    return Math.round(
      Object.entries(weights).reduce((score, [key, weight]) => 
        score + (metrics[key as keyof QualityMetrics] * weight), 0
      )
    );
  }

  private meetsThresholds(metrics: QualityMetrics): boolean {
    return (
      metrics.overall_score >= this.thresholds.overall &&
      metrics.code_quality >= this.thresholds.code_quality &&
      metrics.design_quality >= this.thresholds.design_quality &&
      metrics.accessibility >= this.thresholds.accessibility &&
      metrics.performance >= this.thresholds.performance &&
      metrics.user_experience >= this.thresholds.user_experience
    );
  }

  private generateSuggestions(metrics: QualityMetrics, issues: QualityIssue[]): string[] {
    const suggestions: string[] = [];

    if (metrics.accessibility < 90) {
      suggestions.push('Focus on improving accessibility compliance');
    }

    if (metrics.performance < 75) {
      suggestions.push('Optimize assets and implement performance best practices');
    }

    if (metrics.code_quality < 75) {
      suggestions.push('Review and refactor code for better quality');
    }

    const criticalIssues = issues.filter(i => i.severity === 'critical');
    if (criticalIssues.length > 0) {
      suggestions.push(`Address ${criticalIssues.length} critical issues immediately`);
    }

    return suggestions;
  }

  private generateRetryRecommendations(
    metrics: QualityMetrics,
    issues: QualityIssue[],
    step?: AgentStep,
    context?: AgentContext
  ): RetryRecommendation[] {
    const recommendations: RetryRecommendation[] = [];

    // Based on quality scores, suggest parameter changes
    if (metrics.accessibility < 90) {
      recommendations.push({
        parameter: 'accessibility_focus',
        current_value: false,
        suggested_value: true,
        reason: 'Accessibility score below threshold',
        confidence: 0.9
      });
    }

    if (metrics.performance < 75) {
      recommendations.push({
        parameter: 'optimization_level',
        current_value: 'basic',
        suggested_value: 'aggressive',
        reason: 'Performance needs improvement',
        confidence: 0.85
      });
    }

    // Based on specific issues
    const autoFixableIssues = issues.filter(i => i.auto_fixable);
    if (autoFixableIssues.length > 0) {
      recommendations.push({
        parameter: 'auto_fix',
        current_value: false,
        suggested_value: true,
        reason: `${autoFixableIssues.length} auto-fixable issues detected`,
        confidence: 0.95
      });
    }

    return recommendations;
  }

  private estimateFixTime(issues: QualityIssue[]): number {
    const times = {
      critical: 300, // 5 minutes
      major: 120,    // 2 minutes
      minor: 30      // 30 seconds
    };

    return issues.reduce((total, issue) => {
      return total + (times[issue.severity] || 60);
    }, 0);
  }

  private logQualityAssessment(report: QualityReport, duration: number): void {
    console.log(`Quality assessment completed in ${duration}ms:`);
    console.log(`Overall Score: ${report.score}/100`);
    console.log(`Issues Found: ${report.issues.length}`);
    console.log(`Auto-fixes Available: ${report.auto_fixes_available}`);
  }
}

export default QualityScorer;

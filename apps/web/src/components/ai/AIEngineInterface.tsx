/**
 * DesignOS AI Engine - Main Interface Component
 * Complete AI-powered design generation interface with all features
 */

'use client';

import React, { useState, useCallback } from 'react';
import { Wand2, Settings, Sparkles, Zap, Target, Palette, Layers, ChevronRight, ArrowRight, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { DesignType, AestheticStyle, MatchingCriteria, matchStyles, createCompletePrompt, validateDesignRequest } from '@/lib/ai-engine';
import { DesignTypeSelector } from './DesignTypeSelector';
import { AestheticStyleSelector } from './AestheticStyleSelector';
import { cn } from '@/lib/utils';

interface AIEngineInterfaceProps {
  onGenerate?: (prompt: string, options: any) => void;
  isGenerating?: boolean;
  className?: string;
}

export function AIEngineInterface({ onGenerate, isGenerating = false, className }: AIEngineInterfaceProps) {
  const [selectedDesignType, setSelectedDesignType] = useState<DesignType | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<AestheticStyle | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [matchingCriteria, setMatchingCriteria] = useState<MatchingCriteria>({
    targetAudience: [],
    brandPersonality: [],
    technicalConstraints: {},
    userPreferences: {},
    projectRequirements: {}
  });
  const [customPrompt, setCustomPrompt] = useState('');
  const [styleRecommendation, setStyleRecommendation] = useState<any>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  // Steps for the generation process
  const steps = [
    { id: 1, name: 'Design Type', icon: <Target className="w-4 h-4" /> },
    { id: 2, name: 'Aesthetic Style', icon: <Palette className="w-4 h-4" /> },
    { id: 3, name: 'Customization', icon: <Settings className="w-4 h-4" /> },
    { id: 4, name: 'Generate', icon: <Wand2 className="w-4 h-4" /> }
  ];

  // Handle design type selection
  const handleDesignTypeSelect = useCallback((type: DesignType) => {
    setSelectedDesignType(type);
    setCurrentStep(2);
    
    // Generate style recommendations based on design type
    const criteria: MatchingCriteria = {
      industry: type.industryFocus[0],
      targetAudience: type.targetAudience,
      brandPersonality: [],
      technicalConstraints: {},
      userPreferences: {},
      projectRequirements: {}
    };
    
    try {
      const recommendation = matchStyles(type, criteria);
      setStyleRecommendation(recommendation);
      
      // Auto-select the top recommended style if none is selected
      if (!selectedStyle && recommendation.primary) {
        setSelectedStyle(recommendation.primary.style);
      }
    } catch (error) {
      console.error('Error generating style recommendations:', error);
    }
  }, [selectedStyle]);

  // Handle style selection
  const handleStyleSelect = useCallback((style: AestheticStyle) => {
    setSelectedStyle(style);
    setCurrentStep(3);
  }, []);

  // Validate and prepare generation
  const handleGenerate = useCallback(() => {
    setErrors([]);
    
    if (!selectedDesignType || !selectedStyle) {
      setErrors(['Please select both a design type and aesthetic style']);
      return;
    }

    // Validate the request
    const validation = validateDesignRequest(selectedDesignType.id, selectedStyle, matchingCriteria);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    // Prepare the generation prompt
    const variables = {
      companyName: customPrompt || 'Your Company',
      productDescription: customPrompt || 'Your product/service',
      targetAudience: matchingCriteria.targetAudience.join(', ') || 'General audience',
      keyFeatures: customPrompt || 'Key features will be generated'
    };

    try {
      const prompt = createCompletePrompt(
        selectedDesignType,
        selectedStyle,
        variables,
        matchingCriteria.industry
      );
      
      setGeneratedPrompt(prompt);
      setCurrentStep(4);
      
      // Call the onGenerate callback if provided
      if (onGenerate) {
        onGenerate(prompt, {
          designType: selectedDesignType,
          aestheticStyle: selectedStyle,
          criteria: matchingCriteria,
          variables
        });
      }
    } catch (error) {
      console.error('Error preparing generation:', error);
      setErrors(['Failed to prepare generation prompt']);
    }
  }, [selectedDesignType, selectedStyle, matchingCriteria, customPrompt, onGenerate]);

  // Update matching criteria
  const updateCriteria = useCallback((updates: Partial<MatchingCriteria>) => {
    setMatchingCriteria(prev => ({ ...prev, ...updates }));
  }, []);

  // Get step status
  const getStepStatus = (stepId: number) => {
    if (stepId < currentStep) return 'completed';
    if (stepId === currentStep) return 'active';
    return 'pending';
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Progress Steps */}
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex items-center gap-2">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center transition-colors',
                getStepStatus(step.id) === 'completed' && 'bg-[var(--gold)] text-[var(--dark)]',
                getStepStatus(step.id) === 'active' && 'bg-[var(--gold)]/20 border-2 border-[var(--gold)] text-[var(--gold)]',
                getStepStatus(step.id) === 'pending' && 'bg-[var(--dark2)] border-2 border-[var(--border)] text-[var(--text-muted)]'
              )}>
                {getStepStatus(step.id) === 'completed' ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  step.icon
                )}
              </div>
              <span className={cn(
                'text-sm font-medium',
                getStepStatus(step.id) === 'active' && 'text-[var(--text)]',
                getStepStatus(step.id) !== 'active' && 'text-[var(--text-muted)]'
              )}>
                {step.name}
              </span>
            </div>
            
            {index < steps.length - 1 && (
              <div className={cn(
                'flex-1 h-0.5 mx-4',
                getStepStatus(step.id) === 'completed' ? 'bg-[var(--gold)]' : 'bg-[var(--border)]'
              )} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Error Display */}
      {errors.length > 0 && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
            <div>
              <h4 className="font-medium text-red-400 mb-1">Generation Errors</h4>
              <ul className="text-sm text-red-300 space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Step Content */}
      <div className="min-h-[400px]">
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-[var(--text)] mb-2">Choose Your Design Type</h2>
              <p className="text-[var(--text-muted)] mb-6">
                Select the type of design you want to create. Each type has specific features and best practices.
              </p>
            </div>
            
            <DesignTypeSelector
              selectedType={selectedDesignType || undefined}
              onTypeSelect={handleDesignTypeSelect}
              showCategories={true}
              showComplexity={true}
            />
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold text-[var(--text)] mb-2">Select Aesthetic Style</h2>
              <p className="text-[var(--text-muted)] mb-6">
                Choose the visual style that best matches your brand and design goals.
              </p>
            </div>
            
            {selectedDesignType && (
              <AestheticStyleSelector
                selectedStyle={selectedStyle || undefined}
                onStyleSelect={handleStyleSelect}
                primaryDesignType={selectedDesignType.name}
                showCompatibility={true}
                showDifficulty={true}
                showPreviews={true}
              />
            )}
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-[var(--text)] mb-2">Customize Your Design</h2>
              <p className="text-[var(--text-muted)] mb-6">
                Provide additional details to personalize your design generation.
              </p>
            </div>

            {/* Custom Prompt */}
            <div>
              <label className="block text-sm font-medium text-[var(--text)] mb-2">
                Custom Description (Optional)
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Describe your specific requirements, brand details, or any special features you want..."
                className="w-full px-4 py-3 bg-[var(--dark2)] border border-[var(--border)] rounded-lg focus:outline-none focus:border-[var(--gold)] text-[var(--text)] placeholder-[var(--text-muted)] resize-none"
                rows={4}
              />
            </div>

            {/* Target Audience */}
            <div>
              <label className="block text-sm font-medium text-[var(--text)] mb-2">
                Target Audience
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {['General consumers', 'Tech-savvy users', 'Business professionals', 'Creative professionals', 'Young adults', 'Health-conscious users'].map((audience) => (
                  <label key={audience} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={matchingCriteria.targetAudience.includes(audience)}
                      onChange={(e) => {
                        const newAudience = e.target.checked
                          ? [...matchingCriteria.targetAudience, audience]
                          : matchingCriteria.targetAudience.filter(a => a !== audience);
                        updateCriteria({ targetAudience: newAudience });
                      }}
                      className="rounded border-[var(--border)] bg-[var(--dark2)] text-[var(--gold)] focus:ring-[var(--gold)]"
                    />
                    <span className="text-sm text-[var(--text)]">{audience}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Brand Personality */}
            <div>
              <label className="block text-sm font-medium text-[var(--text)] mb-2">
                Brand Personality
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {['Innovative', 'Luxurious', 'Trustworthy', 'Playful', 'Professional', 'Edgy', 'Minimalist', 'Bold'].map((personality) => (
                  <label key={personality} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={matchingCriteria.brandPersonality.includes(personality)}
                      onChange={(e) => {
                        const newPersonality = e.target.checked
                          ? [...matchingCriteria.brandPersonality, personality]
                          : matchingCriteria.brandPersonality.filter(p => p !== personality);
                        updateCriteria({ brandPersonality: newPersonality });
                      }}
                      className="rounded border-[var(--border)] bg-[var(--dark2)] text-[var(--gold)] focus:ring-[var(--gold)]"
                    />
                    <span className="text-sm text-[var(--text)]">{personality}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Technical Constraints */}
            <div>
              <label className="block text-sm font-medium text-[var(--text)] mb-2">
                Technical Preferences
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Complexity Level</label>
                  <select
                    value={matchingCriteria.technicalConstraints.maxComplexity || 5}
                    onChange={(e) => updateCriteria({
                      technicalConstraints: {
                        ...matchingCriteria.technicalConstraints,
                        maxComplexity: parseInt(e.target.value)
                      }
                    })}
                    className="w-full px-3 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg focus:outline-none focus:border-[var(--gold)] text-[var(--text)]"
                  >
                    <option value={3}>Simple (1-3)</option>
                    <option value={5}>Moderate (4-6)</option>
                    <option value={8}>Complex (7-8)</option>
                    <option value={10}>Expert (9-10)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Animation Preference</label>
                  <select
                    value={matchingCriteria.technicalConstraints.animationPreference || 'moderate'}
                    onChange={(e) => updateCriteria({
                      technicalConstraints: {
                        ...matchingCriteria.technicalConstraints,
                        animationPreference: e.target.value as any
                      }
                    })}
                    className="w-full px-3 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg focus:outline-none focus:border-[var(--gold)] text-[var(--text)]"
                  >
                    <option value="minimal">Minimal</option>
                    <option value="moderate">Moderate</option>
                    <option value="extensive">Extensive</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Summary */}
            {(selectedDesignType || selectedStyle) && (
              <div className="p-4 bg-[var(--dark2)] border border-[var(--border)] rounded-lg">
                <h3 className="font-medium text-[var(--text)] mb-2">Selection Summary</h3>
                <div className="space-y-1 text-sm text-[var(--text-muted)]">
                  {selectedDesignType && (
                    <div>Design: <span className="text-[var(--text)]">{selectedDesignType.name}</span></div>
                  )}
                  {selectedStyle && (
                    <div>Style: <span className="text-[var(--text)]">{selectedStyle.replace('-', ' ')}</span></div>
                  )}
                  {matchingCriteria.targetAudience.length > 0 && (
                    <div>Audience: <span className="text-[var(--text)]">{matchingCriteria.targetAudience.join(', ')}</span></div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-[var(--text)] mb-2">Ready to Generate</h2>
              <p className="text-[var(--text-muted)] mb-6">
                Your design is ready to be generated with the AI engine.
              </p>
            </div>

            {/* Generation Preview */}
            <div className="p-4 bg-[var(--dark2)] border border-[var(--border)] rounded-lg">
              <h3 className="font-medium text-[var(--text)] mb-2">Generation Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Design Type:</span>
                  <span className="text-[var(--text)]">{selectedDesignType?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Aesthetic Style:</span>
                  <span className="text-[var(--text)]">{selectedStyle?.replace('-', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Complexity:</span>
                  <span className="text-[var(--text)]">{selectedDesignType?.complexity}</span>
                </div>
                {customPrompt && (
                  <div>
                    <span className="text-[var(--text-muted)]">Custom Details:</span>
                    <p className="text-[var(--text)] mt-1">{customPrompt}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Generated Prompt Preview */}
            {generatedPrompt && (
              <div className="p-4 bg-[var(--dark)] border border-[var(--border)] rounded-lg">
                <h3 className="font-medium text-[var(--text)] mb-2">AI Prompt Preview</h3>
                <div className="text-sm text-[var(--text-muted)] max-h-40 overflow-y-auto">
                  <pre className="whitespace-pre-wrap">{generatedPrompt.substring(0, 500)}...</pre>
                </div>
              </div>
            )}

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 bg-[var(--gold)] text-[var(--dark)] font-semibold rounded-lg hover:bg-[var(--gold-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Design...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  Generate Design
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
          disabled={currentStep === 1}
          className="px-4 py-2 bg-[var(--dark2)] border border-[var(--border)] rounded-lg hover:border-[var(--gold)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          Previous
        </button>
        
        {currentStep < 4 && (
          <button
            onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
            disabled={
              (currentStep === 1 && !selectedDesignType) ||
              (currentStep === 2 && !selectedStyle)
            }
            className="px-4 py-2 bg-[var(--gold)] text-[var(--dark)] font-semibold rounded-lg hover:bg-[var(--gold-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            Next Step
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}


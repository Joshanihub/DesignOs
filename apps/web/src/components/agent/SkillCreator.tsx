'use client';

import React, { useState } from 'react';
import { Save, Plus, Trash2, Copy, Download, Upload } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface CustomSkill {
  id: string;
  name: string;
  description: string;
  trigger_patterns: string[];
  system_prompt: string;
  output_format: string;
  constraints: string[];
  created_at: string;
  updated_at: string;
  is_public: boolean;
}

interface SkillCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (skill: CustomSkill) => void;
  initialSkill?: CustomSkill;
}

export default function SkillCreator({ isOpen, onClose, onSave, initialSkill }: SkillCreatorProps) {
  const [skill, setSkill] = useState<CustomSkill>(
    initialSkill || {
      id: '',
      name: '',
      description: '',
      trigger_patterns: [],
      system_prompt: '',
      output_format: 'text',
      constraints: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_public: false,
    }
  );

  const [newTrigger, setNewTrigger] = useState('');
  const [newConstraint, setNewConstraint] = useState('');
  const { toast } = useToast();

  const addTriggerPattern = () => {
    if (newTrigger.trim() && !skill.trigger_patterns.includes(newTrigger.trim())) {
      setSkill(prev => ({
        ...prev,
        trigger_patterns: [...prev.trigger_patterns, newTrigger.trim()],
        updated_at: new Date().toISOString(),
      }));
      setNewTrigger('');
    }
  };

  const removeTriggerPattern = (index: number) => {
    setSkill(prev => ({
      ...prev,
      trigger_patterns: prev.trigger_patterns.filter((_, i) => i !== index),
      updated_at: new Date().toISOString(),
    }));
  };

  const addConstraint = () => {
    if (newConstraint.trim() && !skill.constraints.includes(newConstraint.trim())) {
      setSkill(prev => ({
        ...prev,
        constraints: [...prev.constraints, newConstraint.trim()],
        updated_at: new Date().toISOString(),
      }));
      setNewConstraint('');
    }
  };

  const removeConstraint = (index: number) => {
    setSkill(prev => ({
      ...prev,
      constraints: prev.constraints.filter((_, i) => i !== index),
      updated_at: new Date().toISOString(),
    }));
  };

  const handleSave = () => {
    if (!skill.name.trim() || !skill.system_prompt.trim()) {
      toast({
        title: "Validation Error",
        description: "Name and system prompt are required",
        variant: "destructive"
      });
      return;
    }

    const skillToSave = {
      ...skill,
      id: skill.id || `custom_${Date.now()}`,
      name: skill.name.trim(),
      description: skill.description.trim(),
      trigger_patterns: skill.trigger_patterns.filter(p => p.trim()),
      system_prompt: skill.system_prompt.trim(),
      updated_at: new Date().toISOString(),
    };

    onSave?.(skillToSave);
    onClose();
  };

  const exportSkill = () => {
    const dataStr = JSON.stringify(skill, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${skill.name.toLowerCase().replace(/\s+/g, '_')}_skill.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importSkill = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        setSkill({
          ...imported,
          id: skill.id || `custom_${Date.now()}`,
          updated_at: new Date().toISOString(),
        });
      } catch (error) {
        toast({
          title: "Import Error",
          description: "Invalid skill file format",
          variant: "destructive"
        });
      }
    };
    reader.readAsText(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--dark)] border border-[var(--border)] rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <h2 className="text-xl font-semibold text-[var(--text)] flex items-center gap-2">
            {initialSkill ? 'Edit Custom Skill' : 'Create Custom Skill'}
            <Plus className="w-5 h-5 text-[var(--gold)]" />
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={exportSkill}
              className="text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
              title="Export skill"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => document.getElementById('skill-import')?.click()}
              className="text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
              title="Import skill"
            >
              <Upload className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        {/* Hidden file input */}
        <input
          id="skill-import"
          type="file"
          accept=".json"
          onChange={importSkill}
          className="hidden"
        />

        {/* Form */}
        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text)] mb-2">
                Skill Name *
              </label>
              <input
                type="text"
                value={skill.name}
                onChange={(e) => setSkill(prev => ({ ...prev, name: e.target.value, updated_at: new Date().toISOString() }))}
                placeholder="e.g., Social Media Post Generator"
                className="w-full bg-[var(--dark2)] border border-[var(--border)] rounded-lg px-4 py-3 text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text)] mb-2">
                Description
              </label>
              <textarea
                value={skill.description}
                onChange={(e) => setSkill(prev => ({ ...prev, description: e.target.value, updated_at: new Date().toISOString() }))}
                placeholder="Describe what this skill does..."
                rows={3}
                className="w-full bg-[var(--dark2)] border border-[var(--border)] rounded-lg px-4 py-3 text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text)] mb-2">
                Output Format
              </label>
              <select
                value={skill.output_format}
                onChange={(e) => setSkill(prev => ({ ...prev, output_format: e.target.value, updated_at: new Date().toISOString() }))}
                className="w-full bg-[var(--dark2)] border border-[var(--border)] rounded-lg px-4 py-3 text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
              >
                <option value="text">Text</option>
                <option value="html">HTML</option>
                <option value="json">JSON</option>
                <option value="analysis">Analysis</option>
                <option value="code">Code</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is-public"
                checked={skill.is_public}
                onChange={(e) => setSkill(prev => ({ ...prev, is_public: e.target.checked, updated_at: new Date().toISOString() }))}
                className="w-4 h-4 text-[var(--gold)] bg-[var(--dark2)] border-[var(--border)] rounded focus:ring-[var(--gold)]"
              />
              <label htmlFor="is-public" className="text-sm text-[var(--text)]">
                Make this skill public (share with team)
              </label>
            </div>
          </div>

          {/* Trigger Patterns */}
          <div>
            <label className="block text-sm font-medium text-[var(--text)] mb-2">
              Trigger Patterns
            </label>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Words or phrases that will trigger this skill (e.g., "social media", "post", "generate")
            </p>
            <div className="space-y-2">
              {skill.trigger_patterns.map((pattern, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="flex-1 bg-[var(--mid)] text-[var(--text)] px-3 py-2 rounded-lg border border-[var(--border)]">
                    {pattern}
                  </span>
                  <button
                    onClick={() => removeTriggerPattern(index)}
                    className="text-red-400 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newTrigger}
                  onChange={(e) => setNewTrigger(e.target.value)}
                  placeholder="Add trigger word..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTriggerPattern();
                    }
                  }}
                  className="flex-1 bg-[var(--dark2)] border border-[var(--border)] rounded-lg px-3 py-2 text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                />
                <button
                  onClick={addTriggerPattern}
                  disabled={!newTrigger.trim()}
                  className="bg-[var(--gold)] text-[var(--dark)] px-4 py-2 rounded-lg hover:bg-[var(--gold-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* System Prompt */}
          <div>
            <label className="block text-sm font-medium text-[var(--text)] mb-2">
              System Prompt *
            </label>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Detailed instructions for the AI on how to execute this skill. Be specific about inputs, outputs, and constraints.
            </p>
            <textarea
              value={skill.system_prompt}
              onChange={(e) => setSkill(prev => ({ ...prev, system_prompt: e.target.value, updated_at: new Date().toISOString() }))}
              placeholder="You are an expert social media manager. Generate engaging posts based on the user's input..."
              rows={8}
              className="w-full bg-[var(--dark2)] border border-[var(--border)] rounded-lg px-4 py-3 text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] font-mono text-sm resize-none"
            />
          </div>

          {/* Constraints */}
          <div>
            <label className="block text-sm font-medium text-[var(--text)] mb-2">
              Constraints
            </label>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Rules and limitations for the skill execution (e.g., "keep posts under 280 characters")
            </p>
            <div className="space-y-2">
              {skill.constraints.map((constraint, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="flex-1 bg-[var(--mid)] text-[var(--text)] px-3 py-2 rounded-lg border border-[var(--border)]">
                    {constraint}
                  </span>
                  <button
                    onClick={() => removeConstraint(index)}
                    className="text-red-400 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newConstraint}
                  onChange={(e) => setNewConstraint(e.target.value)}
                  placeholder="Add constraint..."
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addConstraint();
                    }
                  }}
                  className="flex-1 bg-[var(--dark2)] border border-[var(--border)] rounded-lg px-3 py-2 text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
                />
                <button
                  onClick={addConstraint}
                  disabled={!newConstraint.trim()}
                  className="bg-[var(--gold)] text-[var(--dark)] px-4 py-2 rounded-lg hover:bg-[var(--gold-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-[var(--border)]">
          <div className="text-xs text-[var(--text-muted)]">
            {skill.id ? `Last updated: ${new Date(skill.updated_at).toLocaleString()}` : 'New skill'}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="bg-[var(--mid)] text-[var(--text-muted)] px-6 py-2 rounded-lg hover:text-[var(--text)] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!skill.name.trim() || !skill.system_prompt.trim()}
              className="bg-[var(--gold)] text-[var(--dark)] px-6 py-2 rounded-lg font-semibold hover:bg-[var(--gold-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {initialSkill ? 'Update Skill' : 'Create Skill'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


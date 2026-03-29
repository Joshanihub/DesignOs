import { NextRequest, NextResponse } from 'next/server';
import { Anthropic } from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';

interface SkillRequest {
  prompt: string;
  context?: Record<string, any>;
  skill?: string;
}

interface SkillResult {
  success: boolean;
  html?: string;
  metadata?: {
    title: string;
    description: string;
    tags: string[];
    framework?: string;
    score?: number;
  };
  score?: number;
  suggestions?: string[];
  tools_used?: string[];
  execution_time?: number;
  [key: string]: any;
}

interface SkillConfig {
  name: string;
  trigger_patterns: string[];
  output_format: string;
  requires_tools: string[];
}

class SkillRouter {
  private anthropic: Anthropic;
  private skillsPath: string;

  constructor() {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || '',
    });
    this.skillsPath = path.join(process.cwd(), 'apps', 'agents', 'skills');
  }

  async classifyIntent(prompt: string): Promise<string> {
    const skills = await this.loadSkills();
    const skillList = Object.keys(skills).map(key => ({
      name: key,
      patterns: skills[key].trigger_patterns
    }));

    const classificationPrompt = `
Classify this user request into one of these skill categories:

${skillList.map(skill => `- ${skill.name}: ${skill.patterns.join(', ')}`).join('\n')}

User request: "${prompt}"

Return only the skill name that best matches the user's intent.
`;

    try {
      const response = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 100,
        messages: [
          {
            role: 'user',
            content: classificationPrompt,
          },
        ],
      });

      const classifiedSkill = response.content[0].type === 'text' 
        ? response.content[0].text.trim().toLowerCase()
        : '';

      // Validate the classified skill exists
      if (skills[classifiedSkill]) {
        return classifiedSkill;
      }

      // Default to design-generation if classification fails
      return 'design-generation';
    } catch (error) {
      console.error('Intent classification failed:', error);
      return 'design-generation';
    }
  }

  async loadSkills(): Promise<Record<string, SkillConfig>> {
    const skills: Record<string, SkillConfig> = {};
    
    try {
      const skillFolders = fs.readdirSync(this.skillsPath);
      
      for (const folder of skillFolders) {
        const skillMdPath = path.join(this.skillsPath, folder, 'SKILL.md');
        
        if (fs.existsSync(skillMdPath)) {
          const content = fs.readFileSync(skillMdPath, 'utf-8');
          const config = this.parseSkillMarkdown(content);
          skills[folder] = config;
        }
      }
    } catch (error) {
      console.error('Failed to load skills:', error);
    }

    return skills;
  }

  private parseSkillMarkdown(content: string): SkillConfig {
    const config: Partial<SkillConfig> = {};
    
    // Extract YAML frontmatter
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (frontmatterMatch) {
      const frontmatter = frontmatterMatch[1];
      
      // Parse name
      const nameMatch = frontmatter.match(/name:\s*(.+)/);
      if (nameMatch) config.name = nameMatch[1].trim();
      
      // Parse trigger patterns
      const triggerMatch = frontmatter.match(/trigger_patterns:\s*\[(.*?)\]/);
      if (triggerMatch) {
        config.trigger_patterns = triggerMatch[1]
          .split(',')
          .map(pattern => pattern.trim().replace(/['"]/g, ''));
      }
      
      // Parse output format
      const outputMatch = frontmatter.match(/output_format:\s*(.+)/);
      if (outputMatch) config.output_format = outputMatch[1].trim();
      
      // Parse required tools
      const toolsMatch = frontmatter.match(/requires_tools:\s*\[(.*?)\]/);
      if (toolsMatch) {
        config.requires_tools = toolsMatch[1]
          .split(',')
          .map(tool => tool.trim().replace(/['"]/g, ''));
      }
    }

    return config as SkillConfig;
  }

  async executeSkill(skillName: string, prompt: string, context?: Record<string, any>): Promise<SkillResult> {
    const startTime = Date.now();

    try {
      return {
        success: true,
        metadata: {
          title: `${skillName} queued`,
          description: 'Phase 1 keeps agent routing stable while the runtime registry is consolidated.',
          tags: [skillName, 'phase-1'],
        },
        suggestions: [
          `Skill "${skillName}" was classified successfully.`,
          'The dynamic skill runtime is being consolidated before execution is re-enabled.',
        ],
        execution_time: Date.now() - startTime,
      };
    } catch (error) {
      console.error(`Skill execution error for ${skillName}:`, error);
      
      return {
        success: false,
        suggestions: [`Error executing ${skillName}: ${error instanceof Error ? error.message : 'Unknown error'}`],
        execution_time: Date.now() - startTime,
      };
    }
  }

  async planMultiStepTask(prompt: string): Promise<{ steps: string[]; skills: string[] }> {
    const planningPrompt = `
Break down this complex task into sequential steps and identify the required skills for each step:

Available skills:
- design-generation: Create designs from scratch
- accessibility-fix: Fix accessibility issues
- code-conversion: Convert between frameworks
- design-critique: Analyze and score designs
- image-analysis: Analyze visual designs
- responsive-fix: Fix responsive issues
- performance-optimize: Optimize for speed
- copy-generation: Generate marketing copy
- brand-extraction: Extract brand elements
- seo-optimize: Optimize for search engines

User request: "${prompt}"

Return a JSON object with:
{
  "steps": ["Step 1 description", "Step 2 description", ...],
  "skills": ["skill-name-1", "skill-name-2", ...]
}
`;

    try {
      const response = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: planningPrompt,
          },
        ],
      });

      const planText = response.content[0].type === 'text' ? response.content[0].text : '{}';
      
      try {
        return JSON.parse(planText);
      } catch {
        // Fallback to single step
        return {
          steps: [prompt],
          skills: ['design-generation'],
        };
      }
    } catch (error) {
      console.error('Multi-step planning failed:', error);
      return {
        steps: [prompt],
        skills: ['design-generation'],
      };
    }
  }

  async executeMultiStepTask(prompt: string): Promise<SkillResult[]> {
    const plan = await this.planMultiStepTask(prompt);
    const results: SkillResult[] = [];

    for (let i = 0; i < plan.steps.length; i++) {
      const step = plan.steps[i];
      const skill = plan.skills[i];

      // Pass previous results as context
      const context = {
        step,
        stepNumber: i + 1,
        totalSteps: plan.steps.length,
        previousResults: results.slice(-1),
      };

      const result = await this.executeSkill(skill, step, context);
      results.push(result);

      // Stop if a step fails
      if (!result.success) {
        break;
      }
    }

    return results;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: SkillRequest = await request.json();
    
    if (!body.prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const router = new SkillRouter();
    
    // Check if this is a multi-step task
    const isMultiStep = await router.planMultiStepTask(body.prompt).then(plan => plan.steps.length > 1);
    
    let result;
    
    if (isMultiStep) {
      const results = await router.executeMultiStepTask(body.prompt);
      
      result = {
        success: results.every(r => r.success),
        metadata: {
          title: 'Multi-step Task Execution',
          description: `Executed ${results.length} steps`,
          tags: ['multi-step', 'automation'],
          framework: 'agent',
          score: results.reduce((sum, r) => sum + (r.score || 0), 0) / results.length,
        },
        score: results.reduce((sum, r) => sum + (r.score || 0), 0) / results.length,
        suggestions: results.flatMap(r => r.suggestions || []),
        tools_used: [...new Set(results.flatMap(r => r.tools_used || []))],
        execution_time: results.reduce((sum, r) => sum + (r.execution_time || 0), 0),
        multi_step_results: results,
        steps_executed: results.length,
      };
    } else {
      // Single skill execution
      const skillName = body.skill || await router.classifyIntent(body.prompt);
      result = await router.executeSkill(skillName, body.prompt, body.context);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Agent API error:', error);
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error',
        suggestions: ['Please try again or contact support'],
      },
      { status: 500 }
    );
  }
}

// GET endpoint for skill discovery
export async function GET() {
  try {
    const router = new SkillRouter();
    const skills = await router.loadSkills();
    
    return NextResponse.json({
      skills: Object.keys(skills),
      configurations: skills,
      version: '1.0.0',
      status: 'active',
    });
  } catch (error) {
    console.error('Skill discovery error:', error);
    
    return NextResponse.json(
      { error: 'Failed to load skills' },
      { status: 500 }
    );
  }
}

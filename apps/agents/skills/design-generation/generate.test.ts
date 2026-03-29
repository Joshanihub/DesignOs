import { DesignGenerationSkill } from './generate';

describe('DesignGenerationSkill', () => {
  let skill: DesignGenerationSkill;

  beforeEach(() => {
    skill = new DesignGenerationSkill();
  });

  describe('generate', () => {
    it('should generate a design with basic context', async () => {
      const context = {
        prompt: 'Create a modern landing page for a tech startup',
      };

      const result = await skill.generate(context);

      expect(result.success).toBe(true);
      expect(result.html).toBeDefined();
      expect(result.metadata).toBeDefined();
      expect(result.score).toBeGreaterThan(0);
      expect(result.execution_time).toBeGreaterThan(0);
    });

    it('should handle enriched context properly', async () => {
      const context = {
        prompt: 'Create a portfolio website',
        designType: 'portfolio',
        industry: 'creative',
        aesthetic: 'modern',
        colorDirection: 'dark with gold accents',
      };

      const result = await skill.generate(context);

      expect(result.success).toBe(true);
      expect(result.metadata?.tags).toContain('portfolio');
      expect(result.metadata?.tags).toContain('creative');
    });

    it('should handle API errors gracefully', async () => {
      // Mock invalid API key to trigger error
      process.env.ANTHROPIC_API_KEY = 'invalid-key';

      const context = {
        prompt: 'Create a simple page',
      };

      const result = await skill.generate(context);

      expect(result.success).toBe(false);
      expect(result.suggestions).toBeDefined();
      expect(result.suggestions![0]).toContain('Error');
    });
  });

  describe('context enrichment', () => {
    it('should infer design type from prompt', async () => {
      const context = {
        prompt: 'Create a dashboard for analytics',
      };

      const result = await skill.generate(context);
      expect(result.metadata?.tags).toContain('dashboard');
    });

    it('should infer industry from prompt', async () => {
      const context = {
        prompt: 'Build a healthcare website',
      };

      const result = await skill.generate(context);
      expect(result.metadata?.tags).toContain('healthcare');
    });
  });

  describe('quality scoring', () => {
    it('should score higher for complete HTML structures', async () => {
      const context = {
        prompt: 'Create a complete landing page with all features',
        technicalConstraints: ['include animations', 'responsive design'],
      };

      const result = await skill.generate(context);
      expect(result.score).toBeGreaterThan(50);
    });
  });
});

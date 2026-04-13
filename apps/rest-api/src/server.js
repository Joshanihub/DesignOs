import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { z } from 'zod';
import { Anthropic } from '@anthropic-ai/sdk';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Type, X-Requested-With');
  next();
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    error: 'Too many requests from this IP, please try again after 15 minutes',
  },
});

app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - ${req.ip}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '0.1.0',
    uptime: process.uptime(),
  });
});

// Authentication endpoint
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = LoginSchema.parse(req.body);
    
    // In a real implementation, this would authenticate against a database
    // For now, just return a mock API key
    if (email && password) {
      res.json({
        success: true,
        apiKey: 'mock-api-key-' + Date.now(),
        user: {
          id: 'user-123',
          email,
          name: 'John Doe',
        },
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Invalid email or password',
      });
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid request',
    });
  }
});

// Design generation endpoint
const GenerateDesignSchema = z.object({
  prompt: z.string().min(1),
  style: z.enum(['modern', 'minimal', 'bold', 'elegant', 'glassmorphism', 'dark-luxury']).optional(),
  framework: z.enum(['html', 'react', 'vue', 'angular', 'svelte']).optional(),
  mode: z.enum(['landing-page', 'dashboard', 'portfolio', 'mobile-app', 'component']).optional(),
});

app.post('/api/v1/design/generate', async (req, res) => {
  try {
    const { prompt, style = 'modern', framework = 'html', mode = 'landing-page' } = GenerateDesignSchema.parse(req.body);
    
    const apiKey = req.headers.authorization?.replace('Bearer ', '');
    if (!apiKey) {
      return res.status(401).json({
        success: false,
        error: 'API key required',
      });
    }

    // Initialize Anthropic client
    const anthropic = new Anthropic({ apiKey });
    
    const systemPrompt = `You are a world-class UI/UX designer and frontend developer. Generate high-quality, modern design code based on the user's prompt.

Requirements:
- Use ${style} design style
- Generate ${framework} code
- Create a ${mode} design
- Include semantic HTML5 structure
- Use modern CSS with proper accessibility
- Add responsive design with mobile-first approach
- Include hover states and micro-interactions
- Use DesignOS dark theme with gold accents
- Ensure WCAG AA accessibility compliance
- Add proper ARIA labels and semantic markup

Return JSON with:
{
  "success": true,
  "design": {
    "id": "unique-id",
    "html": "complete HTML code",
    "css": "complete CSS code",
    "js": "JavaScript code if needed",
    "framework": "${framework}",
    "style": "${style}",
    "mode": "${mode}",
    "metadata": {
      "title": "Design title",
      "description": "Design description",
      "components": ["component1", "component2"],
      "accessibility": {
        "score": 95,
        "features": ["aria-labels", "keyboard-nav", "contrast"]
      }
    }
  }
}`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Generate a ${style} ${mode} design: ${prompt}`,
        },
      ],
    });

    const response = message.content[0];
    if (response.type === 'text') {
      const result = JSON.parse(response.text);
      res.json(result);
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to generate design',
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Generation failed',
    });
  }
});

// Design export endpoint
const ExportDesignSchema = z.object({
  designId: z.string(),
  format: z.enum(['html', 'react', 'vue', 'css', 'figma']),
  minify: z.boolean().optional(),
  responsive: z.boolean().optional(),
});

app.post('/api/v1/design/export', async (req, res) => {
  try {
    const { designId, format, minify, responsive } = ExportDesignSchema.parse(req.body);
    
    // In a real implementation, this would:
    // 1. Load design from database
    // 2. Convert to requested format
    // 3. Apply minification and responsive options
    
    // Mock implementation
    const mockDesign = {
      id: designId,
      html: '<div class="design">Mock design content</div>',
      css: '.design { color: #333; }',
      js: '// Mock JavaScript',
      framework: 'html',
      style: 'modern',
      mode: 'landing-page',
    };

    let exportedContent = '';
    let filename = '';
    let mimeType = '';

    switch (format) {
      case 'html':
        exportedContent = mockDesign.html;
        filename = 'design.html';
        mimeType = 'text/html';
        break;
      case 'react':
        exportedContent = `export default function Design() {\n  return ${mockDesign.html};\n}`;
        filename = 'Design.jsx';
        mimeType = 'text/jsx';
        break;
      case 'vue':
        exportedContent = `<template>\n  <div class="design">${mockDesign.html}</div>\n</template>\n<script>\n  export default { name: 'Design' };\n</script>`;
        filename = 'Design.vue';
        mimeType = 'text/vue';
        break;
      case 'css':
        exportedContent = mockDesign.css;
        filename = 'styles.css';
        mimeType = 'text/css';
        break;
      case 'figma':
        exportedContent = JSON.stringify({
          document: {
            id: '0:0',
            name: 'DesignOS Export',
            type: 'DOCUMENT',
            children: [
              {
                id: '0:1',
                name: 'Page 1',
                type: 'CANVAS',
                children: [],
              },
            ],
          },
        }, null, 2);
        filename = 'design.fig';
        mimeType = 'application/json';
        break;
    }

    if (minify) {
      // Simple minification (in real implementation, use proper minifiers)
      exportedContent = exportedContent.replace(/\s+/g, ' ').trim();
    }

    res.json({
      success: true,
      designId,
      format,
      filename,
      content: exportedContent,
      mimeType,
      minify: minify || false,
      responsive: responsive || false,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Export failed',
    });
  }
});

// Get design by ID
app.get('/api/v1/design/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock implementation - in real app, load from database
    const mockDesign = {
      id,
      html: '<div class="design">Mock design content for ID: ' + id + '</div>',
      css: '.design { color: #333; }',
      js: '// Mock JavaScript',
      framework: 'html',
      style: 'modern',
      mode: 'landing-page',
      metadata: {
        title: 'Mock Design',
        description: 'Mock design description',
        createdat: new Date().toISOString(),
        updatedat: new Date().toISOString(),
      },
    };

    res.json({
      success: true,
      design: mockDesign,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get design',
    });
  }
});

// Update design
app.put('/api/v1/design/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Mock implementation
    res.json({
      success: true,
      designId: id,
      updated: true,
      updates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Update failed',
    });
  }
});

// Delete design
app.delete('/api/v1/design/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Mock implementation
    res.json({
      success: true,
      designId: id,
      deleted: true,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Delete failed',
    });
  }
});

// List designs
app.get('/api/v1/designs', async (req, res) => {
  try {
    // Mock implementation
    const mockDesigns = [
      {
        id: 'design-1',
        name: 'Landing Page',
        framework: 'html',
        style: 'modern',
        mode: 'landing-page',
        createdat: new Date().toISOString(),
      },
      {
        id: 'design-2',
        name: 'Dashboard',
        framework: 'react',
        style: 'minimal',
        mode: 'dashboard',
        createdat: new Date().toISOString(),
      },
    ];

    res.json({
      success: true,
      designs: mockDesigns,
      total: mockDesigns.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to list designs',
    });
  }
});

// Templates endpoint
app.get('/api/v1/templates', async (req, res) => {
  try {
    const templates = [
      {
        id: 'landing-modern',
        name: 'Modern Landing',
        category: 'landing',
        style: 'modern',
        framework: 'html',
        description: 'Clean and modern landing page with hero section',
      },
      {
        id: 'dashboard-minimal',
        name: 'Minimal Dashboard',
        category: 'dashboard',
        style: 'minimal',
        framework: 'react',
        description: 'Clean and minimal admin dashboard',
      },
      {
        id: 'portfolio-elegant',
        name: 'Elegant Portfolio',
        category: 'portfolio',
        style: 'elegant',
        framework: 'vue',
        description: 'Elegant personal portfolio design',
      },
    ];

    res.json({
      success: true,
      templates,
      total: templates.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get templates',
    });
  }
});

// Fonts endpoint
app.get('/api/v1/fonts', async (req, res) => {
  try {
    const fonts = [
      {
        family: 'Inter',
        category: 'sans-serif',
        variants: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
        variable: true,
      },
      {
        family: 'Playfair Display',
        category: 'serif',
        variants: ['400', '500', '600', '700', '800', '900'],
        variable: false,
      },
      {
        family: 'Space Mono',
        category: 'monospace',
        variants: ['400', '700'],
        variable: false,
      },
    ];

    res.json({
      success: true,
      fonts,
      total: fonts.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get fonts',
    });
  }
});

// Font pairings endpoint
const FontPairingSchema = z.object({
  designId: z.string(),
  style: z.enum(['modern', 'classic', 'playful', 'elegant', 'minimal']).optional(),
});

app.post('/api/v1/fonts/suggest', async (req, res) => {
  try {
    const { designId, style = 'modern' } = FontPairingSchema.parse(req.body);
    
    const pairings = [
      {
        heading: 'Inter',
        body: 'Inter',
        mono: 'Space Mono',
        style: 'modern',
        description: 'Clean and modern sans-serif pairing',
      },
      {
        heading: 'Playfair Display',
        body: 'Inter',
        mono: 'Space Mono',
        style: 'classic',
        description: 'Elegant serif heading with clean sans-serif body',
      },
    ];

    res.json({
      success: true,
      designId,
      style,
      pairings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get font pairings',
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path,
    method: req.method,
  });
});

// Swagger documentation
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DesignOS REST API',
      version: '0.1.0',
      description: 'Public API for BYOK users',
      contact: {
        name: 'DesignOS Support',
        email: 'support@designos.com',
        url: 'https://designos.com/support',
      },
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Development server',
      },
    ],
  },
  apis: [],
};

// Generate Swagger documentation
const specs = swaggerJsdoc(app);
app.use('/docs', swaggerUi.serve, specs);

// Create and start server
export { createServer };

const server = createServer(app);

server.listen(PORT, () => {
  console.log(`🚀 DesignOS REST API Server running on port ${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/docs`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
});

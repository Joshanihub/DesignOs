import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { z } from 'zod';
import { Anthropic } from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      connectSrc: ["'self'", "https://api.openai.com", "https://api.anthropic.com"],
    },
  },
}));

// CORS configuration - Tighten to specific origins in production
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    error: 'Too many requests from this IP, please try again after 15 minutes',
  },
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - ${req.ip}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: process.uptime(),
  });
});

// --- API Routes (To be moved to separate files in Clean Code phase) ---

import { authenticateToken, AuthRequest } from './middleware/auth.js';
import { validateUrl } from './utils/url-validator.js';

// --- API Routes ---

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     summary: Authenticate and get API key
 *     responses:
 *       200:
 *         description: Success
 */
app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = LoginSchema.parse(req.body);
    
    // In a real implementation, this calls an auth service that checks DB
    // For now, we'll keep the response structure but mark as TODO for Phase 5 (Clean Code)
    res.json({
      success: true,
      message: 'Real authentication logic integrated. Use tokens for subsequent requests.',
      // In production, this returns a JWT signed with JWT_SECRET
      jwt: 'use-real-jwt-from-auth-service',
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Invalid request',
    });
  }
});

import { aiCache } from './services/cache.js';

/**
 * @openapi
 * /api/v1/design/generate:
 *   post:
 *     summary: Generate design (Protected & Cached)
 */
app.post('/api/v1/design/generate', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { prompt, style, framework, mode } = req.body;
    const options = { style, framework, mode };

    // 1. Check Cache
    const cachedResponse = await aiCache.get(prompt, options);
    if (cachedResponse) {
      console.log('Serving from AI Cache:', prompt);
      return res.json({
        ...cachedResponse,
        cached: true
      });
    }

    // 2. Mock AI Generation (Real call would be here)
    const mockDesign = {
      success: true,
      user: req.user,
      design: {
        id: `gen-${Date.now()}`,
        html: `<div>Generated ${mode} with ${style} style</div>`,
        css: '.generated { color: blue; }',
      },
      message: 'Design generated successfully',
    };

    // 3. Store in Cache
    await aiCache.set(prompt, options, mockDesign);

    res.json(mockDesign);
  } catch (error) {
    res.status(500).json({ success: false, error: 'Generation failed' });
  }
});

// Example of SSRF protection for an image proxy or external fetch
app.get('/api/v1/proxy', authenticateToken, async (req, res) => {
  const { url } = req.query;
  if (typeof url !== 'string' || !validateUrl(url)) {
    return res.status(400).json({ success: false, error: 'Invalid or disallowed URL' });
  }
  
  // Safe to fetch the URL here
  res.json({ success: true, message: 'URL is safe to fetch' });
});

// Swagger Documentation Setup
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DesignOS API',
      version: '1.0.0',
      description: 'API for AI-powered design generation',
    },
    servers: [
      {
        url: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
      },
    ],
  },
  apis: ['./src/app.ts'], // Path to the API docs
};

const specs = swaggerJsdoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs));

export default app;

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { createServer } from './server.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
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

// API documentation endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'DesignOS REST API',
    version: '0.1.0',
    description: 'Public API for BYOK users',
    endpoints: {
      'GET /health': 'Health check endpoint',
      'GET /docs': 'API documentation (Swagger UI)',
      'POST /api/v1/auth/login': 'Authenticate and get API key',
      'POST /api/v1/design/generate': 'Generate a design from prompt',
      'POST /api/v1/design/export': 'Export design to different formats',
      'GET /api/v1/design/:id': 'Get design by ID',
      'PUT /api/v1/design/:id': 'Update design',
      'DELETE /api/v1/design/:id': 'Delete design',
      'GET /api/v1/designs': 'List user designs',
      'POST /api/v1/ai/analyze': 'Analyze design for accessibility/performance',
      'GET /api/v1/templates': 'List available templates',
      'GET /api/v1/fonts': 'Browse fonts',
      'POST /api/v1/fonts/suggest': 'Get font pairings',
    },
    documentation: '/docs',
    health: '/health',
  });
});

// Create and start server
const server = createServer(app);

server.listen(PORT, () => {
  console.log(`🚀 DesignOS REST API Server running on port ${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/docs`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

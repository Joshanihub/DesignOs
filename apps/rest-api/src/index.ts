import express from 'express';
import dotenv from 'dotenv';
import app from './app.js';
import { createServer } from 'http';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3001;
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

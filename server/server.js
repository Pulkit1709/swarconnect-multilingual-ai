/**
 * Express Server Entry Point
 * Initializes middleware, configures CORS, registers API routes, and listens on port 5000.
 */

import express from 'express';
import cors from 'cors';
import apiRoutes from './routes/api.js';

const app = express();
const PORT = process.env.PORT || 5005;

// Enable CORS for frontend local development
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173', '*'], // Allowing access from local Vite and ngrok
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Request middleware parser
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Register API routing
app.use('/api', apiRoutes);

// Root health-check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    service: 'Hindi + Telugu AI Voice Assistant Bot Server',
    timestamp: new Date().toISOString()
  });
});

// Start listening
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🎙️  Voice Bot Backend Server is running!`);
  console.log(`🔗 Local Server:   http://localhost:${PORT}`);
  console.log(`🔗 API Chat Path:  http://localhost:${PORT}/api/chat`);
  console.log(`🔗 API Logs Path:  http://localhost:${PORT}/api/logs`);
  console.log(`====================================================`);
});

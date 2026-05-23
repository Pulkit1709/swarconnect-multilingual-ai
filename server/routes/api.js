/**
 * API Routes Configuration
 * Maps endpoints to backend controllers.
 */

import express from 'express';
import { handleChatRequest, handleGetLogs, handleClearLogs } from '../controllers/chatController.js';
import { appendLog } from '../services/loggingService.js';

const router = express.Router();

// Chat dialogue route
router.post('/chat', handleChatRequest);

// Retrieval of logs
router.get('/logs', handleGetLogs);

// Direct logging endpoint (allowing client-side errors/events to be written)
router.post('/logs', (req, res) => {
  try {
    const { role, text, intent, language } = req.body;
    if (!role || !text) {
      return res.status(400).json({ error: 'role and text fields are required.' });
    }
    const log = appendLog(role, text, intent, language);
    return res.status(201).json(log);
  } catch (error) {
    console.error('Error in POST /logs:', error);
    return res.status(500).json({ error: 'Failed to write log.' });
  }
});

// Logs clear endpoint
router.post('/logs/clear', handleClearLogs);

export default router;

/**
 * Chat Controller
 * Manages request-response cycles, updates session memory contexts, and coordinates logs.
 */

import { processQuery } from '../services/intentEngine.js';
import { getLogs, appendLog, clearLogs } from '../services/loggingService.js';

/**
 * Handles incoming user speech/text submissions.
 */
export async function handleChatRequest(req, res) {
  try {
    const { text, context } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Field "text" is required and must be a string.' });
    }

    // 1. Process text through the intent parser
    const chatResult = processQuery(text, context);

    // 2. Append User interaction to persistent logs
    appendLog('user', text, chatResult.intent, chatResult.language);

    // 3. Append Bot interaction to persistent logs
    appendLog('bot', chatResult.responseText, chatResult.intent, chatResult.language);

    // 4. Return result including updated context state
    return res.status(200).json({
      responseText: chatResult.responseText,
      intent: chatResult.intent,
      language: chatResult.language,
      context: chatResult.updatedContext
    });
  } catch (error) {
    console.error('Error in handleChatRequest:', error);
    return res.status(500).json({ error: 'Internal Server Error processing request.' });
  }
}

/**
 * Fetches all transaction records.
 */
export async function handleGetLogs(req, res) {
  try {
    const logs = getLogs();
    return res.status(200).json(logs);
  } catch (error) {
    console.error('Error in handleGetLogs:', error);
    return res.status(500).json({ error: 'Failed to retrieve logs.' });
  }
}

/**
 * Clears the transaction log database.
 */
export async function handleClearLogs(req, res) {
  try {
    const success = clearLogs();
    if (success) {
      return res.status(200).json({ message: 'Logs cleared successfully.' });
    }
    return res.status(500).json({ error: 'Failed to clear logs.' });
  } catch (error) {
    console.error('Error in handleClearLogs:', error);
    return res.status(500).json({ error: 'Internal Server Error clearing logs.' });
  }
}

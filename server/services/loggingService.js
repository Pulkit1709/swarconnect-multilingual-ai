/**
 * Logging Service for Voice Bot Chat Logs
 * Stores user-bot interactions persistently into a structured JSON file.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define log path (server/logs/chat_logs.json)
const LOGS_DIR = path.join(__dirname, '../logs');
const LOGS_FILE = path.join(LOGS_DIR, 'chat_logs.json');

/**
 * Ensures the logs directory and log file exist.
 */
function initializeLogsFile() {
  try {
    if (!fs.existsSync(LOGS_DIR)) {
      fs.mkdirSync(LOGS_DIR, { recursive: true });
    }
    if (!fs.existsSync(LOGS_FILE)) {
      fs.writeFileSync(LOGS_FILE, JSON.stringify([], null, 2), 'utf-8');
    }
  } catch (error) {
    console.error('Failed to initialize logs directory/file:', error);
  }
}

// Guarantee setup on module import
initializeLogsFile();

/**
 * Retrieves all logs from the chat_logs.json file
 * @returns {Array} List of chat logs
 */
export function getLogs() {
  initializeLogsFile();
  try {
    const fileContent = fs.readFileSync(LOGS_FILE, 'utf-8');
    return JSON.parse(fileContent || '[]');
  } catch (error) {
    console.error('Error reading logs file:', error);
    return [];
  }
}

/**
 * Appends a new chat log entry to chat_logs.json
 * @param {object} logEntry - Log payload
 */
export function appendLog(role, text, intent, language) {
  initializeLogsFile();
  try {
    const logs = getLogs();
    
    const newEntry = {
      timestamp: new Date().toISOString(),
      role, // 'user' or 'bot'
      text,
      intent: intent || 'N/A',
      language: language || 'N/A'
    };

    logs.push(newEntry);

    // Write back with neat 2-space indentation formatting
    fs.writeFileSync(LOGS_FILE, JSON.stringify(logs, null, 2), 'utf-8');
    return newEntry;
  } catch (error) {
    console.error('Error appending log to file:', error);
    return null;
  }
}

/**
 * Resets the log entries array to empty
 */
export function clearLogs() {
  initializeLogsFile();
  try {
    fs.writeFileSync(LOGS_FILE, JSON.stringify([], null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error clearing logs file:', error);
    return false;
  }
}

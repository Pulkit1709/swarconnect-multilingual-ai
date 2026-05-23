/**
 * API Service
 * Exposes methods to communicate with the Node/Express backend.
 * Uses relative paths designed to be routed through Vite's local dev proxy.
 */

/**
 * Sends user speech transcript to the backend conversation processor.
 * @param {string} text - User voice transcription
 * @param {object} context - Session memory object
 * @returns {Promise<object>} Chat response, intent, language, and updated context
 */
export async function sendMessageToBot(text, context = {}) {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text, context })
    });

    if (!response.ok) {
      throw new Error(`Server returned error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error in sendMessageToBot:', error);
    throw error;
  }
}

/**
 * Retrieves the full persistent dialog history from the server.
 * @returns {Promise<Array>} List of chat logs
 */
export async function fetchLogs() {
  try {
    const response = await fetch('/api/logs');
    if (!response.ok) {
      throw new Error(`Server returned error: ${response.status} ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('API Error in fetchLogs:', error);
    throw error;
  }
}

/**
 * Clears the persistent conversation logs on the backend.
 * @returns {Promise<object>} Status confirmation
 */
export async function clearLogs() {
  try {
    const response = await fetch('/api/logs/clear', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    if (!response.ok) {
      throw new Error(`Server returned error: ${response.status} ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('API Error in clearLogs:', error);
    throw error;
  }
}

import redisClient from '../config/redis.js';

const HISTORY_TTL = 1800; // 30 minutes in seconds

/**
 * Get user session history key.
 */
function getHistoryKey(userId) {
  return `session:${userId}:history`;
}

/**
 * Retrieve session history from Redis.
 */
export async function getSessionHistory(userId) {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
    const key = getHistoryKey(userId);
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Redis getSessionHistory error:', err.message);
    return [];
  }
}

/**
 * Save a new user-assistant turn to Redis, capping history at 3 turns.
 */
export async function saveSessionHistory(userId, userQuery, aiResponse, documentContext = [], citations = []) {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
    const key = getHistoryKey(userId);
    const history = await getSessionHistory(userId);

    // Push new structured turns
    history.push({
      role: 'user',
      content: userQuery,
      timestamp: new Date().toISOString(),
      documentContext
    });

    history.push({
      role: 'assistant',
      content: aiResponse,
      timestamp: new Date().toISOString(),
      citations
    });

    // Capping at last 6 elements (3 user-assistant exchanges)
    const cappedHistory = history.slice(-6);

    await redisClient.set(key, JSON.stringify(cappedHistory), {
      EX: HISTORY_TTL
    });
  } catch (err) {
    console.error('Redis saveSessionHistory error:', err.message);
  }
}

/**
 * Clear session memory.
 */
export async function clearSessionHistory(userId) {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
    const key = getHistoryKey(userId);
    await redisClient.del(key);
  } catch (err) {
    console.error('Redis clearSessionHistory error:', err.message);
  }
}

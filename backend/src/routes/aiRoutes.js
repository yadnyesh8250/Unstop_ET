import express from 'express';
import { executeGraphRAGQuery } from '../services/reasoningService.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/query', authenticateToken, async (req, res) => {
  const { query } = req.body;

  if (!query) {
    return res.status(400).json({
      success: false,
      message: 'Query parameter is required.'
    });
  }

  try {
    const userId = req.user ? req.user.id : 'anonymous';
    const result = await executeGraphRAGQuery(query, userId);
    return res.status(200).json(result);
  } catch (error) {
    console.error('API reasoning endpoint error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error processing query.'
    });
  }
});

export default router;

import express from 'express';
import { callGeminiAPI } from '../controllers/aiController.js';

const router = express.Router();

// AI refine endpoint
router.post('/refine', async (req, res) => {
  try {
    const { task, text, context } = req.body;
    
    if (!task || !text) {
      return res.status(400).json({
        ok: false,
        error: 'Task and text are required'
      });
    }
    
    const result = await callGeminiAPI(task, text, context);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

export default router;


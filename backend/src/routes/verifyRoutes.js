import express from 'express';
import { verifyProduct } from '../controllers/verifyController.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Public verification endpoint with reasonable rate limiting
router.get('/:code', rateLimiter({ windowMs: 60 * 1000, max: 60 }), verifyProduct);

export default router;

import express from 'express';
import {
  sendOtp,
  verifyOtp,
  loginAdmin,
  getCurrentUser,
  logout,
  changePassword
} from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Rate limited OTP generation
router.post('/send-otp', rateLimiter({ windowMs: 10 * 60 * 1000, max: 10 }), sendOtp);
router.post('/verify-otp', rateLimiter({ windowMs: 10 * 60 * 1000, max: 15 }), verifyOtp);
router.post('/login-admin', rateLimiter({ windowMs: 15 * 60 * 1000, max: 10 }), loginAdmin);

// Session verification & lifecycle
router.get('/me', authMiddleware, getCurrentUser);
router.post('/logout', authMiddleware, logout);
router.post('/change-password', authMiddleware, rateLimiter({ windowMs: 15 * 60 * 1000, max: 5 }), changePassword);

export default router;

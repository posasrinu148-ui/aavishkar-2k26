import express from 'express';
import {
  getProfile,
  updateProfile,
  uploadIdentity,
  getProducts,
  createProduct,
  getProductById
} from '../controllers/artisanController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { ROLES } from '../constants/roles.js';
import { uploadPrivateIdentity, uploadPublicEvidence } from '../middleware/uploadMiddleware.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// All artisan routes require ARTISAN role
router.use(authMiddleware);
router.use(requireRole(ROLES.ARTISAN));

router.get('/profile', getProfile);
router.put('/profile', rateLimiter({ windowMs: 10 * 60 * 1000, max: 20 }), updateProfile);

// Private identity document upload (stored outside web root)
router.post(
  '/identity',
  rateLimiter({ windowMs: 10 * 60 * 1000, max: 10 }),
  uploadPrivateIdentity.single('documentFile'),
  uploadIdentity
);

// Products management
router.get('/products', getProducts);
router.post(
  '/products',
  rateLimiter({ windowMs: 10 * 60 * 1000, max: 30 }),
  uploadPublicEvidence.fields([
    { name: 'photos', maxCount: 5 },
    { name: 'videoProcess', maxCount: 1 }
  ]),
  createProduct
);
router.get('/products/:id', getProductById);

export default router;

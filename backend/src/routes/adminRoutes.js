import express from 'express';
import {
  listArtisans,
  getArtisanIdentityDoc,
  reviewArtisan,
  listProducts,
  reviewProduct,
  issueCertificate,
  revokeCertificate,
  reportTagDamage,
  getTelemetry
} from '../controllers/adminController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

// All admin routes require ADMIN role
router.use(authMiddleware);
router.use(requireRole(ROLES.ADMIN));

// Artisan Governance
router.get('/artisans', listArtisans);
router.get('/artisans/:id/identity-doc', getArtisanIdentityDoc);
router.post('/artisans/:id/review', reviewArtisan);

// Product Review & Certificate Issuance
router.get('/products', listProducts);
router.post('/products/:id/review', reviewProduct);
router.post('/products/:id/issue-certificate', issueCertificate);
router.post('/certificates/:id/revoke', revokeCertificate);

// Tag Life-cycle & Damage Tracking
router.post('/tags/:id/report-damage', reportTagDamage);

// Telemetry & Scan History
router.get('/scans/telemetry', getTelemetry);

export default router;

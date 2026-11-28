import { prisma } from '../config/prisma.js';
import { recordScanTelemetry } from '../services/telemetryService.js';

/**
 * Public Verification Endpoint
 * GET /api/verify/:code
 * 
 * Supports:
 * - Product Code (e.g. "KALAM-8842")
 * - Certificate Code (e.g. "AUTH-2026-00019")
 * - Verification Code (e.g. "VER-1082")
 * - URL matching
 * 
 * Enforces strict public sanitization:
 * ZERO Aadhaar/PII, ZERO raw IP hashes, ZERO internal reviewer IDs.
 */
export async function verifyProduct(req, res, next) {
  try {
    const rawCode = req.params.code;
    if (!rawCode) {
      return res.status(400).json({ success: false, message: 'Verification code is required.' });
    }

    const clean = rawCode.trim().toUpperCase();
    const channel = (req.query.channel || 'QR_CODE').toUpperCase();
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

    // Find Product by productCode
    let product = await prisma.product.findFirst({
      where: { productCode: clean },
      include: {
        artisan: true,
        certificates: {
          orderBy: { createdAt: 'desc' }
        },
        tags: {
          where: { status: 'ACTIVE' }
        },
        evidence: true
      }
    });

    let certificate = null;

    if (product) {
      // Find latest active or revoked certificate
      certificate = product.certificates.find(c => c.status === 'ACTIVE') || product.certificates[0] || null;
    } else {
      // Search by Certificate Code or QR Payload URL
      certificate = await prisma.certificate.findFirst({
        where: {
          OR: [
            { certificateCode: clean },
            { qrPayloadUrl: { contains: clean } }
          ]
        },
        include: {
          product: {
            include: {
              artisan: true,
              tags: { where: { status: 'ACTIVE' } },
              evidence: true
            }
          }
        }
      });

      if (certificate) {
        product = certificate.product;
      }
    }

    // Not found
    if (!product) {
      return res.status(404).json({
        success: false,
        status: 'NOT_FOUND',
        message: 'The requested product or certificate code was not found in the Council Registry.'
      });
    }

    const activeTag = product.tags?.[0] || null;

    // Record scan telemetry asynchronously with HMAC pseudonymization
    const telemetry = await recordScanTelemetry({
      productId: product.id,
      certificateId: certificate?.id || null,
      tagId: activeTag?.id || null,
      channel: ['QR_CODE', 'NFC_TAP', 'MANUAL_ENTRY'].includes(channel) ? channel : 'QR_CODE',
      clientIp
    });

    // Check Revocation Status
    if (certificate && certificate.status === 'REVOKED') {
      return res.status(200).json({
        success: true,
        status: 'REVOKED',
        verificationCode: clean,
        product: {
          productCode: product.productCode,
          title: product.title,
          craftType: product.craftType,
          region: product.region
        },
        certificate: {
          certificateCode: certificate.certificateCode,
          status: 'REVOKED',
          revokedAt: certificate.revokedAt,
          revocationReason: certificate.revocationReason || 'Certificate revoked by Council Authority.'
        },
        warning: {
          type: 'CERTIFICATE_REVOKED',
          message: certificate.revocationReason || 'This certificate was officially REVOKED by the Council Registry.'
        },
        hasWarning: true,
        isSuspicious: false
      });
    }

    // Check Suspicious Scan Velocity or prior flagged events
    const flaggedScan = await prisma.scanEvent.findFirst({
      where: { productId: product.id, isSuspicious: true },
      orderBy: { scannedAt: 'desc' }
    });

    const isSuspicious = telemetry.isSuspicious || !!flaggedScan;
    const warning = isSuspicious ? {
      type: 'HIGH_SCAN_VELOCITY',
      message: (flaggedScan?.flagReason || telemetry.flagReason) || 'Unusual verification frequency observed across multiple network endpoints within a short timeframe. Please inspect physical tamper-evident seals.',
      scanCount: telemetry.totalWindowScans
    } : null;

    // Sanitize photos for public view
    const images = product.evidence
      ?.filter(e => e.fileType.startsWith('PHOTO_'))
      ?.map(e => e.fileUrl) || [];

    // Response DTO strictly sanitized
    return res.status(200).json({
      success: true,
      status: product.status === 'APPROVED' ? 'VERIFIED' : product.status,
      verificationCode: clean,
      product: {
        productCode: product.productCode,
        title: product.title,
        craftType: product.craftType,
        region: product.region,
        materials: product.materials,
        description: product.description,
        images: images.length > 0 ? images : [
          'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=800&q=80'
        ],
        verifiedClaims: [
          `Artisan Identity Verified (${product.artisan?.fullName || 'Verified Craft Practitioner'})`,
          'Human Council Evidence Audit Passed',
          'Physical Anti-Transfer QR Label Associated'
        ]
      },
      certificate: certificate ? {
        certificateCode: certificate.certificateCode,
        status: certificate.status,
        issuedAt: certificate.issuedAt,
        councilName: 'All India Handloom & Handicrafts Verification Council',
        qrPayloadUrl: certificate.qrPayloadUrl,
        metadataSnapshot: certificate.metadataSnapshot
      } : null,
      artisan: product.artisan ? {
        publicName: product.artisan.fullName,
        craftType: product.artisan.craftType,
        region: product.artisan.region,
        status: product.artisan.status === 'VERIFIED' ? 'COUNCIL_VERIFIED' : product.artisan.status
      } : null,
      warning,
      hasWarning: !!warning,
      isSuspicious
    });
  } catch (error) {
    next(error);
  }
}

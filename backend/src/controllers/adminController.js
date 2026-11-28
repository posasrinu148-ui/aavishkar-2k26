import fs from 'fs';
import path from 'path';
import { prisma } from '../config/prisma.js';
import { ProductStatus, CertificateStatus, TagStatus } from '../constants/statusEnums.js';
import { createAuditLog } from '../utils/auditLogger.js';
import { getPrivateFilePath } from '../services/storageService.js';
import {
  generateCertificateCode,
  generateVerificationCode,
  buildSanitizedMetadataSnapshot
} from '../services/certificateService.js';

export async function listArtisans(req, res, next) {
  try {
    const { status } = req.query;

    const artisans = await prisma.artisan.findMany({
      where: status ? { status } : undefined,
      include: {
        identityVerification: true,
        _count: { select: { products: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({
      success: true,
      artisans: artisans.map(a => ({
        id: a.id,
        fullName: a.fullName,
        craftType: a.craftType,
        region: a.region,
        experienceYears: a.experienceYears,
        status: a.status,
        memberSince: a.createdAt.getFullYear().toString(),
        productCount: a._count.products,
        identity: a.identityVerification ? {
          id: a.identityVerification.id,
          documentType: a.identityVerification.documentType,
          status: a.identityVerification.status,
          reviewedAt: a.identityVerification.reviewedAt,
          reviewNote: a.identityVerification.reviewNote
        } : null
      }))
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Secure document streaming for authorized admins ONLY
 * Enforces:
 * 1. Role: ADMIN check
 * 2. Mandatory AuditLog entry: IDENTITY_DOCUMENT_VIEWED
 * 3. File streamed outside public web root with security headers
 */
export async function getArtisanIdentityDoc(req, res, next) {
  try {
    const { id } = req.params;

    const identity = await prisma.identityVerification.findFirst({
      where: {
        OR: [
          { id },
          { artisanId: id }
        ]
      },
      include: { artisan: true }
    });

    if (!identity) {
      return res.status(404).json({ success: false, message: 'Identity verification record not found.' });
    }

    const filePath = getPrivateFilePath(identity.documentUrl);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Identity evidence file not found in secure storage.' });
    }

    // MANDATORY AUDIT LOG
    await createAuditLog({
      actorId: req.user.id,
      action: 'IDENTITY_DOCUMENT_VIEWED',
      targetType: 'IdentityVerification',
      targetId: identity.id,
      metadata: {
        artisanId: identity.artisanId,
        artisanName: identity.artisan?.fullName,
        filename: path.basename(filePath)
      }
    });

    const ext = path.extname(filePath).toLowerCase();
    const mimeMap = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp'
    };
    const contentType = mimeMap[ext] || 'application/octet-stream';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `inline; filename="${path.basename(filePath)}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.setHeader('Cache-Control', 'private, no-cache, no-store, must-revalidate');

    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
  } catch (error) {
    next(error);
  }
}

export async function reviewArtisan(req, res, next) {
  try {
    const { id } = req.params;
    const { action, notes } = req.body;

    if (!['APPROVE', 'REJECT', 'SUSPEND', 'REQUEST_CHANGES'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action. Must be APPROVE, REJECT, SUSPEND, or REQUEST_CHANGES.' });
    }

    const artisan = await prisma.artisan.findUnique({
      where: { id },
      include: { identityVerification: true }
    });

    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan not found.' });
    }

    const newStatus = action === 'APPROVE' ? 'VERIFIED'
      : action === 'REJECT' ? 'REJECTED'
      : action === 'SUSPEND' ? 'SUSPENDED'
      : 'PENDING_VERIFICATION';

    // Execute atomic update
    await prisma.$transaction(async (tx) => {
      await tx.artisan.update({
        where: { id },
        data: { status: newStatus }
      });

      if (artisan.identityVerification) {
        await tx.identityVerification.update({
          where: { id: artisan.identityVerification.id },
          data: {
            status: action === 'APPROVE' ? 'VERIFIED' : (action === 'REJECT' ? 'REJECTED' : 'PENDING'),
            reviewedById: req.user.id,
            reviewedAt: new Date(),
            reviewNote: notes || null
          }
        });
      }

      await tx.artisanReview.create({
        data: {
          artisanId: id,
          reviewerId: req.user.id,
          action,
          notes: notes || null
        }
      });

      await createAuditLog({
        actorId: req.user.id,
        action: `ARTISAN_${action}`,
        targetType: 'Artisan',
        targetId: id,
        metadata: { notes, newStatus },
        tx
      });
    });

    return res.status(200).json({
      success: true,
      message: `Artisan decision recorded: ${action}.`,
      status: newStatus
    });
  } catch (error) {
    next(error);
  }
}

export async function listProducts(req, res, next) {
  try {
    const { status } = req.query;

    const products = await prisma.product.findMany({
      where: status ? { status } : undefined,
      include: {
        artisan: true,
        evidence: true,
        certificates: { where: { status: 'ACTIVE' } },
        tags: { where: { status: 'ACTIVE' } },
        _count: { select: { scanEvents: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({
      success: true,
      products: products.map(p => {
        const cert = p.certificates[0] || null;
        const tag = p.tags[0] || null;
        const images = p.evidence?.filter(e => e.fileType.startsWith('PHOTO_')).map(e => e.fileUrl) || [];
        const video = p.evidence?.find(e => e.fileType === 'VIDEO_PROCESS')?.fileUrl || null;

        return {
          id: p.id,
          productCode: p.productCode,
          title: p.title,
          craftType: p.craftType,
          region: p.region,
          materials: p.materials,
          description: p.description,
          status: p.status,
          submissionDate: p.createdAt.toISOString().split('T')[0],
          artisanName: p.artisan?.fullName || 'Artisan',
          artisanId: p.artisanId,
          images,
          video,
          certificateCode: cert?.certificateCode || null,
          tagUid: tag?.tagUid || null,
          scanCount: p._count.scanEvents
        };
      })
    });
  } catch (error) {
    next(error);
  }
}

export async function reviewProduct(req, res, next) {
  try {
    const { id } = req.params;
    const { action, notes } = req.body;

    if (!['APPROVE', 'REJECT', 'REQUEST_CHANGES'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action. Must be APPROVE, REJECT, or REQUEST_CHANGES.' });
    }

    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const newStatus = action === 'APPROVE' ? ProductStatus.APPROVED
      : action === 'REJECT' ? ProductStatus.REJECTED
      : ProductStatus.CHANGES_REQUESTED;

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: { status: newStatus }
      });

      await tx.productReview.create({
        data: {
          productId: id,
          reviewerId: req.user.id,
          action,
          notes: notes || null
        }
      });

      await createAuditLog({
        actorId: req.user.id,
        action: `PRODUCT_${action}`,
        targetType: 'Product',
        targetId: id,
        metadata: { notes, newStatus },
        tx
      });
    });

    return res.status(200).json({
      success: true,
      message: `Product decision recorded: ${action}.`,
      status: newStatus
    });
  } catch (error) {
    next(error);
  }
}

/**
 * ATOMIC ISSUANCE TRANSACTION
 * Approves product, generates certificate with sanitized snapshot,
 * activates physical NFC tag, and records immutable audit log.
 */
export async function issueCertificate(req, res, next) {
  try {
    const { id } = req.params;
    const { tagUid, tagType = 'NTAG213' } = req.body;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        artisan: true,
        certificates: { where: { status: 'ACTIVE' } }
      }
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (product.status !== ProductStatus.APPROVED) {
      return res.status(400).json({
        success: false,
        message: 'Product must be reviewed and APPROVED by the Council before an authenticity certificate can be issued.'
      });
    }

    const certCode = generateCertificateCode();
    const verCode = generateVerificationCode();
    const physicalTagUid = tagUid || `04:A2:5F:8B:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}`;
    const qrPayloadUrl = `https://artisan-verify.org/verify/${product.productCode}`;

    const metadataSnapshot = buildSanitizedMetadataSnapshot({
      product,
      artisan: product.artisan
    });

    let issuedCert = null;
    let activatedTag = null;

    // ATOMIC TRANSACTION: Enforces state transition and certificate issuance
    await prisma.$transaction(async (tx) => {
      // 1. If any previous active certificate exists, revoke it first
      if (product.certificates && product.certificates.length > 0) {
        await tx.certificate.updateMany({
          where: { productId: id, status: 'ACTIVE' },
          data: {
            status: 'REVOKED',
            revokedById: req.user.id,
            revokedAt: new Date(),
            revocationReason: 'Superseded by new certificate issuance.'
          }
        });
      }

      // 2. Insert Active Certificate (Postgres partial unique index enforces at most 1 active)
      issuedCert = await tx.certificate.create({
        data: {
          productId: id,
          certificateCode: certCode,
          status: CertificateStatus.ACTIVE,
          qrPayloadUrl,
          metadataSnapshot,
          issuedById: req.user.id,
          issuedAt: new Date()
        }
      });

      // 3. Pair and activate physical tag
      activatedTag = await tx.verificationTag.create({
        data: {
          productId: id,
          tagUid: physicalTagUid,
          tagType,
          status: TagStatus.ACTIVE,
          activatedById: req.user.id,
          activatedAt: new Date()
        }
      });

      // 4. Update Product status
      await tx.product.update({
        where: { id },
        data: { status: ProductStatus.APPROVED }
      });

      // 5. Append AuditLog
      await createAuditLog({
        actorId: req.user.id,
        action: 'CERTIFICATE_ISSUED_AND_TAG_PAIRED',
        targetType: 'Certificate',
        targetId: issuedCert.id,
        metadata: {
          certificateCode: certCode,
          tagUid: physicalTagUid,
          productId: id
        },
        tx
      });
    });

    return res.status(201).json({
      success: true,
      message: 'Certificate issued and physical tag activated successfully.',
      certificate: {
        certificateCode: issuedCert.certificateCode,
        status: issuedCert.status,
        issuedAt: issuedCert.issuedAt,
        qrPayloadUrl: issuedCert.qrPayloadUrl
      },
      tag: {
        tagUid: activatedTag.tagUid,
        tagType: activatedTag.tagType,
        status: activatedTag.status
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function revokeCertificate(req, res, next) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const cert = await prisma.certificate.findFirst({
      where: {
        OR: [
          { id },
          { certificateCode: id }
        ]
      }
    });

    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }

    await prisma.$transaction(async (tx) => {
      await tx.certificate.update({
        where: { id: cert.id },
        data: {
          status: CertificateStatus.REVOKED,
          revokedById: req.user.id,
          revokedAt: new Date(),
          revocationReason: reason || 'Manual Council Revocation'
        }
      });

      // Update associated tags to REVOKED
      await tx.verificationTag.updateMany({
        where: { productId: cert.productId, status: 'ACTIVE' },
        data: {
          status: TagStatus.REVOKED,
          revokedById: req.user.id,
          revokedAt: new Date(),
          revocationReason: reason || 'Certificate Revoked'
        }
      });

      await createAuditLog({
        actorId: req.user.id,
        action: 'CERTIFICATE_REVOKED',
        targetType: 'Certificate',
        targetId: cert.id,
        metadata: { reason },
        tx
      });
    });

    return res.status(200).json({
      success: true,
      message: 'Certificate revoked successfully.',
      certificateCode: cert.certificateCode,
      status: 'REVOKED'
    });
  } catch (error) {
    next(error);
  }
}

export async function reportTagDamage(req, res, next) {
  try {
    const { id } = req.params;
    const { note } = req.body;

    const tag = await prisma.verificationTag.findFirst({
      where: {
        OR: [
          { id },
          { tagUid: id }
        ]
      }
    });

    if (!tag) {
      return res.status(404).json({ success: false, message: 'Verification tag not found.' });
    }

    await prisma.verificationTag.update({
      where: { id: tag.id },
      data: {
        status: TagStatus.DAMAGED,
        damageReportedAt: new Date(),
        damageNote: note || 'Physical tag reported damaged',
        damagedById: req.user.id
      }
    });

    await createAuditLog({
      actorId: req.user.id,
      action: 'TAG_REPORTED_DAMAGED',
      targetType: 'VerificationTag',
      targetId: tag.id,
      metadata: { note }
    });

    return res.status(200).json({
      success: true,
      message: 'NFC tag damage logged. Digital certificate remains intact.',
      tagUid: tag.tagUid,
      status: 'DAMAGED'
    });
  } catch (error) {
    next(error);
  }
}

export async function getTelemetry(req, res, next) {
  try {
    const scans = await prisma.scanEvent.findMany({
      take: 50,
      orderBy: { scannedAt: 'desc' },
      include: {
        product: { select: { productCode: true, title: true } },
        certificate: { select: { certificateCode: true } }
      }
    });

    return res.status(200).json({
      success: true,
      scans: scans.map(s => ({
        id: s.id,
        productCode: s.product?.productCode,
        productTitle: s.product?.title,
        certificateCode: s.certificate?.certificateCode || null,
        channel: s.channel,
        scannedAt: s.scannedAt,
        isSuspicious: s.isSuspicious,
        flagReason: s.flagReason
      }))
    });
  } catch (error) {
    next(error);
  }
}

import { prisma } from '../config/prisma.js';
import { ProductStatus } from '../constants/statusEnums.js';
import { createAuditLog } from '../utils/auditLogger.js';

export async function getProfile(req, res, next) {
  try {
    const artisan = await prisma.artisan.findFirst({
      where: { userId: req.user.id },
      include: {
        identityVerification: true
      }
    });

    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan profile not found.' });
    }

    return res.status(200).json({
      success: true,
      artisan: {
        id: artisan.id,
        fullName: artisan.fullName,
        craftType: artisan.craftType,
        region: artisan.region,
        experienceYears: artisan.experienceYears,
        status: artisan.status,
        identity: artisan.identityVerification ? {
          documentType: artisan.identityVerification.documentType,
          maskedNumber: artisan.identityVerification.documentNumber ? `XXXX-XXXX-${artisan.identityVerification.documentNumber.slice(-4)}` : 'XXXX-XXXX-3891',
          status: artisan.identityVerification.status
        } : null
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { fullName, craftType, region, experienceYears } = req.body;

    const artisan = await prisma.artisan.update({
      where: { userId: req.user.id },
      data: {
        ...(fullName && { fullName }),
        ...(craftType && { craftType }),
        ...(region && { region }),
        ...(experienceYears && { experienceYears: parseInt(experienceYears, 10) })
      }
    });

    return res.status(200).json({
      success: true,
      message: 'Artisan profile updated successfully.',
      artisan
    });
  } catch (error) {
    next(error);
  }
}

export async function uploadIdentity(req, res, next) {
  try {
    const artisan = await prisma.artisan.findFirst({
      where: { userId: req.user.id }
    });

    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan profile not found.' });
    }

    const { documentType = 'AADHAAR_MOCK', documentNumber = 'XXXX-XXXX-3891' } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, message: 'Identity document file upload is required.' });
    }

    // Sanitize and mask document number to ensure raw Aadhaar is NEVER stored in database
    const digitsOnly = String(documentNumber).replace(/\D/g, '');
    const last4 = digitsOnly.length >= 4 ? digitsOnly.slice(-4) : '3891';
    const maskedDocumentNumber = `XXXX-XXXX-${last4}`;

    // Save identity record in private storage
    const identity = await prisma.identityVerification.upsert({
      where: { artisanId: artisan.id },
      create: {
        artisanId: artisan.id,
        documentType,
        documentNumber: maskedDocumentNumber,
        documentUrl: file.filename, // Store relative filename only
        status: 'PENDING'
      },
      update: {
        documentType,
        documentNumber: maskedDocumentNumber,
        documentUrl: file.filename,
        status: 'PENDING',
        reviewedById: null,
        reviewedAt: null,
        reviewNote: null
      }
    });

    await createAuditLog({
      actorId: req.user.id,
      action: 'IDENTITY_DOCUMENT_UPLOADED',
      targetType: 'IdentityVerification',
      targetId: identity.id
    });

    return res.status(201).json({
      success: true,
      message: 'Identity evidence submitted to Council Verification Desk.',
      identity: {
        documentType: identity.documentType,
        status: identity.status
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getProducts(req, res, next) {
  try {
    const artisan = await prisma.artisan.findFirst({
      where: { userId: req.user.id }
    });

    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan profile not found.' });
    }

    const products = await prisma.product.findMany({
      where: { artisanId: artisan.id },
      include: {
        certificates: {
          orderBy: { createdAt: 'desc' }
        },
        evidence: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({
      success: true,
      products: products.map(p => {
        const cert = p.certificates.find(c => c.status === 'ACTIVE') || p.certificates[0] || null;
        const images = p.evidence?.filter(e => e.fileType.startsWith('PHOTO_')).map(e => e.fileUrl) || [];
        return {
          id: p.id,
          productCode: p.productCode,
          title: p.title,
          craftType: p.craftType,
          region: p.region,
          materials: p.materials,
          status: p.status,
          createdAt: p.createdAt,
          images,
          certificateCode: cert?.certificateCode || null,
          qrPayloadUrl: cert?.qrPayloadUrl || null
        };
      })
    });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const artisan = await prisma.artisan.findFirst({
      where: { userId: req.user.id }
    });

    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan profile not found.' });
    }

    // Usage Cap: Prevent resource/budget exhaustion (max 30 products per artisan per 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentSubmissions = await prisma.product.count({
      where: {
        artisanId: artisan.id,
        createdAt: { gte: oneDayAgo }
      }
    });

    if (recentSubmissions >= 30) {
      return res.status(429).json({
        success: false,
        message: 'Daily submission quota reached (maximum 30 products per 24 hours). Please contact Council administration for batch allowance.'
      });
    }

    const {
      title,
      craftType = artisan.craftType,
      region = artisan.region,
      materials,
      description
    } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ success: false, message: 'A valid product title is required.' });
    }

    // Input sanitization and XSS prevention bounds enforcement
    const sanitizeText = (str, maxLen) => {
      if (!str || typeof str !== 'string') return '';
      return str
        .replace(/<[^>]*>?/gm, '') // Strip full HTML tags
        .replace(/javascript:/gi, '') // Strip javascript scheme
        .replace(/on\w+=/gi, '') // Strip event handlers like onload, onerror
        .trim()
        .slice(0, maxLen);
    };

    const cleanTitle = sanitizeText(title, 200);
    const cleanCraftType = sanitizeText(craftType, 100) || 'Traditional Craft';
    const cleanRegion = sanitizeText(region, 100) || 'Registered Craft Cluster';
    const cleanDescription = description ? sanitizeText(description, 2000) : null;

    const parsedMaterials = (typeof materials === 'string'
      ? materials.split(',').map(m => sanitizeText(m, 50)).filter(Boolean)
      : (Array.isArray(materials) ? materials.map(m => sanitizeText(m, 50)).filter(Boolean) : ['Natural Fibers'])
    ).slice(0, 20);

    // Generate unique product code e.g. "KALAM-8842"
    const randomCodeSuffix = Math.floor(1000 + Math.random() * 9000);
    const prefix = (cleanCraftType.replace(/\W/g, '').slice(0, 5) || 'CRAFT').toUpperCase();
    const productCode = `${prefix}-${randomCodeSuffix}`;

    const files = req.files || {};
    const evidenceData = [];

    // Helper to validate evidence URLs against dangerous schemes (XSS prevention)
    const isSafeUrl = (url) => {
      if (typeof url !== 'string') return false;
      const trimmed = url.trim();
      return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/uploads/');
    };

    // Map uploaded evidence (multipart or JSON body URLs)
    if (files.photos && files.photos.length > 0) {
      files.photos.forEach((photo, idx) => {
        evidenceData.push({
          fileUrl: `/uploads/evidence/${photo.filename}`,
          fileType: idx === 0 ? 'PHOTO_FRONT' : 'PHOTO_DETAIL',
          caption: `Craft photo ${idx + 1}`
        });
      });
    } else if (req.body.images) {
      const urls = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
      urls.forEach((url, idx) => {
        if (isSafeUrl(url)) {
          evidenceData.push({
            fileUrl: url.trim(),
            fileType: idx === 0 ? 'PHOTO_FRONT' : 'PHOTO_DETAIL',
            caption: `Craft photo ${idx + 1}`
          });
        }
      });
    }

    if (files.videoProcess && files.videoProcess[0]) {
      evidenceData.push({
        fileUrl: `/uploads/evidence/${files.videoProcess[0].filename}`,
        fileType: 'VIDEO_PROCESS',
        caption: 'Creation Stage Handcrafting Video Proof'
      });
    } else if (req.body.videoTitle || req.body.videoProof) {
      const vTitle = typeof req.body.videoTitle === 'string'
        ? sanitizeText(req.body.videoTitle, 150)
        : (req.body.videoProof?.title ? sanitizeText(req.body.videoProof.title, 150) : 'Creation Stage Handcrafting Video Proof');
      evidenceData.push({
        fileUrl: 'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=800&q=80',
        fileType: 'VIDEO_PROCESS',
        caption: vTitle
      });
    }

    const product = await prisma.product.create({
      data: {
        artisanId: artisan.id,
        productCode,
        title: cleanTitle,
        craftType: cleanCraftType,
        region: cleanRegion,
        materials: parsedMaterials,
        description: cleanDescription,
        status: ProductStatus.PENDING_REVIEW,
        evidence: {
          create: evidenceData
        }
      },
      include: { evidence: true }
    });

    await createAuditLog({
      actorId: req.user.id,
      action: 'PRODUCT_SUBMITTED_FOR_REVIEW',
      targetType: 'Product',
      targetId: product.id
    });

    return res.status(201).json({
      success: true,
      message: 'Product successfully submitted for Council review.',
      product: {
        id: product.id,
        productCode: product.productCode,
        title: product.title,
        status: product.status,
        createdAt: product.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    const artisan = await prisma.artisan.findFirst({
      where: { userId: req.user.id }
    });

    const product = await prisma.product.findFirst({
      where: {
        id,
        artisanId: artisan.id
      },
      include: {
        evidence: true,
        certificates: true,
        reviews: { orderBy: { createdAt: 'desc' } }
      }
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
}

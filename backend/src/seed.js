import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { prisma } from './config/prisma.js';
import { ROLES } from './constants/roles.js';
import { ProductStatus, CertificateStatus, TagStatus } from './constants/statusEnums.js';
import { hashIp } from './services/telemetryService.js';
import { PRIVATE_IDENTITY_DIR } from './services/storageService.js';

export async function seedDatabase() {
  console.log('Seeding database with verified hackathon demonstration data...');

  // Ensure private identity dir has sample mock evidence file
  const sampleDocName = 'mock-aadhaar-devi-prasad.pdf';
  const sampleDocPath = path.join(PRIVATE_IDENTITY_DIR, sampleDocName);
  if (!fs.existsSync(sampleDocPath)) {
    fs.writeFileSync(sampleDocPath, '%PDF-1.4 Mock Government Artisan Registry Document Evidence (Confidential)');
  }

  // 1. Create or update Council Admin User
  const adminPassHash = await bcrypt.hash('AdminPassword2026!', 10);
  const adminUser = await prisma.user.upsert({
    where: { phoneNumber: '+910000000000' },
    create: {
      phoneNumber: '+910000000000',
      passwordHash: adminPassHash,
      role: ROLES.ADMIN
    },
    update: {
      passwordHash: adminPassHash,
      role: ROLES.ADMIN
    }
  });
  console.log('Admin user initialized:', adminUser.phoneNumber);

  // 2. Create or update Verified Artisan (Lakshmi Devi)
  const artisanPhone = '+919876543210';
  const artisanUser = await prisma.user.upsert({
    where: { phoneNumber: artisanPhone },
    create: {
      phoneNumber: artisanPhone,
      role: ROLES.ARTISAN,
      artisan: {
        create: {
          fullName: 'Lakshmi Devi',
          craftType: 'Handloom Weaving',
          region: 'Mangalagiri, Andhra Pradesh',
          experienceYears: 28,
          status: 'VERIFIED',
          identityVerification: {
            create: {
              documentType: 'AADHAAR_MOCK',
              documentNumber: 'XXXX-XXXX-3891',
              documentUrl: sampleDocName,
              status: 'VERIFIED',
              reviewedById: adminUser.id,
              reviewedAt: new Date('2026-01-15T10:00:00Z'),
              reviewNote: 'Master Weaver Certificate verified against Andhra Pradesh Handloom Registry.'
            }
          }
        }
      }
    },
    update: {
      role: ROLES.ARTISAN,
      artisan: {
        update: {
          fullName: 'Lakshmi Devi'
        }
      }
    },
    include: { artisan: true }
  });

  const artisan = await prisma.artisan.findFirst({
    where: { userId: artisanUser.id }
  });
  console.log('Artisan initialized:', artisan.fullName);

  // 3. Create or update Second Artisan (Mohan Lal - Bagru)
  const artisan2User = await prisma.user.upsert({
    where: { phoneNumber: '+919876543211' },
    create: {
      phoneNumber: '+919876543211',
      role: ROLES.ARTISAN,
      artisan: {
        create: {
          fullName: 'Mohan Lal Chippa',
          craftType: 'Bagru Block Printing',
          region: 'Bagru, Rajasthan',
          experienceYears: 22,
          status: 'VERIFIED'
        }
      }
    },
    update: {},
    include: { artisan: true }
  });
  const artisan2 = await prisma.artisan.findFirst({ where: { userId: artisan2User.id } });

  // 4. Create or update Third Artisan (Sitaram Achari - Wood Carving)
  const artisan3User = await prisma.user.upsert({
    where: { phoneNumber: '+919876543212' },
    create: {
      phoneNumber: '+919876543212',
      role: ROLES.ARTISAN,
      artisan: {
        create: {
          fullName: 'Sitaram Achari',
          craftType: 'Traditional Wood Carving',
          region: 'Saharanpur, Uttar Pradesh',
          experienceYears: 34,
          status: 'VERIFIED'
        }
      }
    },
    update: {},
    include: { artisan: true }
  });
  const artisan3 = await prisma.artisan.findFirst({ where: { userId: artisan3User.id } });

  // 5. Seed Scenario 1: KALAM-8842 (Verified Product)
  const prod1 = await prisma.product.upsert({
    where: { productCode: 'KALAM-8842' },
    create: {
      artisanId: artisan.id,
      productCode: 'KALAM-8842',
      title: 'Handloom Mangalagiri Silk Saree',
      craftType: 'Handloom Weaving',
      region: 'Mangalagiri, Andhra Pradesh',
      materials: ['Pure Mulberry Silk', 'Zari Gold Thread', 'Natural Indigo Dye'],
      description: 'Authentic Mangalagiri handloom silk saree featuring traditional Nizam border and certified botanical dyes.',
      status: ProductStatus.APPROVED,
      evidence: {
        create: [
          {
            fileUrl: 'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=800&q=80',
            fileType: 'PHOTO_FRONT',
            caption: 'Front perspective displaying Nizam border motif'
          }
        ]
      }
    },
    update: {}
  });

  // Certificate for KALAM-8842
  await prisma.certificate.upsert({
    where: { certificateCode: 'AUTH-2026-00019' },
    create: {
      certificateCode: 'AUTH-2026-00019',
      productId: prod1.id,
      status: CertificateStatus.ACTIVE,
      qrPayloadUrl: 'https://artisan-verify.org/verify/KALAM-8842',
      metadataSnapshot: {
        productTitle: prod1.title,
        craftType: prod1.craftType,
        region: prod1.region,
        materials: prod1.materials,
        artisanPublicName: artisan.fullName,
        councilCertification: 'GI-Registered Master Craft'
      },
      issuedById: adminUser.id,
      issuedAt: new Date('2026-11-20T10:30:00Z')
    },
    update: {}
  });

  // Verification Tag for KALAM-8842
  await prisma.verificationTag.upsert({
    where: { tagUid: '04:A2:5F:8B:12:00:01' },
    create: {
      tagUid: '04:A2:5F:8B:12:00:01',
      productId: prod1.id,
      tagType: 'NTAG213',
      status: TagStatus.ACTIVE,
      activatedById: adminUser.id,
      activatedAt: new Date('2026-11-20T10:30:00Z')
    },
    update: {}
  });
  console.log('Seeded verified product: KALAM-8842');

  // 6. Seed Scenario 2: BAGRU-9021 (Suspicious Velocity Warning)
  const prod2 = await prisma.product.upsert({
    where: { productCode: 'BAGRU-9021' },
    create: {
      artisanId: artisan2.id,
      productCode: 'BAGRU-9021',
      title: 'Handblock Dabu Printed Cotton Textile',
      craftType: 'Bagru Block Printing',
      region: 'Bagru, Rajasthan',
      materials: ['Organic Desi Cotton', 'Dabu Mud Resist', 'Harda Tannin'],
      description: 'Traditional mud-resist handblock printed fabric using natural fermented indigo vats.',
      status: ProductStatus.APPROVED,
      evidence: {
        create: [
          {
            fileUrl: 'https://images.unsplash.com/photo-1594897030560-6921b38f815a?auto=format&fit=crop&w=800&q=80',
            fileType: 'PHOTO_FRONT',
            caption: 'Handblock dabu print fabric swatch'
          }
        ]
      }
    },
    update: {}
  });

  await prisma.certificate.upsert({
    where: { certificateCode: 'AUTH-2026-00042' },
    create: {
      certificateCode: 'AUTH-2026-00042',
      productId: prod2.id,
      status: CertificateStatus.ACTIVE,
      qrPayloadUrl: 'https://artisan-verify.org/verify/BAGRU-9021',
      metadataSnapshot: {
        productTitle: prod2.title,
        craftType: prod2.craftType,
        region: prod2.region,
        materials: prod2.materials,
        artisanPublicName: artisan2.fullName,
        councilCertification: 'GI-Registered Traditional Textile'
      },
      issuedById: adminUser.id,
      issuedAt: new Date('2026-11-15T09:00:00Z')
    },
    update: {}
  });

  await prisma.verificationTag.upsert({
    where: { tagUid: '04:A2:5F:8B:12:00:02' },
    create: {
      tagUid: '04:A2:5F:8B:12:00:02',
      productId: prod2.id,
      tagType: 'NTAG213',
      status: TagStatus.ACTIVE,
      activatedById: adminUser.id,
      activatedAt: new Date('2026-11-15T09:00:00Z')
    },
    update: {}
  });

  // Seed 6 recent scan events within the last 5 minutes to trigger the velocity heuristic
  const now = new Date();
  for (let i = 0; i < 6; i++) {
    await prisma.scanEvent.create({
      data: {
        productId: prod2.id,
        channel: 'QR_CODE',
        ipHmac: hashIp(`198.51.100.${10 + i}`),
        scannedAt: new Date(now.getTime() - (5 - i) * 30 * 1000), // Spaced over last 2.5 minutes
        isSuspicious: true,
        flagReason: 'High scan velocity detected: multiple distinct IP queries within 5 minutes.'
      }
    });
  }
  console.log('Seeded high-velocity warning product: BAGRU-9021');

  // 7. Seed Scenario 3: REVOKED-0019 (Revoked Certificate Alert)
  const prod3 = await prisma.product.upsert({
    where: { productCode: 'REVOKED-0019' },
    create: {
      artisanId: artisan3.id,
      productCode: 'REVOKED-0019',
      title: 'Handcrafted Sheesham Rosewood Panel',
      craftType: 'Traditional Wood Carving',
      region: 'Saharanpur, Uttar Pradesh',
      materials: ['Reclaimed Sheesham Wood', 'Natural Beeswax Polish'],
      description: 'Elaborately carved floral jaali lattice screen panel.',
      status: ProductStatus.APPROVED,
      evidence: {
        create: [
          {
            fileUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
            fileType: 'PHOTO_FRONT',
            caption: 'Carved rosewood lattice screen'
          }
        ]
      }
    },
    update: {}
  });

  await prisma.certificate.upsert({
    where: { certificateCode: 'AUTH-REVOKED-0019' },
    create: {
      certificateCode: 'AUTH-REVOKED-0019',
      productId: prod3.id,
      status: CertificateStatus.REVOKED,
      qrPayloadUrl: 'https://artisan-verify.org/verify/REVOKED-0019',
      metadataSnapshot: {
        productTitle: prod3.title,
        craftType: prod3.craftType,
        region: prod3.region,
        materials: prod3.materials,
        artisanPublicName: artisan3.fullName
      },
      issuedById: adminUser.id,
      issuedAt: new Date('2026-10-10T11:00:00Z'),
      revokedById: adminUser.id,
      revokedAt: new Date('2026-11-26T14:10:00Z'),
      revocationReason: 'Tamper-evident label breached and reported damaged during commercial transit.'
    },
    update: {}
  });
  console.log('Seeded revoked product: REVOKED-0019');

  console.log('Database seeding successfully completed!');
}

if (process.argv[1].endsWith('seed.js')) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

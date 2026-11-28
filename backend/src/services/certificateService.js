export function generateCertificateCode() {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `AUTH-2026-0${randomSuffix}`;
}

export function generateVerificationCode() {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `VER-${randomSuffix}`;
}

/**
 * Builds a strictly sanitized public snapshot.
 * GUARANTEE: Never includes Aadhaar/ID numbers, document URLs, home addresses, phone numbers,
 * email addresses, internal admin reviewer IDs, or raw IP hashes.
 */
export function buildSanitizedMetadataSnapshot({ product, artisan }) {
  return {
    productTitle: product.title,
    craftType: product.craftType || artisan?.craftType || 'Traditional Handcraft',
    region: product.region || artisan?.region || 'Registered Craft Cluster',
    materials: Array.isArray(product.materials) ? product.materials : ['Traditional Natural Fibers'],
    artisanPublicName: artisan?.fullName || 'Verified Craft Practitioner',
    artisanVerificationStatus: artisan?.status || 'VERIFIED',
    certificationBody: 'All India Handloom & Handicrafts Verification Council',
    standard: 'Handicraft & GI Authenticity Standard v2.6',
    issuedYear: 2026
  };
}

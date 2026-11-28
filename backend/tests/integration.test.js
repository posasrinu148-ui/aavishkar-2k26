import assert from 'assert';
import request from 'http';
import app from '../src/server.js';
import { prisma } from '../src/config/prisma.js';

let server;
let baseUrl;

function makeRequest(path, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const reqHeaders = { ...headers };
    let payload = null;

    if (body) {
      payload = typeof body === 'string' ? body : JSON.stringify(body);
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = request.request(url, { method, headers: reqHeaders }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch {
          json = data;
        }
        resolve({ status: res.statusCode, headers: res.headers, body: json });
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  console.log('\n======================================================');
  console.log('STARTING ARTISAN BACKEND INTEGRATION TEST SUITE');
  console.log('======================================================\n');

  // Start HTTP server on random free port
  server = app.listen(0);
  const port = server.address().port;
  baseUrl = `http://127.0.0.1:${port}`;
  console.log(`Test server running on ${baseUrl}\n`);

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  [FAIL] ${name}:`, err.message);
      failed++;
    }
  }

  // --- SUITE 1: PUBLIC PRODUCT VERIFICATION ---
  console.log('--- 1. Public Verification Scenarios ---');

  await test('1.1 Verified Product: GET /api/verify/KALAM-8842', async () => {
    const res = await makeRequest('/api/verify/KALAM-8842');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.status, 'VERIFIED');
    assert.strictEqual(res.body.product.productCode, 'KALAM-8842');
    assert.strictEqual(res.body.certificate.certificateCode, 'AUTH-2026-00019');
    assert.strictEqual(res.body.certificate.status, 'ACTIVE');
    assert.strictEqual(res.body.hasWarning, false);
    // Ensure no PII leakage
    assert.strictEqual(res.body.product.aadhaarNumber, undefined);
    assert.strictEqual(res.body.artisan.phoneNumber, undefined);
  });

  await test('1.2 High Scan Velocity Warning: GET /api/verify/BAGRU-9021', async () => {
    const res = await makeRequest('/api/verify/BAGRU-9021');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.status, 'VERIFIED');
    assert.strictEqual(res.body.hasWarning, true);
    assert.strictEqual(res.body.warning.type, 'HIGH_SCAN_VELOCITY');
    assert.strictEqual(res.body.isSuspicious, true);
  });

  await test('1.3 Revoked Certificate Alert: GET /api/verify/REVOKED-0019', async () => {
    const res = await makeRequest('/api/verify/REVOKED-0019');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.status, 'REVOKED');
    assert.strictEqual(res.body.hasWarning, true);
    assert.strictEqual(res.body.warning.type, 'CERTIFICATE_REVOKED');
  });

  await test('1.4 Unknown Code: GET /api/verify/UNKNOWN-9999', async () => {
    const res = await makeRequest('/api/verify/UNKNOWN-9999');
    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.status, 'NOT_FOUND');
  });

  // --- SUITE 2: AUTHENTICATION & ACCESS CONTROL ---
  console.log('\n--- 2. Authentication & Access Control Scenarios ---');

  let artisanToken = null;
  let adminToken = null;

  await test('2.1 Request Phone OTP: POST /api/auth/send-otp', async () => {
    const res = await makeRequest('/api/auth/send-otp', {
      method: 'POST',
      body: { phoneNumber: '+91 98765 43210' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.isMockDemonstration, true);
  });

  await test('2.2 Verify Invalid OTP: POST /api/auth/verify-otp (Rejection)', async () => {
    const res = await makeRequest('/api/auth/verify-otp', {
      method: 'POST',
      body: { phoneNumber: '+91 98765 43210', otp: '000000' }
    });
    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
  });

  await test('2.3 Verify Valid OTP: POST /api/auth/verify-otp (Success)', async () => {
    const res = await makeRequest('/api/auth/verify-otp', {
      method: 'POST',
      body: { phoneNumber: '+91 98765 43210', otp: '483921' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.token);
    assert.strictEqual(res.body.user.role, 'ARTISAN');
    assert.ok(res.body.artisan.fullName === 'Devi Prasad' || res.body.artisan.fullName === 'Lakshmi Devi');
    artisanToken = res.body.token;
  });

  await test('2.4 Council Admin Login: POST /api/auth/login-admin', async () => {
    const res = await makeRequest('/api/auth/login-admin', {
      method: 'POST',
      body: { email: 'inspector@craftregistry.org', password: 'AdminPassword2026!' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.user.role, 'ADMIN');
    assert.ok(res.body.token);
    adminToken = res.body.token;
  });

  await test('2.5 Admin Session Verification: GET /api/auth/me', async () => {
    const res = await makeRequest('/api/auth/me', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.user.role, 'ADMIN');
  });

  // --- SUITE 3: ARTISAN WORKFLOWS ---
  console.log('\n--- 3. Artisan Workflows Scenarios ---');

  let newSubmittedProductId = null;

  await test('3.1 Get Artisan Profile: GET /api/artisan/profile', async () => {
    const res = await makeRequest('/api/artisan/profile', {
      headers: { Authorization: `Bearer ${artisanToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.artisan.fullName === 'Devi Prasad' || res.body.artisan.fullName === 'Lakshmi Devi');
    assert.strictEqual(res.body.artisan.status, 'VERIFIED');
  });

  await test('3.2 Submit New Product for Review: POST /api/artisan/products', async () => {
    const res = await makeRequest('/api/artisan/products', {
      method: 'POST',
      headers: { Authorization: `Bearer ${artisanToken}` },
      body: {
        title: 'Authentic Kalamkari Handpainted Cotton Dupatta',
        craftType: 'Kalamkari Art',
        region: 'Srikalahasti, Andhra Pradesh',
        materials: ['Organic Cotton', 'Myrobalan Mordant', 'Madder Root Dye'],
        description: 'Traditional temple tree motif painted with tamarind pen and vegetable colors.'
      }
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.product.status, 'PENDING_REVIEW');
    newSubmittedProductId = res.body.product.id;
  });

  await test('3.3 List Artisan Products: GET /api/artisan/products', async () => {
    const res = await makeRequest('/api/artisan/products', {
      headers: { Authorization: `Bearer ${artisanToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.products.length >= 2);
  });

  // --- SUITE 4: COUNCIL ADMIN GOVERNANCE & SECURITY ---
  console.log('\n--- 4. Council Admin Governance & Atomic Issuance ---');

  await test('4.1 List Artisans Queue: GET /api/admin/artisans', async () => {
    const res = await makeRequest('/api/admin/artisans', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.artisans.length >= 1);
  });

  await test('4.2 Stream Artisan Identity Doc (Authorized Admin): GET /api/admin/artisans/:id/identity-doc', async () => {
    const artisanRecord = await prisma.artisan.findFirst({
      where: { OR: [{ fullName: 'Devi Prasad' }, { fullName: 'Lakshmi Devi' }] },
      include: { identityVerification: true }
    });

    const res = await makeRequest(`/api/admin/artisans/${artisanRecord.id}/identity-doc`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.headers['x-content-type-options'], 'nosniff');

    // Confirm AuditLog recorded this sensitive access
    const log = await prisma.auditLog.findFirst({
      where: {
        action: 'IDENTITY_DOCUMENT_VIEWED',
        targetId: artisanRecord.identityVerification.id
      }
    });
    assert.ok(log, 'AuditLog entry must exist for identity document access');
  });

  await test('4.3 Block Unauthorized User from Streaming Identity Doc (RBAC Enforcement)', async () => {
    const artisanRecord = await prisma.artisan.findFirst({
      where: { OR: [{ fullName: 'Devi Prasad' }, { fullName: 'Lakshmi Devi' }] }
    });
    const res = await makeRequest(`/api/admin/artisans/${artisanRecord.id}/identity-doc`, {
      headers: { Authorization: `Bearer ${artisanToken}` } // Artisan role should be forbidden
    });
    assert.strictEqual(res.status, 403);
  });

  await test('4.4 Council Review & Approve Product: POST /api/admin/products/:id/review', async () => {
    const res = await makeRequest(`/api/admin/products/${newSubmittedProductId}/review`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { action: 'APPROVE', notes: 'Traditional tree motif and organic vegetable dye verified.' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'APPROVED');
  });

  let issuedCertificateCode = null;
  let activeTagUid = null;

  await test('4.5 Atomic Certificate Issuance & NFC Pairing: POST /api/admin/products/:id/issue-certificate', async () => {
    const dynamicTagUid = `04:A2:5F:8B:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}`;
    const res = await makeRequest(`/api/admin/products/${newSubmittedProductId}/issue-certificate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { tagUid: dynamicTagUid, tagType: 'NTAG213' }
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.certificate.status, 'ACTIVE');
    assert.strictEqual(res.body.tag.status, 'ACTIVE');
    issuedCertificateCode = res.body.certificate.certificateCode;
    activeTagUid = res.body.tag.tagUid;
  });

  await test('4.6 PostgreSQL Partial Unique Index Enforcement (At Most 1 ACTIVE Certificate)', async () => {
    // Attempting to bypass business logic and directly insert a SECOND active certificate
    let threwConstraintError = false;
    try {
      await prisma.certificate.create({
        data: {
          productId: newSubmittedProductId,
          certificateCode: `ILLEGAL-DUPLICATE-${Date.now()}`,
          status: 'ACTIVE',
          qrPayloadUrl: 'https://artisan-verify.org/verify/DUPLICATE',
          metadataSnapshot: {}
        }
      });
    } catch (err) {
      threwConstraintError = true;
      assert.ok(
        err.message.includes('unique_active_certificate_per_product') || err.message.includes('Unique constraint failed'),
        `Error must be unique constraint violation: ${err.message}`
      );
    }
    assert.strictEqual(threwConstraintError, true, 'Database must reject second ACTIVE certificate on same product');
  });

  await test('4.7 NFC Tag Damage Reporting: POST /api/admin/tags/:id/report-damage', async () => {
    const res = await makeRequest(`/api/admin/tags/${activeTagUid}/report-damage`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { note: 'Antenna damaged during saree edge finishing.' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'DAMAGED');

    // Confirm Digital Certificate remains ACTIVE despite tag damage
    const cert = await prisma.certificate.findUnique({
      where: { certificateCode: issuedCertificateCode }
    });
    assert.strictEqual(cert.status, 'ACTIVE');
  });

  await test('4.8 Certificate Revocation: POST /api/admin/certificates/:id/revoke', async () => {
    const res = await makeRequest(`/api/admin/certificates/${issuedCertificateCode}/revoke`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { reason: 'Counterfeit replica discovered using copied packaging.' }
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'REVOKED');
  });

  await test('4.9 Check Revocation Status on Public API for newly revoked product', async () => {
    const prod = await prisma.product.findUnique({ where: { id: newSubmittedProductId } });
    const res = await makeRequest(`/api/verify/${prod.productCode}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'REVOKED');
    assert.strictEqual(res.body.hasWarning, true);
  });

  await test('4.10 Admin Telemetry History: GET /api/admin/scans/telemetry', async () => {
    const res = await makeRequest('/api/admin/scans/telemetry', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.scans.length >= 1);
  });

  console.log('\n======================================================');
  console.log(`TEST SUITE RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================\n');

  server.close();
  await prisma.$disconnect();

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch((err) => {
  console.error('Fatal test execution error:', err);
  if (server) server.close();
  process.exit(1);
});

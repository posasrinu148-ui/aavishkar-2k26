import crypto from 'crypto';
import { config } from '../config/env.js';
import { prisma } from '../config/prisma.js';

/**
 * Pseudonymize client IP address using HMAC-SHA256 with server-side secret
 * Raw IPs are NEVER stored or logged.
 */
export function hashIp(clientIp) {
  if (!clientIp) return 'unknown-ip-hmac';
  const cleanIp = String(clientIp).split(',')[0].replace(/^::ffff:/, '').trim();
  return crypto.createHmac('sha256', config.ipHashSecret).update(cleanIp).digest('hex');
}

/**
 * Record a scan event and evaluate velocity heuristic thresholds
 * Note: Suspicious scan is treated strictly as an ADVISORY WARNING, not proof of counterfeiting.
 */
export async function recordScanTelemetry({
  productId,
  certificateId = null,
  tagId = null,
  channel = 'QR_CODE',
  clientIp,
  tx = prisma
}) {
  const ipHmac = hashIp(clientIp);
  const now = new Date();
  const windowStart = new Date(now.getTime() - 15 * 60 * 1000); // 15-minute sliding window

  // Count recent scans for this product within window
  const recentScans = await tx.scanEvent.findMany({
    where: {
      productId,
      scannedAt: { gte: windowStart }
    },
    select: { ipHmac: true }
  });

  const distinctIps = new Set(recentScans.map(s => s.ipHmac));
  distinctIps.add(ipHmac);

  // Velocity heuristic: more than 4 scans from distinct IPs within 15 minutes triggers advisory warning
  const isSuspicious = recentScans.length >= 4 && distinctIps.size >= 3;
  const flagReason = isSuspicious
    ? `High scan velocity detected: ${recentScans.length + 1} scans across ${distinctIps.size} network endpoints within 15 minutes.`
    : null;

  const scanEvent = await tx.scanEvent.create({
    data: {
      productId,
      certificateId,
      tagId,
      channel,
      ipHmac,
      scannedAt: now,
      isSuspicious,
      flagReason
    }
  });

  return {
    scanEvent,
    isSuspicious,
    flagReason,
    totalWindowScans: recentScans.length + 1
  };
}

/**
 * Retention Policy Execution: Prune scan events older than retention period (e.g. 90 days)
 * Preserves compliance and prevents indefinite database table expansion.
 */
export async function pruneOldScanEvents(retentionDays = 90) {
  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
  const result = await prisma.scanEvent.deleteMany({
    where: {
      scannedAt: { lt: cutoff },
      isSuspicious: false // Preserve suspicious anomalies for forensic and audit history
    }
  });
  return result.count;
}

import { prisma } from '../config/prisma.js';

export async function createAuditLog({ actorId, action, targetType, targetId, metadata, ipHmac, tx = prisma }) {
  try {
    return await tx.auditLog.create({
      data: {
        actorId: actorId || null,
        action,
        targetType,
        targetId: targetId ? String(targetId) : 'N/A',
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : null,
        ipHmac: ipHmac || null
      }
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
    // Non-blocking for primary transaction unless fatal
    return null;
  }
}

import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { config } from '../config/env.js';

export async function createOtpChallenge(phoneNumber) {
  const cleanPhone = phoneNumber.replace(/\s+/g, '');
  const now = new Date();

  // Invalidate any previously active unconsumed challenges for this phone number
  await prisma.otpChallenge.updateMany({
    where: {
      phoneNumber: cleanPhone,
      consumedAt: null
    },
    data: {
      consumedAt: now
    }
  });

  const otp = config.demoOtp; // Demo mock OTP 483921
  const otpHash = await bcrypt.hash(otp, 10);
  const expiresAt = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutes

  const challenge = await prisma.otpChallenge.create({
    data: {
      phoneNumber: cleanPhone,
      otpHash,
      attemptCount: 0,
      maxAttempts: 3,
      expiresAt
    }
  });

  return {
    challengeId: challenge.id,
    phoneNumber: cleanPhone,
    expiresAt,
    expiresInSeconds: 300,
    demoCode: otp
  };
}

export async function verifyOtpChallenge(phoneNumber, enteredOtp) {
  const cleanPhone = phoneNumber.replace(/\s+/g, '');
  const now = new Date();

  // Find latest unconsumed challenge for this phone number
  const challenge = await prisma.otpChallenge.findFirst({
    where: {
      phoneNumber: cleanPhone,
      consumedAt: null,
      expiresAt: { gt: now }
    },
    orderBy: { createdAt: 'desc' }
  });

  if (!challenge) {
    return { success: false, message: 'OTP expired or not found. Please request a new code.' };
  }

  if (challenge.attemptCount >= challenge.maxAttempts) {
    return { success: false, message: 'Maximum verification attempts exceeded. Please request a new code.' };
  }

  const isValid = await bcrypt.compare(enteredOtp.trim(), challenge.otpHash);

  if (!isValid) {
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { attemptCount: challenge.attemptCount + 1 }
    });
    return { success: false, message: 'Invalid verification code. Please check and try again.' };
  }

  // Mark consumed
  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { consumedAt: now }
  });

  return { success: true, challenge };
}

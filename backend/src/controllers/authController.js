import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { config } from '../config/env.js';
import { ROLES } from '../constants/roles.js';
import { createOtpChallenge, verifyOtpChallenge } from '../services/otpService.js';
import { createAuditLog } from '../utils/auditLogger.js';

function isValidPhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length >= 8 && digitsOnly.length <= 15 && /^\+?[0-9\s\-()]{8,20}$/.test(phone.trim());
}

export async function sendOtp(req, res, next) {
  try {
    const { phoneNumber } = req.body;
    if (!phoneNumber || !isValidPhone(phoneNumber)) {
      return res.status(400).json({
        success: false,
        message: 'A valid mobile number is required (e.g. +91 98765 43210).'
      });
    }

    const challenge = await createOtpChallenge(phoneNumber);

    return res.status(200).json({
      success: true,
      message: 'Verification code dispatched via SMS.',
      phoneNumber: challenge.phoneNumber,
      expiresInSeconds: challenge.expiresInSeconds,
      isMockDemonstration: true
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const { phoneNumber, otp } = req.body;
    if (!phoneNumber || !isValidPhone(phoneNumber)) {
      return res.status(400).json({ success: false, message: 'Valid phone number is required.' });
    }
    if (!otp || typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
      return res.status(400).json({ success: false, message: 'Verification code must be a 6-digit numeric code.' });
    }

    const verification = await verifyOtpChallenge(phoneNumber, otp);
    if (!verification.success) {
      return res.status(400).json({ success: false, message: verification.message });
    }

    const cleanPhone = phoneNumber.replace(/\s+/g, '');

    // Find or create User with role ARTISAN
    let user = await prisma.user.findUnique({
      where: { phoneNumber: cleanPhone },
      include: { artisan: true }
    });

    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      user = await prisma.user.create({
        data: {
          phoneNumber: cleanPhone,
          role: ROLES.ARTISAN,
          artisan: {
            create: {
              fullName: 'New Artisan Practitioner',
              craftType: 'Traditional Craft',
              region: 'Craft Cluster',
              experienceYears: 5,
              status: 'PENDING_VERIFICATION'
            }
          }
        },
        include: { artisan: true }
      });
    }

    // Issue JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role, phoneNumber: user.phoneNumber },
      config.jwtSecret,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Authentication successful.',
      token,
      isNewUser,
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        role: user.role
      },
      artisan: user.artisan ? {
        id: user.artisan.id,
        fullName: user.artisan.fullName,
        craftType: user.artisan.craftType,
        region: user.artisan.region,
        status: user.artisan.status
      } : null
    });
  } catch (error) {
    next(error);
  }
}

export async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    // Mock Admin credentials for Hackathon Evaluation
    const defaultAdminEmail = 'inspector@craftregistry.org';
    const defaultAdminPass = 'AdminPassword2026!';

    if (email.toLowerCase() !== defaultAdminEmail.toLowerCase() || password !== defaultAdminPass) {
      return res.status(401).json({ success: false, message: 'Invalid council administrative credentials.' });
    }

    // Ensure Admin user exists in DB
    const adminPhone = '+910000000000';
    let adminUser = await prisma.user.findFirst({
      where: { role: ROLES.ADMIN }
    });

    if (!adminUser) {
      const passHash = await bcrypt.hash(defaultAdminPass, 10);
      adminUser = await prisma.user.create({
        data: {
          phoneNumber: adminPhone,
          passwordHash: passHash,
          role: ROLES.ADMIN
        }
      });
    }

    const token = jwt.sign(
      { userId: adminUser.id, role: adminUser.role, email: defaultAdminEmail },
      config.jwtSecret,
      { expiresIn: '1d' }
    );

    await createAuditLog({
      actorId: adminUser.id,
      action: 'ADMIN_LOGIN_SUCCESS',
      targetType: 'User',
      targetId: adminUser.id
    });

    return res.status(200).json({
      success: true,
      message: 'Admin council session authenticated.',
      token,
      user: {
        id: adminUser.id,
        email: defaultAdminEmail,
        role: adminUser.role,
        fullName: 'Council Lead Verifier'
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        artisan: {
          include: { identityVerification: true }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        phoneNumber: user.phoneNumber,
        role: user.role,
        artisan: user.artisan ? {
          id: user.artisan.id,
          fullName: user.artisan.fullName,
          craftType: user.artisan.craftType,
          region: user.artisan.region,
          status: user.artisan.status,
          hasIdentityUploaded: !!user.artisan.identityVerification,
          identityStatus: user.artisan.identityVerification?.status || null
        } : null
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    if (req.user?.id) {
      await createAuditLog({
        actorId: req.user.id,
        action: 'USER_LOGOUT',
        targetType: 'User',
        targetId: req.user.id
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required.' });
    }

    // Password strength enforcement
    if (newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[!@#$%^&*]/.test(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long and include an uppercase letter, a number, and a special character (!@#$%^&*).'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Verify current password
    const valid = await bcrypt.compare(currentPassword, user.passwordHash || '');
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Current password does not match.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash }
    });

    await createAuditLog({
      actorId: user.id,
      action: 'PASSWORD_CHANGED',
      targetType: 'User',
      targetId: user.id
    });

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.'
    });
  } catch (error) {
    next(error);
  }
}

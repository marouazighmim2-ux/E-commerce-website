import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { signToken } from '../lib/jwt.js';
import type { AuthRequest } from '../middleware/auth.js';

const authCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const sanitizeUser = (user: {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: 'CUSTOMER' | 'ADMIN';
}) => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

export const register = async (req: Request, res: Response) => {
  try {
    const body = req.body ?? {};
    const incomingRole = typeof body.role === 'string' ? body.role : undefined;
    const fullName = typeof body.fullName === 'string' ? body.fullName : typeof body.name === 'string' ? body.name : '';
    const email = body.email;
    const password = body.password;
    const phone = body.phone;

    if (incomingRole && String(incomingRole).toLowerCase() === 'admin') {
      return res.status(400).json({ success: false, message: 'Admin role cannot be assigned during public registration.' });
    }

    if (!fullName.trim() || !email || !password) {
      return res.status(400).json({ success: false, message: 'fullName, email and password are required.' });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ success: false, message: 'password must be a string of at least 8 characters.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (existingUser) {
      return res.status(409).json({ success: false, message: 'User already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        fullName: fullName.trim(),
        email: normalizedEmail,
        passwordHash,
        phone: phone ? String(phone) : null,
        role: 'CUSTOMER',
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    res.cookie('token', token, authCookieOptions);

    return res.status(201).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error(error);
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: 'Failed to register user.' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        passwordHash: true,
      },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isValid = await bcrypt.compare(String(password), user.passwordHash);

    if (!isValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    res.cookie('token', token, authCookieOptions);

    return res.status(200).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error(error);
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Failed to login.' });
  }
};

export const logout = (_req: Request, res: Response) => {
  res.clearCookie('token', { path: '/' });
  return res.status(200).json({ success: true, message: 'Logged out.' });
};

export const me = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.status(200).json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    console.error(error);
    console.error('Me error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load user.' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const body = req.body ?? {};

    const protectedFields = ['role', 'id', 'passwordHash', 'password', 'userId'];
    if (protectedFields.some((field) => field in body) || 'email' in body) {
      return res.status(400).json({ success: false, message: 'Only fullName and phone can be updated from this endpoint.' });
    }

    const { fullName, phone } = body;
    if (fullName !== undefined && (typeof fullName !== 'string' || !fullName.trim() || fullName.trim().length > 120)) {
      return res.status(400).json({ success: false, message: 'fullName must be a non-empty string of 120 characters or fewer.' });
    }
    if (phone !== undefined && phone !== null && (typeof phone !== 'string' || phone.trim().length > 30)) {
      return res.status(400).json({ success: false, message: 'phone must be 30 characters or fewer.' });
    }
    if (fullName === undefined && phone === undefined) {
      return res.status(400).json({ success: false, message: 'No editable profile fields were provided.' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(fullName !== undefined ? { fullName: fullName.trim() } : {}),
        ...(phone !== undefined ? { phone: phone ? phone.trim() : null } : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    return res.status(200).json({ success: true, user: sanitizeUser(updatedUser) });
  } catch (error) {
    console.error(error);
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

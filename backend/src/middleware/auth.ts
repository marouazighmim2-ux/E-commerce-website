import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { verifyToken } from '../lib/jwt.js';

export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: 'CUSTOMER' | 'ADMIN';
    };
}

const readToken = (req: Request) => {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const cookieToken = typeof req.cookies?.token === 'string' ? req.cookies.token : typeof req.cookies?.noryfix_session === 'string' ? req.cookies.noryfix_session : null;

    return cookieToken ?? bearerToken;
};

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const token = readToken(req);

        if (!token) {
            return res.status(401).json({ success: false, message: 'Authentication required.' });
        }

        const payload = verifyToken(token);

        const user = await prisma.user.findUnique({
            where: { id: payload.id },
            select: {
                id: true,
                email: true,
                role: true,
            },
        });

        if (!user) {
            return res.status(401).json({ success: false, message: 'User not found.' });
        }

        req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
        };

        next();
    } catch {
        return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
    }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ success: false, message: 'Forbidden. Admin access required.' });
    }

    next();
};

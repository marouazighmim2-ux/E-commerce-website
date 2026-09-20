import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET?.trim();
if (!JWT_SECRET && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is required.');
}

const signingSecret = JWT_SECRET || 'development-only-jwt-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export const signToken = (payload: object) =>
    jwt.sign(payload, signingSecret, { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });

export const verifyToken = (token: string) =>
    jwt.verify(token, signingSecret) as { id: string; email: string; role: string };

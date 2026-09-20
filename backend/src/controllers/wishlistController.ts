import { Prisma } from '@prisma/client';
import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { prisma } from '../lib/prisma.js';

const wishlistSelect = {
  id: true,
  productId: true,
  createdAt: true,
  product: {
    select: {
      id: true,
      name: true,
      slug: true,
      brand: true,
      model: true,
      sku: true,
      price: true,
      originalPrice: true,
      stock: true,
      description: true,
      rating: true,
      reviewCount: true,
      category: { select: { id: true, name: true, slug: true } },
      images: { select: { url: true, sortOrder: true }, orderBy: { sortOrder: 'asc' as const }, take: 1 },
    },
  },
} satisfies Prisma.WishlistItemSelect;

export const getWishlist = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const items = await prisma.wishlistItem.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'asc' }, select: wishlistSelect });
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    console.error('Get wishlist error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load wishlist.' });
  }
};

export const addWishlistItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const productId = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
    const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    try {
      await prisma.wishlistItem.create({ data: { userId: req.user.id, productId } });
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error;
    }
    const items = await prisma.wishlistItem.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'asc' }, select: wishlistSelect });
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    console.error('Add wishlist item error:', error);
    return res.status(500).json({ success: false, message: 'Failed to add wishlist item.' });
  }
};

export const removeWishlistItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const productId = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
    await prisma.wishlistItem.deleteMany({ where: { userId: req.user.id, productId } });
    const items = await prisma.wishlistItem.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'asc' }, select: wishlistSelect });
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    console.error('Remove wishlist item error:', error);
    return res.status(500).json({ success: false, message: 'Failed to remove wishlist item.' });
  }
};

export const clearWishlist = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    await prisma.wishlistItem.deleteMany({ where: { userId: req.user.id } });
    return res.status(200).json({ success: true, data: [] });
  } catch (error) {
    console.error('Clear wishlist error:', error);
    return res.status(500).json({ success: false, message: 'Failed to clear wishlist.' });
  }
};

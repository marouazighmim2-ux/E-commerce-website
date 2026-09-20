import { Prisma } from '@prisma/client';
import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { prisma } from '../lib/prisma.js';

const productInclude = {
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
} satisfies Prisma.CartItemInclude;

const cartInclude = { items: { include: productInclude, orderBy: { createdAt: 'asc' as const } } } satisfies Prisma.CartInclude;
const validQuantity = (value: unknown) => Number.isInteger(value) && Number(value) > 0 && Number(value) <= 100;

const getOwnedCart = async (userId: string) => prisma.cart.findUnique({ where: { userId }, include: cartInclude });

export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const cart = await getOwnedCart(req.user.id);
    return res.status(200).json({ success: true, data: cart ?? { id: null, userId: req.user.id, items: [] } });
  } catch (error) {
    console.error('Get cart error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load cart.' });
  }
};

export const addCartItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const productId = typeof req.body?.productId === 'string' ? req.body.productId : '';
    const quantity = req.body?.quantity;
    if (!productId) return res.status(400).json({ success: false, message: 'productId is required.' });
    if (!validQuantity(quantity)) return res.status(400).json({ success: false, message: 'quantity must be a positive integer of 100 or fewer.' });

    const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, stock: true } });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const cart = await prisma.$transaction(async (transaction) => {
      const ownedCart = await transaction.cart.upsert({ where: { userId: req.user!.id }, create: { userId: req.user!.id }, update: {} });
      const existing = await transaction.cartItem.findUnique({ where: { cartId_productId: { cartId: ownedCart.id, productId } }, select: { quantity: true } });
      const nextQuantity = (existing?.quantity ?? 0) + Number(quantity);
      if (nextQuantity > product.stock) throw new Error('INSUFFICIENT_STOCK');
      if (existing) {
        await transaction.cartItem.update({ where: { cartId_productId: { cartId: ownedCart.id, productId } }, data: { quantity: nextQuantity } });
      } else {
        await transaction.cartItem.create({ data: { cartId: ownedCart.id, productId, quantity: Number(quantity) } });
      }
      return transaction.cart.findUniqueOrThrow({ where: { id: ownedCart.id }, include: cartInclude });
    });
    return res.status(200).json({ success: true, data: cart });
  } catch (error) {
    if (error instanceof Error && error.message === 'INSUFFICIENT_STOCK') return res.status(409).json({ success: false, message: 'Insufficient stock.' });
    console.error('Add cart item error:', error);
    return res.status(500).json({ success: false, message: 'Failed to add cart item.' });
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const productId = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
    const quantity = req.body?.quantity;
    if (!validQuantity(quantity)) return res.status(400).json({ success: false, message: 'quantity must be a positive integer of 100 or fewer.' });
    const item = await prisma.cartItem.findFirst({ where: { productId, cart: { userId: req.user.id } }, select: { id: true, cartId: true, product: { select: { stock: true } } } });
    if (!item) return res.status(404).json({ success: false, message: 'Cart item not found.' });
    if (Number(quantity) > item.product.stock) return res.status(409).json({ success: false, message: 'Insufficient stock.' });
    await prisma.cartItem.update({ where: { id: item.id }, data: { quantity: Number(quantity) } });
    return res.status(200).json({ success: true, data: await getOwnedCart(req.user.id) });
  } catch (error) {
    console.error('Update cart item error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update cart item.' });
  }
};

export const removeCartItem = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const productId = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
    const item = await prisma.cartItem.findFirst({ where: { productId, cart: { userId: req.user.id } }, select: { id: true } });
    if (!item) return res.status(404).json({ success: false, message: 'Cart item not found.' });
    await prisma.cartItem.delete({ where: { id: item.id } });
    return res.status(200).json({ success: true, data: await getOwnedCart(req.user.id) });
  } catch (error) {
    console.error('Remove cart item error:', error);
    return res.status(500).json({ success: false, message: 'Failed to remove cart item.' });
  }
};

export const clearCart = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
    const cart = await prisma.cart.findUnique({ where: { userId: req.user.id }, select: { id: true } });
    if (cart) await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    return res.status(200).json({ success: true, data: { id: cart?.id ?? null, userId: req.user.id, items: [] } });
  } catch (error) {
    console.error('Clear cart error:', error);
    return res.status(500).json({ success: false, message: 'Failed to clear cart.' });
  }
};

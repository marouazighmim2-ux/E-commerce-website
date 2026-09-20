import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { prisma } from '../lib/prisma.js';
import {
  adjustProductStock,
  InventoryConcurrencyError,
  InvalidInventoryAdjustmentError,
  isManualMovementType,
} from '../lib/inventoryManagement.js';

const inventoryProductInclude = {
  category: { select: { id: true, name: true, slug: true } },
  inventoryMovements: {
    orderBy: { createdAt: 'desc' as const },
    take: 10,
    select: {
      id: true,
      orderId: true,
      type: true,
      quantity: true,
      previousStock: true,
      newStock: true,
      actorUserId: true,
      createdAt: true,
    },
  },
};

const movementInclude = {
  product: { select: { id: true, name: true, sku: true, stock: true } },
  order: { select: { id: true, orderNumber: true, status: true } },
  actor: { select: { id: true, fullName: true, email: true, role: true } },
};

export const getAdminInventory = async (req: AuthRequest, res: Response) => {
  try {
    const { search, category, lowStock, outOfStock } = req.query;
    const where: Record<string, unknown> = {};
    if (typeof search === 'string' && search.trim()) {
      where.OR = [
        { name: { contains: search.trim(), mode: 'insensitive' } },
        { sku: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }
    if (typeof category === 'string' && category.trim()) where.category = { slug: category.trim() };
    if (outOfStock === 'true') where.stock = 0;
    else if (lowStock === 'true') where.stock = { lte: 2 };

    const products = await prisma.product.findMany({
      where,
      orderBy: { name: 'asc' },
      include: inventoryProductInclude,
    });
    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error('Get admin inventory error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load inventory.' });
  }
};

export const getAdminInventoryMovements = async (req: AuthRequest, res: Response) => {
  try {
    const movements = await prisma.inventoryMovement.findMany({
      orderBy: { createdAt: 'desc' },
      include: movementInclude,
    });
    return res.status(200).json({ success: true, data: movements });
  } catch (error) {
    console.error('Get inventory movements error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load inventory movements.' });
  }
};

export const adjustAdminProductStock = async (req: AuthRequest, res: Response) => {
  try {
    const productId = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
    const quantity = req.body?.quantity;
    const type = req.body?.type;
    const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : undefined;

    if (!Number.isInteger(quantity) || quantity === 0) {
      return res.status(400).json({ success: false, message: 'quantity must be a non-zero integer.' });
    }
    if (!isManualMovementType(type)) {
      return res.status(400).json({ success: false, message: 'type must be RESTOCK or ADJUSTMENT.' });
    }

    const movement = await adjustProductStock(productId, quantity, type, req.user!.id, reason);
    if (!movement) return res.status(404).json({ success: false, message: 'Product not found.' });
    return res.status(200).json({ success: true, data: movement });
  } catch (error) {
    if (error instanceof InvalidInventoryAdjustmentError) {
      return res.status(400).json({ success: false, message: error.message });
    }
    if (error instanceof InventoryConcurrencyError) {
      return res.status(409).json({ success: false, message: error.message });
    }
    console.error('Adjust admin product stock error:', error);
    return res.status(500).json({ success: false, message: 'Failed to adjust stock.' });
  }
};
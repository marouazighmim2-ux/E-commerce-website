import type { InventoryMovementType, Prisma } from '@prisma/client';
import { prisma } from './prisma.js';

export class InvalidInventoryAdjustmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidInventoryAdjustmentError';
  }
}

export class InventoryConcurrencyError extends Error {
  constructor() {
    super('The product stock changed while this adjustment was being processed. Please retry.');
    this.name = 'InventoryConcurrencyError';
  }
}

export const isManualMovementType = (value: unknown): value is Extract<InventoryMovementType, 'RESTOCK' | 'ADJUSTMENT'> => (
  value === 'RESTOCK' || value === 'ADJUSTMENT'
);

export const adjustProductStock = async (
  productId: string,
  quantity: number,
  type: Extract<InventoryMovementType, 'RESTOCK' | 'ADJUSTMENT'>,
  actorUserId: string,
  reason?: string,
) => prisma.$transaction(async (transaction) => {
  const product = await transaction.product.findUnique({ where: { id: productId }, select: { stock: true } });
  if (!product) return null;

  if (type === 'RESTOCK' && quantity <= 0) {
    throw new InvalidInventoryAdjustmentError('RESTOCK quantity must be a positive integer.');
  }

  const previousStock = product.stock;
  const newStock = previousStock + quantity;
  if (newStock < 0) {
    throw new InvalidInventoryAdjustmentError('Stock cannot become negative.');
  }

  const updated = await transaction.product.updateMany({
    where: { id: productId, stock: previousStock },
    data: { stock: newStock },
  });
  if (updated.count !== 1) throw new InventoryConcurrencyError();

  return transaction.inventoryMovement.create({
    data: {
      productId,
      type,
      reason: reason || null,
      quantity,
      previousStock,
      newStock,
      actorUserId,
    },
    include: {
      product: { select: { id: true, name: true, sku: true, stock: true } },
      actor: { select: { id: true, fullName: true, email: true, role: true } },
    },
  });
});

export type InventoryMovementWithRelations = Prisma.InventoryMovementGetPayload<{
  include: {
    product: { select: { id: true; name: true; sku: true; stock: true } };
    order: { select: { id: true; orderNumber: true; status: true } };
    actor: { select: { id: true; fullName: true; email: true; role: true } };
  };
}>;
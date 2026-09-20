import { Prisma } from '@prisma/client';
import { prisma } from './prisma.js';
import { assertOrderStatusTransition } from './orderStatus.js';

const cancellationInclude = {
  items: {
    orderBy: { productName: 'asc' as const },
  },
  statusHistory: {
    orderBy: { createdAt: 'asc' as const },
  },
  user: {
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
    },
  },
};

export type CancelledOrder = Prisma.OrderGetPayload<{ include: typeof cancellationInclude }>;

export const cancelOrder = async (orderId: string, actorUserId: string): Promise<CancelledOrder | null> => (
  prisma.$transaction(async (transaction) => {
    const claimed = await transaction.order.updateMany({
      where: {
        id: orderId,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
      data: { status: 'CANCELLED', inventoryReserved: false },
    });

    if (claimed.count !== 1) {
      const existing = await transaction.order.findUnique({ where: { id: orderId }, select: { status: true } });
      if (!existing) return null;
      assertOrderStatusTransition(existing.status, 'CANCELLED');
      throw new Error('ORDER_CANCELLATION_RACE');
    }

    const items = await transaction.orderItem.findMany({ where: { orderId }, select: { productId: true, quantity: true } });
    for (const item of items) {
      const product = await transaction.product.findUnique({ where: { id: item.productId }, select: { stock: true } });
      if (!product) throw new Error('PRODUCT_NOT_FOUND');

      const previousStock = product.stock;
      const newStock = previousStock + item.quantity;
      await transaction.product.update({ where: { id: item.productId }, data: { stock: newStock } });
      await transaction.inventoryMovement.create({
        data: {
          productId: item.productId,
          orderId,
          type: 'ORDER_CANCELLED',
          quantity: item.quantity,
          previousStock,
          newStock,
          actorUserId,
        },
      });
    }

    await transaction.orderStatusHistory.create({ data: { orderId, status: 'CANCELLED' } });
    return transaction.order.findUnique({ where: { id: orderId }, include: cancellationInclude });
  })
);
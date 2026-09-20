import type { OrderStatus } from '@prisma/client';

const allowedTransitions: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY'],
  READY: ['OUT_FOR_DELIVERY'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export class InvalidOrderStatusTransitionError extends Error {
  constructor(currentStatus: OrderStatus, requestedStatus: OrderStatus) {
    super(`Invalid order status transition: ${currentStatus} -> ${requestedStatus}.`);
    this.name = 'InvalidOrderStatusTransitionError';
  }
}

export const isOrderStatus = (value: unknown): value is OrderStatus => (
  typeof value === 'string' && value in allowedTransitions
);

export const assertOrderStatusTransition = (
  currentStatus: OrderStatus,
  requestedStatus: OrderStatus,
) => {
  if (!allowedTransitions[currentStatus].includes(requestedStatus)) {
    throw new InvalidOrderStatusTransitionError(currentStatus, requestedStatus);
  }
};
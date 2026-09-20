import type { RepairStatus } from '@prisma/client';

const allowedTransitions: Record<RepairStatus, readonly RepairStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['DEVICE_RECEIVED', 'CANCELLED'],
  DEVICE_RECEIVED: ['DIAGNOSING', 'CANCELLED'],
  DIAGNOSING: ['WAITING_APPROVAL', 'CANCELLED'],
  WAITING_APPROVAL: ['IN_REPAIR', 'CANCELLED'],
  IN_REPAIR: ['READY', 'CANCELLED'],
  READY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

export class InvalidRepairStatusTransitionError extends Error {
  constructor(currentStatus: RepairStatus, requestedStatus: RepairStatus) {
    super(`Invalid repair status transition: ${currentStatus} -> ${requestedStatus}.`);
    this.name = 'InvalidRepairStatusTransitionError';
  }
}

export const isRepairStatus = (value: unknown): value is RepairStatus => (
  typeof value === 'string' && value in allowedTransitions
);

export const getAllowedRepairTransitions = (status: RepairStatus) => allowedTransitions[status];

export const assertRepairStatusTransition = (currentStatus: RepairStatus, requestedStatus: RepairStatus) => {
  if (!allowedTransitions[currentStatus].includes(requestedStatus)) {
    throw new InvalidRepairStatusTransitionError(currentStatus, requestedStatus);
  }
};
